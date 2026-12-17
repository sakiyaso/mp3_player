import React, { useState, useMemo } from 'react';
import SearchBar from './SearchBar';
import TrackList from './TrackList';

export default function Library({
  tracks,
  currentTrack,
  onPlayTrack,
  folders,
  onAddTrackToFolder,
  onRescan,
  isScanning,
  onOpenDownloader,
  searchRef,
  activeFolder,
  folderName,
  allTracks,
  activeDirPath,
  onSelectDirPath,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTracks = useMemo(() => {
    if (!searchQuery.trim()) return tracks;
    const q = searchQuery.toLowerCase();
    return tracks.filter(
      (t) =>
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.artist && t.artist.toLowerCase().includes(q)) ||
        (t.album && t.album.toLowerCase().includes(q))
    );
  }, [tracks, searchQuery]);

  const subfolders = useMemo(() => {
    if (activeDirPath === null || activeDirPath === undefined) return [];
    const source = allTracks || [];
    const prefix = activeDirPath !== '.' ? activeDirPath + '/' : '';
    const counts = new Map();
    for (const t of source) {
      const rel = t.relativeDir || '.';
      if (rel === '.' || !rel.startsWith(prefix)) continue;
      const name = rel.slice(prefix.length).split('/')[0];
      if (!name) continue;
      const path = prefix + name;
      counts.set(path, (counts.get(path) || 0) + 1);
    }
    return Array.from(counts, ([path, count]) => ({
      path,
      name: path.split('/').pop(),
      count,
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [allTracks, activeDirPath]);

  const canGoUp = activeDirPath !== null && activeDirPath !== undefined && activeDirPath !== '.';
  const parentPath = canGoUp
    ? (activeDirPath.includes('/') ? activeDirPath.slice(0, activeDirPath.lastIndexOf('/')) : '.')
    : null;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-gray-800 flex-shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <h2 className="text-xl font-bold text-white truncate">
            {activeFolder ? folderName : 'All Music'}
          </h2>
          <span className="text-sm text-gray-500 flex-shrink-0">
            {filteredTracks.length} track{filteredTracks.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <SearchBar query={searchQuery} onQueryChange={setSearchQuery} searchRef={searchRef} />

          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-1.5 px-2 py-1.5 text-sm text-gray-400 hover:text-white rounded-md transition-colors"
            title="Reload app"
            aria-label="Reload app"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reload
          </button>

          <button
            onClick={onRescan}
            disabled={isScanning}
            className="flex items-center gap-1.5 px-2 py-1.5 text-sm text-gray-400 hover:text-white rounded-md transition-colors disabled:opacity-50"
            title="Rescan library"
            aria-label="Rescan library"
          >
            <svg
              className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {isScanning ? 'Scanning...' : 'Rescan'}
          </button>

          <button
            onClick={onOpenDownloader}
            className="flex items-center gap-1.5 px-2 py-1.5 text-sm text-accent hover:text-accent-hover rounded-md transition-colors font-medium"
            title="Download music"
            aria-label="Download music"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
          </button>
        </div>
      </div>

      {(subfolders.length > 0 || canGoUp) && (
        <div className="flex flex-wrap items-center gap-2 px-6 py-2 border-b border-gray-800 flex-shrink-0">
          {canGoUp && (
            <button
              type="button"
              onClick={() => onSelectDirPath && onSelectDirPath(parentPath)}
              className="flex items-center gap-1 px-2 py-1 text-sm text-gray-400 hover:text-white rounded-md transition-colors"
              title="Up one folder"
              aria-label="Up one folder"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
          )}
          {subfolders.map((f) => (
            <button
              key={f.path}
              type="button"
              onClick={() => onSelectDirPath && onSelectDirPath(f.path)}
              className="flex items-center gap-1.5 px-2 py-1 text-sm text-gray-300 hover:text-white rounded-md transition-colors"
              title={f.path}
              aria-label={`Open folder ${f.name}`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span className="truncate max-w-[12rem]">{f.name}</span>
              <span className="text-xs text-gray-500">{f.count}</span>
            </button>
          ))}
        </div>
      )}

      {isScanning ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <svg className="w-12 h-12 text-accent animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-gray-400">Scanning for music files...</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <TrackList
            tracks={filteredTracks}
            currentTrack={currentTrack}
            onPlayTrack={onPlayTrack}
            folders={folders}
            onAddTrackToFolder={onAddTrackToFolder}
          />
        </div>
      )}
    </div>
  );
}