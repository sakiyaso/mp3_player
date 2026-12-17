const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  scanLibrary: (dirPath) => ipcRenderer.invoke('scan-library', dirPath),
  getLibrary: () => ipcRenderer.invoke('get-library'),
  saveLibrary: (data) => ipcRenderer.invoke('save-library', data),
  createFolder: (name) => ipcRenderer.invoke('create-folder', name),
  renameFolder: (id, newName) => ipcRenderer.invoke('rename-folder', id, newName),
  deleteFolder: (id) => ipcRenderer.invoke('delete-folder', id),
  addTrackToFolder: (trackId, folderId) => ipcRenderer.invoke('add-track-to-folder', trackId, folderId),
  removeTrackFromFolder: (trackId, folderId) => ipcRenderer.invoke('remove-track-from-folder', trackId, folderId),
  downloadAudio: (url, outputDir) => ipcRenderer.invoke('download-audio', url, outputDir),
  selectSaveDirectory: () => ipcRenderer.invoke('select-save-directory'),
  getAppDataPath: () => ipcRenderer.invoke('get-app-data-path'),
  listSubdirectories: (dirPath) => ipcRenderer.invoke('list-subdirectories', dirPath),
  getLastDownloadDir: () => ipcRenderer.invoke('get-last-download-dir'),
  onOpenSettings: (callback) => {
    ipcRenderer.on('open-settings', (_event, tab) => callback(tab));
  },
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  setLastDownloadDir: (dirPath) => ipcRenderer.invoke('set-last-download-dir', dirPath),

  onDownloadProgress: (callback) => {
    const handler = (_event, data) => callback(data);
    ipcRenderer.on('download-progress', handler);
    return () => ipcRenderer.removeListener('download-progress', handler);
  },
});