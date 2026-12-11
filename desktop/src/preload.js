// Preload: the only bridge between the loading screen and the main process.
// Exposes a small, fixed set of channels; no Node access for web pages.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('startup', {
  onChecking: (cb) => ipcRenderer.on('startup:checking', (_, d) => cb(d)),
  onSlow: (cb) => ipcRenderer.on('startup:slow', (_, d) => cb(d)),
  onFailed: (cb) => ipcRenderer.on('startup:failed', (_, d) => cb(d)),
  onReady: (cb) => ipcRenderer.on('startup:ready', (_, d) => cb(d)),
  retry: () => ipcRenderer.send('startup:retry'),
  quit: () => ipcRenderer.send('startup:quit'),
});
