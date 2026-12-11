// Main process: shows a loading screen, waits for the POS API to wake up,
// then opens the POS web app in the main window. Also checks GitHub Releases
// for a newer version of this desktop shell and installs it on the next close.
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const fs = require('fs');

const config = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config.json'), 'utf8'));

// How often to look for a new release while the app stays open.
const UPDATE_CHECK_EVERY_MS = 4 * 60 * 60 * 1000;

let win = null;
let cancelled = false;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    title: 'Urban Style POS',
    backgroundColor: '#17130F',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => { win = null; cancelled = true; });
  // Open external links (e.g. help pages) in the default browser, not inside the POS window.
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  showLoading();
}

function showLoading() {
  win.loadFile(path.join(__dirname, 'loading.html'));
}

function send(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

// Ping the API's health endpoint once, with a 5-second timeout.
async function pingOnce() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(config.apiUrl.replace(/\/$/, '') + config.healthPath, { signal: controller.signal });
    if (!res.ok) return false;
    const body = await res.json().catch(() => null);
    return !!body && body.status === 'ok';
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

// Keep checking until the API answers, updating the loading screen as it goes.
async function waitForServer() {
  const started = Date.now();
  let slowShown = false;
  while (!cancelled) {
    const elapsed = Date.now() - started;
    if (elapsed > config.giveUpAfterMs) {
      send('startup:failed', { seconds: Math.round(elapsed / 1000) });
      return false;
    }
    if (!slowShown && elapsed > config.slowAfterMs) {
      send('startup:slow', { seconds: Math.round(elapsed / 1000) });
      slowShown = true;
    }
    send('startup:checking', { seconds: Math.round(elapsed / 1000) });
    if (await pingOnce()) return true;
    await new Promise((r) => setTimeout(r, config.checkIntervalMs));
  }
  return false;
}

// Auto-update: only runs in the installed app, so "npm start" on a dev machine skips it.
// A new version downloads in the background. It is installed when the cashier closes
// the app (not mid-sale). Errors are logged and never block the POS from opening.
function setupAutoUpdates() {
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available', (info) => console.log(`Update ${info.version} found, downloading.`));
  autoUpdater.on('update-downloaded', (info) => console.log(`Update ${info.version} ready. It installs when the app closes.`));
  autoUpdater.on('error', (err) => console.error('Update check failed:', err && err.message ? err.message : err));

  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, UPDATE_CHECK_EVERY_MS);
}

async function startUp() {
  createWindow();
  setupAutoUpdates();
  const ready = await waitForServer();
  if (ready && !cancelled) {
    send('startup:ready', {});
    win.loadURL(config.appUrl);
  }
}

ipcMain.on('startup:retry', () => {
  if (!win) return;
  showLoading();
  cancelled = false;
  // Re-run the wait loop from scratch after the loading page has loaded.
  setTimeout(async () => {
    const ready = await waitForServer();
    if (ready && !cancelled) { send('startup:ready', {}); win.loadURL(config.appUrl); }
  }, 500);
});

ipcMain.on('startup:quit', () => app.quit());

app.whenReady().then(startUp);
app.on('window-all-closed', () => app.quit());
