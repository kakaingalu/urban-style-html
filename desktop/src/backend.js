const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close((error) => error ? reject(error) : resolve(address.port));
    });
  });
}

function parseEnv(text, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = text.match(new RegExp('^\\s*' + escaped + '\\s*=\\s*(.*)$', 'm'));
  if (!match) return '';
  let value = match[1].trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  return value.trim();
}

function validateEnvironment(text) {
  const required = [
    ['DATABASE_URL', 'Set the Neon pooled DATABASE_URL.'],
    ['CLOUDINARY_CLOUD_NAME', 'Set the Cloudinary cloud name.'],
    ['CLOUDINARY_API_KEY', 'Set the Cloudinary API key.'],
    ['CLOUDINARY_API_SECRET', 'Set the Cloudinary API secret.'],
  ];
  const missing = required
    .filter(([key]) => {
      const value = parseEnv(text, key);
      return !value || /USER:PASSWORD|HOST-pooler|your-|placeholder/i.test(value);
    })
    .map(([, message]) => message);

  const databaseUrl = parseEnv(text, 'DATABASE_URL');
  if (databaseUrl && !databaseUrl.startsWith('postgresql+psycopg://')) {
    missing.push('DATABASE_URL must use the Neon pooled postgresql+psycopg:// connection string.');
  }
  if (parseEnv(text, 'AUTH_COOKIE_ENABLED').toLowerCase() !== 'true') {
    missing.push('Set AUTH_COOKIE_ENABLED=true for the POS web session flow.');
  }
  if (parseEnv(text, 'AUTH_COOKIE_SECURE').toLowerCase() !== 'true') {
    missing.push('Set AUTH_COOKIE_SECURE=true for the local desktop session cookie.');
  }
  if (parseEnv(text, 'AUTH_COOKIE_SAMESITE').toLowerCase() !== 'lax') {
    missing.push('Set AUTH_COOKIE_SAMESITE=lax for the local desktop session cookie.');
  }
  if (parseEnv(text, 'AUTO_CREATE_TABLES').toLowerCase() === 'true') {
    missing.push('Set AUTO_CREATE_TABLES=false. The desktop must not create or alter the shared Neon schema.');
  }
  return missing;
}

function prepareConfig(app) {
  const userData = app.getPath('userData');
  const envPath = path.join(userData, '.env');
  const templatePath = path.join(app.getAppPath(), '.env.example');

  fs.mkdirSync(userData, { recursive: true });
  if (!fs.existsSync(envPath)) fs.copyFileSync(templatePath, envPath);
  if (process.platform !== 'win32') {
    try { fs.chmodSync(envPath, 0o600); } catch { /* Keep the user's existing permissions. */ }
  }
  const content = fs.readFileSync(envPath, 'utf8');
  return { userData, envPath, missing: validateEnvironment(content) };
}

function childEnvironment() {
  const env = { ...process.env, PYTHONUNBUFFERED: '1' };
  [
    'DATABASE_URL',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
    'AUTH_COOKIE_ENABLED',
    'AUTH_COOKIE_NAME',
    'AUTH_COOKIE_SECURE',
    'AUTH_COOKIE_SAMESITE',
    'AUTH_COOKIE_DOMAIN',
    'AUTO_CREATE_TABLES',
  ].forEach((key) => delete env[key]);
  return env;
}

function attachLogs(child, userData) {
  const logPath = path.join(userData, 'backend.log');
  fs.writeFileSync(logPath, `Urban Style local API started ${new Date().toISOString()}\n`);
  for (const stream of [child.stdout, child.stderr]) {
    if (stream) stream.on('data', (chunk) => fs.appendFile(logPath, chunk, () => {}));
  }
}

async function startBackend(app, port, userData) {
  const options = { cwd: userData, env: childEnvironment(), windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] };
  let child;

  if (app.isPackaged) {
    const executable = path.join(
      process.resourcesPath,
      'backend',
      'UrbanPOSAPI',
      'UrbanPOSAPI.exe',
    );
    if (!fs.existsSync(executable)) throw new Error('The packaged local API service is missing.');
    child = spawn(executable, ['--port', String(port)], options);
  } else {
    const backendRoot = path.resolve(__dirname, '..', 'backend-src');
    if (!fs.existsSync(path.join(backendRoot, 'app', 'main.py'))) {
      throw new Error('The private backend submodule is not ready. Run: git submodule update --init --recursive');
    }

    const runner = path.resolve(__dirname, '..', 'backend-entry.py');
    const windows = process.platform === 'win32';
    const command = windows ? 'py' : 'python3';
    const args = windows ? ['-3', runner, '--port', String(port)] : [runner, '--port', String(port)];
    child = spawn(command, args, {
      ...options,
      env: {
        ...options.env,
        PYTHONPATH: [backendRoot, options.env.PYTHONPATH].filter(Boolean).join(path.delimiter),
      },
    });
  }

  attachLogs(child, userData);
  return child;
}

async function waitForBackend(port, send, config, isAlive) {
  const started = Date.now();
  let slowShown = false;

  while (Date.now() - started < config.giveUpAfterMs) {
    if (!isAlive()) return false;
    const elapsed = Date.now() - started;
    if (!slowShown && elapsed >= config.slowAfterMs) {
      send('startup:slow', { seconds: Math.round(elapsed / 1000) });
      slowShown = true;
    }
    send('startup:checking', { seconds: Math.round(elapsed / 1000) });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1800);
    try {
      const response = await fetch(`http://127.0.0.1:${port}${config.healthPath}`, {
        signal: controller.signal,
        cache: 'no-store',
      });
      if (response.ok) {
        const body = await response.json().catch(() => null);
        if (body && body.status === 'ok') return true;
      }
    } catch {
      // The service may still be checking Neon or importing its modules.
    } finally {
      clearTimeout(timeout);
    }

    await new Promise((resolve) => setTimeout(resolve, config.checkIntervalMs));
  }
  return false;
}

module.exports = { freePort, prepareConfig, startBackend, waitForBackend };
