const { contextBridge, ipcRenderer } = require('electron');

// 向渲染进程暴露安全的API
contextBridge.exposeInMainWorld('electronAPI', {
  // 本地存储相关
  getStoreValue: (key) => ipcRenderer.invoke('get-store-value', key),
  setStoreValue: (key, value) => ipcRenderer.invoke('set-store-value', key, value),
  deleteStoreValue: (key) => ipcRenderer.invoke('delete-store-value', key),
  
  // JSON文件操作
  readJsonFile: (filePath) => ipcRenderer.invoke('read-json-file', filePath),
  writeJsonFile: (filePath, data) => ipcRenderer.invoke('write-json-file', filePath, data),
  
  // 新增：获取应用路径
  getAppPath: () => ipcRenderer.invoke('get-app-path'),
  
  // 获取用户数据目录（读写数据文件用）
  getUserDataPath: () => ipcRenderer.invoke('get-user-data-path'),
  
  // 窗口控制相关
  minimize: () => ipcRenderer.send('minimize-window'),
  maximize: () => ipcRenderer.send('maximize-window'),
  close: () => ipcRenderer.send('close-window'),
  resizeWindow: (width, height) => ipcRenderer.send('resize-window', width, height),
  ensureResizable: () => ipcRenderer.send('ensure-resizable'),

  // 扩展窗口控制API
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
  maximizeWindow: () => ipcRenderer.send('maximize-window'),
  restoreWindow: () => ipcRenderer.send('restore-window'),
  closeWindow: () => ipcRenderer.send('close-window'),
  isMaximized: () => ipcRenderer.invoke('is-maximized'),
  onWindowStateChange: (callback) => ipcRenderer.on('window-state-change', callback),
  
  // 版本信息
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  // 平台信息
  getPlatform: () => process.platform
}); 