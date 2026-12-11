const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function sendError(response, status, message) {
  if (response.headersSent) return response.destroy();
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify({ detail: message }));
}

function proxyApi(request, response, backendPort, url) {
  const apiPath = url.pathname.slice(4) || '/';
  const upstreamPath = apiPath + url.search;
  const headers = { ...request.headers, host: `127.0.0.1:${backendPort}` };
  delete headers.origin;
  delete headers.referer;
  delete headers['sec-fetch-site'];

  const upstream = http.request({
    hostname: '127.0.0.1',
    port: backendPort,
    path: upstreamPath,
    method: request.method,
    headers,
  }, (upstreamResponse) => {
    response.writeHead(upstreamResponse.statusCode || 502, upstreamResponse.headers);
    upstreamResponse.pipe(response);
  });

  upstream.on('error', () => sendError(response, 502, 'The local POS API is unavailable.'));
  request.pipe(upstream);
}

function findStaticFile(root, pathname) {
  const decoded = decodeURIComponent(pathname);
  const relative = decoded.replace(/^\/+/, '');
  const target = path.resolve(root, relative || 'index.html');
  const rootPrefix = path.resolve(root) + path.sep;

  if (target !== path.resolve(root) && !target.startsWith(rootPrefix)) return null;

  const candidates = [target];
  if (!path.extname(target)) {
    candidates.push(path.join(target, 'index.html'), `${target}.html`);
  }

  for (const candidate of candidates) {
    try {
      if (fs.statSync(candidate).isFile()) return candidate;
    } catch {
      // Try the next static-export route candidate.
    }
  }
  return null;
}

function serveStatic(request, response, root) {
  let url;
  try {
    url = new URL(request.url, 'http://127.0.0.1');
  } catch {
    return sendError(response, 400, 'Invalid request URL.');
  }

  let file;
  try {
    file = findStaticFile(root, url.pathname);
  } catch {
    return sendError(response, 400, 'Invalid request path.');
  }

  if (!file) {
    const notFound = path.join(root, '404.html');
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return fs.createReadStream(notFound).on('error', () => response.end('Not found')).pipe(response);
  }

  const extension = path.extname(file).toLowerCase();
  const headers = {
    'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': file.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable',
  };

  response.writeHead(200, headers);
  if (request.method === 'HEAD') return response.end();
  fs.createReadStream(file).on('error', () => sendError(response, 500, 'Could not read the POS interface.')).pipe(response);
}

function startLocalServer(rendererRoot, backendPort) {
  if (!fs.existsSync(path.join(rendererRoot, 'index.html'))) {
    throw new Error('The locally packaged POS interface is missing its index.html file.');
  }

  const server = http.createServer((request, response) => {
    let url;
    try {
      url = new URL(request.url, 'http://127.0.0.1');
    } catch {
      return sendError(response, 400, 'Invalid request URL.');
    }

    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return proxyApi(request, response, backendPort, url);
    }
    serveStatic(request, response, rendererRoot);
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, 'localhost', () => {
      const address = server.address();
      resolve({
        server,
        url: `http://localhost:${address.port}/`,
      });
    });
  });
}

module.exports = { startLocalServer };
