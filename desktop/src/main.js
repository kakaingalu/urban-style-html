const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
const fs = require('node:fs');
const path = require('node:path');
const { freePort, prepareConfig, startBackend, waitForBackend } = require('./backend');
const { startLocalServer } = require('./local-server');

const config = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config.json'), 'utf8'));
const APP_ICON_PATH = path.join(__dirname, '..', 'assets', 'urban-by-mila.ico');
const UPDATE_CHECK_EVERY_MS = 4 * 60 * 60 * 1000;

let win = null;
let backend = null;
let apiPort = null;
let localServer = null;
let starting = false;

function send(channel, payload = {}) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    title: 'Urban Style POS',
    backgroundColor: '#17130F',
    show: false,
    ...(process.platform === 'win32' && fs.existsSync(APP_ICON_PATH) ? { icon: APP_ICON_PATH } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.once('ready-to-show', () => win.show());
  win.webContents.on('did-finish-load', () => {
    if (!localServer || !win || !win.webContents.getURL().startsWith(localServer.url)) return;
    const loader = "(() => { if (document.getElementById('urban-pos-help-loader')) return; const script = document.createElement('script'); script.id = 'urban-pos-help-loader'; script.src = '/help-center.js'; script.async = true; document.head.appendChild(script); })();";
    win.webContents.executeJavaScript(loader).catch((error) => console.error('Could not load POS help centre:', error.message));
  });
  win.on('closed', () => { win = null; });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url) || /^mailto:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (localServer && url.startsWith(localServer.url)) return;
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    event.preventDefault();
  });
}

function showLoading() {
  return win.loadFile(path.join(__dirname, 'loading.html'));
}

async function showSetup(reason, envPath) {
  await win.loadFile(path.join(__dirname, 'setup.html'));
  send('setup:required', { reason, envPath });
}

function setupAutoUpdates() {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', (info) => console.log(`Update ${info.version} found, downloading.`));
  autoUpdater.on('update-downloaded', (info) => console.log(`Update ${info.version} ready. It installs when the app closes.`));
  autoUpdater.on('error', (error) => console.error('Update check failed:', error?.message || error));
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, UPDATE_CHECK_EVERY_MS);
}

async function connectAndOpen() {
  if (starting || !win) return;
  starting = true;
  try {
    await showLoading();

    const setup = prepareConfig(app);
    if (setup.missing.length) {
      await showSetup(setup.missing.join('\n'), setup.envPath);
      return;
    }

    if (!backend || backend.exitCode !== null || backend.killed) {
      apiPort = await freePort();
      backend = await startBackend(app, apiPort, setup.userData);
      backend.on('error', (error) => console.error('Local API process error:', error.message));
      backend.on('exit', (code) => {
        if (code !== null && code !== 0) console.error(`Local API process exited with code ${code}.`);
      });
    }

    const ready = await waitForBackend(
      apiPort,
      send,
      config,
      () => backend && backend.exitCode === null && !backend.killed,
    );

    if (!ready) {
      send('startup:failed', {
        seconds: Math.round(config.giveUpAfterMs / 1000),
        detail: 'The local API or Neon database did not become ready. Check the .env file and backend.log, then try again.',
      });
      return;
    }

    if (!localServer) {
      const rendererRoot = app.isPackaged
        ? path.join(app.getAppPath(), 'renderer')
        : path.join(__dirname, '..', 'renderer');
      localServer = await startLocalServer(rendererRoot, apiPort);
    }

    send('startup:ready', {});
    await win.loadURL(localServer.url);
  } catch (error) {
    send('startup:failed', {
      seconds: 0,
      detail: error && error.message ? error.message : 'The local POS could not start.',
    });
  } finally {
    starting = false;
  }
}

ipcMain.handle('print:document', async (event, request = {}) => {
  if (!win || win.isDestroyed() || event.sender !== win.webContents) {
    return { success: false, failureReason: 'Printing is unavailable in this window.' };
  }

  let pageSize;
  if (request.format === 'a4') {
    pageSize = 'A4';
  } else if (request.format === 'receipt') {
    const width = request.widthMicrons === 58000 || request.widthMicrons === 80000
      ? request.widthMicrons
      : null;
    const requestedHeight = Number(request.heightMicrons);
    if (!width) {
      return { success: false, failureReason: 'Unsupported receipt paper width.' };
    }
    const height = Number.isFinite(requestedHeight)
      ? Math.min(1500000, Math.max(80000, Math.round(requestedHeight)))
      : 180000;
    pageSize = { width, height };
  } else {
    return { success: false, failureReason: 'Unsupported print format.' };
  }

  const printWindow = win;
  const previousWindowTitle = printWindow.getTitle();
  const documentTitle = event.sender.getTitle();
  if (documentTitle) printWindow.setTitle(documentTitle);

  const restoreWindowTitle = () => {
    if (!printWindow.isDestroyed()) printWindow.setTitle(previousWindowTitle);
  };

  return new Promise((resolve) => {
    try {
      event.sender.print({
        silent: false,
        printBackground: true,
        landscape: false,
        pageSize,
      }, (success, failureReason) => {
        restoreWindowTitle();
        resolve({
          success,
          ...(success ? {} : { failureReason: failureReason || 'The print job failed or was cancelled.' }),
        });
      });
    } catch (error) {
      restoreWindowTitle();
      resolve({
        success: false,
        failureReason: error && error.message ? error.message : 'The print job could not be started.',
      });
    }
  });
});

ipcMain.on('startup:retry', () => connectAndOpen());
ipcMain.on('startup:quit', () => app.quit());
ipcMain.handle('setup:open-folder', () => shell.openPath(app.getPath('userData')));
ipcMain.handle('setup:get-config-path', () => path.join(app.getPath('userData'), '.env'));

app.disableHardwareAcceleration();
app.whenReady().then(() => {
  createWindow();
  setupAutoUpdates();
  connectAndOpen();
});

app.on('before-quit', () => {
  if (localServer?.server) localServer.server.close();
  if (backend && backend.exitCode === null) {
    backend.kill();
  }
});
app.on('window-all-closed', () => app.quit());
