const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('urbanPosPrint', {
  print: (request) => ipcRenderer.invoke('print:document', request),
});


contextBridge.exposeInMainWorld('startup', {
  onChecking: (callback) => ipcRenderer.on('startup:checking', (_, data) => callback(data)),
  onSlow: (callback) => ipcRenderer.on('startup:slow', (_, data) => callback(data)),
  onFailed: (callback) => ipcRenderer.on('startup:failed', (_, data) => callback(data)),
  onReady: (callback) => ipcRenderer.on('startup:ready', (_, data) => callback(data)),
  onSetupRequired: (callback) => ipcRenderer.on('setup:required', (_, data) => callback(data)),
  retry: () => ipcRenderer.send('startup:retry'),
  quit: () => ipcRenderer.send('startup:quit'),
  openConfigFolder: () => ipcRenderer.invoke('setup:open-folder'),
  getConfigPath: () => ipcRenderer.invoke('setup:get-config-path'),
});
