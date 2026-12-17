import React, { useState, useRef, useEffect } from 'react';
import { formatDuration, getCoverUrl, defaultCoverArt } from '../utils/metadata';

export default function TrackList({ tracks, currentTrack, onPlayTrack, folders, onAddTrackToFolder }) {
  const [contextMenu, setContextMenu] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleContextMenu = (e, track) => {
    e.preventDefault();
    setContextMenu({ trackId: track.id, x: e.clientX, y: e.clientY });
  };

  const handleDragStart = (e, track) => {
    e.dataTransfer.setData('trackId', track.id);
    e.dataTransfer.effectAllowed = 'copy';
  };

  if (tracks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
        <p className="text-sm">No tracks found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="grid grid-cols-[40px_1fr_1fr_1fr_60px] gap-3 px-4 py-2 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-800 sticky top-0 bg-dark-900 z-10">
        <span>#</span>
        <span>Title</span>
        <span>Artist</span>
        <span>Album</span>
        <span className="text-right">Time</span>
      </div>

      <div className="overflow-y-auto">
        {tracks.map((track, index) => {
          const isActive = currentTrack?.id === track.id;
          return (
            <div
              key={track.id}
              className={`grid grid-cols-[40px_1fr_1fr_1fr_60px] gap-3 px-4 py-2 items-center cursor-pointer transition-colors group ${
                isActive ? 'bg-dark-700 text-accent' : 'text-gray-300 hover:bg-dark-800 hover:text-white'
              }`}
              onClick={() => onPlayTrack(track)}
              onContextMenu={(e) => handleContextMenu(e, track)}
              draggable
              onDragStart={(e) => handleDragStart(e, track)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') onPlayTrack(track); }}
            >
              <span className="text-sm text-gray-500 group-hover:hidden flex items-center">
                {isActive ? (
                  <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M3 22v-20l18 10-18 10z" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              <span className="text-sm hidden group-hover:flex items-center">
                {isActive ? (
                  <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M3 22v-20l18 10-18 10z" />
                  </svg>
                )}
              </span>

              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={track.coverArt ? getCoverUrl(track.coverArt) : defaultCoverArt()}
                  alt=""
                  className="w-8 h-8 rounded flex-shrink-0 object-cover bg-dark-700"
                />
                <span className={`text-sm truncate ${isActive ? 'text-accent font-medium' : ''}`}>
                  {track.title}
                </span>
              </div>

              <span className="text-sm truncate">{track.artist}</span>
              <span className="text-sm truncate">{track.album}</span>
              <span className="text-sm text-right text-gray-500">{formatDuration(track.duration)}</span>
            </div>
          );
        })}
      </div>

      {contextMenu && folders.length > 0 && (
        <div
          ref={menuRef}
          className="fixed z-50 bg-dark-700 border border-gray-700 rounded-lg shadow-xl py-1 min-w-[200px]"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-1.5 text-xs text-gray-500 uppercase tracking-wider">Add to folder</div>
          {folders.map((folder) => (
            <button
              key={folder.id}
              onClick={() => {
                onAddTrackToFolder(contextMenu.trackId, folder.id);
                setContextMenu(null);
              }}
              className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-dark-800 hover:text-white transition-colors flex items-center gap-2"
            >
              <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
              {folder.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}