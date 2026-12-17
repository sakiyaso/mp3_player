export async function selectDirectory() {
  return window.electronAPI.selectDirectory();
}

export async function selectSaveDirectory() {
  return window.electronAPI.selectSaveDirectory();
}

export async function scanLibrary(dirPath) {
  return window.electronAPI.scanLibrary(dirPath);
}

export async function getLibrary() {
  return window.electronAPI.getLibrary();
}

export async function saveLibrary(data) {
  return window.electronAPI.saveLibrary(data);
}

export async function createFolder(name) {
  return window.electronAPI.createFolder(name);
}

export async function renameFolder(id, newName) {
  return window.electronAPI.renameFolder(id, newName);
}

export async function deleteFolder(id) {
  return window.electronAPI.deleteFolder(id);
}

export async function addTrackToFolder(trackId, folderId) {
  return window.electronAPI.addTrackToFolder(trackId, folderId);
}

export async function removeTrackFromFolder(trackId, folderId) {
  return window.electronAPI.removeTrackFromFolder(trackId, folderId);
}

export async function downloadAudio(url, outputDir) {
  return window.electronAPI.downloadAudio(url, outputDir);
}

export async function getAppDataPath() {
  return window.electronAPI.getAppDataPath();
}

export async function listSubdirectories(dirPath) {
  return window.electronAPI.listSubdirectories(dirPath);
}

export async function getLastDownloadDir() {
  return window.electronAPI.getLastDownloadDir();
}

export async function setLastDownloadDir(dirPath) {
  return window.electronAPI.setLastDownloadDir(dirPath);
}

export function onDownloadProgress(callback) {
  return window.electronAPI.onDownloadProgress(callback);
}