import { useState, useEffect, useCallback } from 'react';
import {
  getLibrary,
  scanLibrary,
  selectDirectory,
  createFolder,
  renameFolder,
  deleteFolder,
  addTrackToFolder,
  removeTrackFromFolder,
} from '../utils/fileSystem';

export default function useLibrary() {
  const [library, setLibrary] = useState({ musicRoot: '', tracks: [], folders: [], coversPath: '' });
  const [isScanning, setIsScanning] = useState(false);
  const [activeFolder, setActiveFolder] = useState(null);
  const [activeDirPath, setActiveDirPathRaw] = useState(null);
  const [initialized, setInitialized] = useState(false);

  const loadLibrary = useCallback(async () => {
    try {
      const lib = await getLibrary();
      setLibrary(lib);
      return lib;
    } catch (err) {
      console.error('Failed to load library:', err);
      return null;
    }
  }, []);

  useEffect(() => {
    loadLibrary().then((lib) => {
      setInitialized(true);
      if (!lib || !lib.musicRoot || lib.tracks.length === 0) {
        promptForDirectory();
      }
    });
  }, [loadLibrary]);

  const promptForDirectory = useCallback(async () => {
    try {
      const dirPath = await selectDirectory();
      if (dirPath) {
        await scan(dirPath);
      }
    } catch (err) {
      console.error('Failed to select directory:', err);
    }
  }, []);

  const scan = useCallback(async (dirPath) => {
    setIsScanning(true);
    try {
      const lib = await scanLibrary(dirPath || library.musicRoot);
      setLibrary(lib);
    } catch (err) {
      console.error('Failed to scan library:', err);
    } finally {
      setIsScanning(false);
    }
  }, [library.musicRoot]);

  const rescan = useCallback(async () => {
    if (library.musicRoot) {
      await scan(library.musicRoot);
    } else {
      await promptForDirectory();
    }
  }, [library.musicRoot, scan, promptForDirectory]);

  const handleCreateFolder = useCallback(async (name) => {
    try {
      const lib = await createFolder(name);
      setLibrary(lib);
    } catch (err) {
      console.error('Failed to create folder:', err);
    }
  }, []);

  const handleRenameFolder = useCallback(async (id, newName) => {
    try {
      const lib = await renameFolder(id, newName);
      setLibrary(lib);
    } catch (err) {
      console.error('Failed to rename folder:', err);
    }
  }, []);

  const handleDeleteFolder = useCallback(async (id) => {
    try {
      const lib = await deleteFolder(id);
      setLibrary(lib);
      if (activeFolder === id) setActiveFolder(null);
    } catch (err) {
      console.error('Failed to delete folder:', err);
    }
  }, [activeFolder]);

  const handleAddTrackToFolder = useCallback(async (trackId, folderId) => {
    try {
      const lib = await addTrackToFolder(trackId, folderId);
      setLibrary(lib);
    } catch (err) {
      console.error('Failed to add track to folder:', err);
    }
  }, []);

  const handleRemoveTrackFromFolder = useCallback(async (trackId, folderId) => {
    try {
      const lib = await removeTrackFromFolder(trackId, folderId);
      setLibrary(lib);
    } catch (err) {
      console.error('Failed to remove track from folder:', err);
    }
  }, []);

  const handleSetActiveFolder = useCallback((folderId) => {
    setActiveFolder(folderId);
    setActiveDirPathRaw(null);
  }, []);

  const setActiveDirPath = useCallback((dirPath) => {
    setActiveDirPathRaw(dirPath);
    setActiveFolder(null);
  }, []);

  const getFilteredTracks = useCallback(() => {
    if (activeDirPath !== null) {
      return library.tracks.filter((t) => t.relativeDir === activeDirPath);
    }
    if (activeFolder) {
      return library.tracks.filter((t) => t.folders && t.folders.includes(activeFolder));
    }
    return library.tracks;
  }, [library.tracks, activeFolder, activeDirPath]);

  return {
    library,
    isScanning,
    initialized,
    activeFolder,
    setActiveFolder: handleSetActiveFolder,
    activeDirPath,
    setActiveDirPath,
    loadLibrary,
    rescan,
    promptForDirectory,
    createFolder: handleCreateFolder,
    renameFolder: handleRenameFolder,
    deleteFolder: handleDeleteFolder,
    addTrackToFolder: handleAddTrackToFolder,
    removeTrackFromFolder: handleRemoveTrackFromFolder,
    getFilteredTracks,
  };
}