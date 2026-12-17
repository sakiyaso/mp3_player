import React, { useState, useEffect, useRef } from 'react';
import {
  downloadAudio,
  listSubdirectories,
  getLastDownloadDir,
  setLastDownloadDir,
} from '../utils/fileSystem';
import { setDownloadStatus } from '../utils/downloadStatus';

export default function Downloader({ onClose, onDownloadComplete, defaultDir }) {
  const [url, setUrl] = useState('');
  const [outputDir, setOutputDir] = useState(defaultDir || '');
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [keepOpen, setKeepOpen] = useState(false);
  const keepOpenRef = useRef(false);
  const mountedRef = useRef(true);

  const [showBrowser, setShowBrowser] = useState(false);
  const [browsePath, setBrowsePath] = useState('');
  const [browseDirs, setBrowseDirs] = useState([]);
  const [browseError, setBrowseError] = useState('');
  const [browseLoading, setBrowseLoading] = useState(false);
  const [rememberLocation, setRememberLocation] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    keepOpenRef.current = keepOpen;
  }, [keepOpen]);

  useEffect(() => {
    (async () => {
      const lastDir = await getLastDownloadDir();
      if (lastDir && mountedRef.current) {
        setOutputDir(lastDir);
        setRememberLocation(true);
      }
    })();
  }, []);

  const openBrowser = async (startPath) => {
    setShowBrowser(true);
    await loadDir(startPath || outputDir || null);
  };

  const loadDir = async (dirPath) => {
    setBrowseLoading(true);
    setBrowseError('');
    try {
      const result = await listSubdirectories(dirPath);
      if (result.error) {
        setBrowseError(result.error);
      }
      setBrowsePath(result.path || dirPath || '');
      setBrowseDirs(result.dirs || []);
    } catch (err) {
      setBrowseError(err.message || 'Failed to list folders');
    } finally {
      setBrowseLoading(false);
    }
  };

  const handleEnterFolder = (folderName) => {
    const sep = browsePath.endsWith('/') ? '' : '/';
    loadDir(`${browsePath}${sep}${folderName}`);
  };

  const handleGoUp = () => {
    if (!browsePath || browsePath === '/') return;
    const parts = browsePath.split('/').filter(Boolean);
    parts.pop();
    const parent = '/' + parts.join('/');
    loadDir(parent || '/');
  };

  const handleUseThisFolder = async () => {
    setOutputDir(browsePath);
    if (rememberLocation) {
      await setLastDownloadDir(browsePath);
    }
    setShowBrowser(false);
  };

  const handleToggleRemember = async (checked) => {
    setRememberLocation(checked);
    if (checked && outputDir) {
      await setLastDownloadDir(outputDir);
    } else if (!checked) {
      await setLastDownloadDir(null);
    }
  };

  const breadcrumbs = browsePath
    ? browsePath.split('/').filter(Boolean)
    : [];

  const handleDownload = async () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }
    if (!outputDir) {
      setError('Please choose a destination folder');
      return;
    }
    setError('');
    setSuccess('');
    setIsDownloading(true);
    setDownloadStatus({ active: true, done: false, error: '', percent: 0, status: 'Starting...' });

    try {
      const result = await downloadAudio(url.trim(), outputDir);
      if (result.success) {
        setDownloadStatus({ active: false, done: true, percent: 100, status: 'Finished', error: '' });
        if (mountedRef.current) {
          setUrl('');
          setSuccess('Download complete!');
        }
        if (onDownloadComplete) onDownloadComplete(result);
        if (!keepOpenRef.current && mountedRef.current && onClose) onClose();
      } else {
        const message = result.error || 'Download failed';
        setDownloadStatus({ active: false, done: false, error: message, status: '' });
        if (mountedRef.current) setError(message);
      }
    } catch (err) {
      const message = err.message || 'Download failed';
      setDownloadStatus({ active: false, done: false, error: message, status: '' });
      if (mountedRef.current) setError(message);
    } finally {
      if (mountedRef.current) setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-dark-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <h2 className="text-base font-semibold text-white">Download Music</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste a track or video URL"
              disabled={isDownloading}
              className="w-full px-3 py-2 bg-dark-700 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Destination folder</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={outputDir}
                readOnly
                placeholder="No folder selected"
                className="flex-1 px-3 py-2 bg-dark-700 border border-gray-700 rounded-lg text-sm text-gray-300 placeholder-gray-500 focus:outline-none truncate"
              />
              <button
                onClick={() => openBrowser(outputDir)}
                disabled={isDownloading}
                className="px-3 py-2 bg-dark-700 border border-gray-700 rounded-lg text-sm text-gray-300 hover:text-white hover:border-gray-600 transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                Browse
              </button>
            </div>
            <label className="flex items-center gap-2 mt-2 text-xs text-gray-400 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberLocation}
                onChange={(e) => handleToggleRemember(e.target.checked)}
                className="w-3.5 h-3.5 accent-accent cursor-pointer"
              />
              Remember this location for next time
            </label>
          </div>

          {error && (
            <div className="px-3 py-2 bg-red-900/30 border border-red-800 rounded-lg text-sm text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="px-3 py-2 bg-green-900/30 border border-green-800 rounded-lg text-sm text-green-300">
              {success}
            </div>
          )}

          <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={keepOpen}
              onChange={(e) => setKeepOpen(e.target.checked)}
              className="w-3.5 h-3.5 accent-accent cursor-pointer"
            />
            Keep open after download
          </label>

          <button
            onClick={handleDownload}
            disabled={isDownloading || !url.trim() || !outputDir}
            className="w-full py-2.5 bg-accent text-black font-medium rounded-lg hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isDownloading ? 'Downloading...' : 'Download'}
          </button>
        </div>
      </div>

      {showBrowser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60] p-4">
          <div className="bg-dark-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-md flex flex-col max-h-[70vh]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800 flex-shrink-0">
              <h3 className="text-base font-semibold text-white">Choose a folder</h3>
              <button
                onClick={() => setShowBrowser(false)}
                className="text-gray-500 hover:text-white transition-colors"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="px-5 py-2 border-b border-gray-800 flex-shrink-0 overflow-x-auto">
              <div className="flex items-center gap-1 text-xs text-gray-400 whitespace-nowrap">
                <button onClick={() => loadDir('/')} className="hover:text-white transition-colors px-1">/</button>
                {breadcrumbs.map((part, i) => (
                  <React.Fragment key={i}>
                    <span className="text-gray-600">/</span>
                    <button
                      onClick={() => loadDir('/' + breadcrumbs.slice(0, i + 1).join('/'))}
                      className="hover:text-white transition-colors px-1 truncate max-w-[120px]"
                    >
                      {part}
                    </button>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 min-h-[200px]">
              {browseLoading ? (
                <div className="flex items-center justify-center h-full text-sm text-gray-500 py-8">
                  Loading...
                </div>
              ) : browseError ? (
                <div className="px-3 py-2 text-sm text-red-300">{browseError}</div>
              ) : browseDirs.length === 0 ? (
                <div className="flex items-center justify-center h-full text-sm text-gray-500 py-8">
                  No subfolders here
                </div>
              ) : (
                browseDirs.map((name) => (
                  <button
                    key={name}
                    onClick={() => handleEnterFolder(name)}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 rounded-lg hover:bg-dark-700 text-gray-200 hover:text-white transition-colors"
                  >
                    <svg className="w-4 h-4 flex-shrink-0 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                    </svg>
                    <span className="text-sm truncate">{name}</span>
                  </button>
                ))
              )}
            </div>

            <div className="flex gap-2 px-5 py-4 border-t border-gray-800 flex-shrink-0">
              <button
                onClick={handleGoUp}
                disabled={!browsePath || browsePath === '/'}
                className="px-3 py-2 bg-dark-700 border border-gray-700 rounded-lg text-sm text-gray-300 hover:text-white hover:border-gray-600 transition-colors disabled:opacity-40"
              >
                Up
              </button>
              <button
                onClick={handleUseThisFolder}
                className="flex-1 py-2 bg-accent text-black font-medium rounded-lg hover:bg-accent-hover transition-colors"
              >
                Use this folder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}