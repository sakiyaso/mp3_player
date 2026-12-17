import React, { useState, useMemo, useEffect } from 'react';

function buildDirTree(tracks) {
  const dirCounts = {};
  for (const track of tracks) {
    const dir = track.relativeDir || '.';
    dirCounts[dir] = (dirCounts[dir] || 0) + 1;
  }

  const root = { name: '', path: '.', children: {}, trackCount: dirCounts['.'] || 0 };

  for (const dirPath of Object.keys(dirCounts)) {
    if (dirPath === '.') continue;
    const parts = dirPath.split('/');
    let current = root;
    let builtPath = '';
    for (const part of parts) {
      builtPath = builtPath ? builtPath + '/' + part : part;
      if (!current.children[part]) {
        current.children[part] = {
          name: part,
          path: builtPath,
          children: {},
          trackCount: dirCounts[builtPath] || 0,
        };
      }
      current = current.children[part];
    }
  }

  return root;
}

function getTotalCount(node) {
  let total = node.trackCount || 0;
  for (const child of Object.values(node.children)) {
    total += getTotalCount(child);
  }
  return total;
}

function DirTreeNode({ node, activeDirPath, onSelectDirPath, depth = 0, collapseSignal = 0 }) {
  const [expanded, setExpanded] = useState(depth < 1);

  useEffect(() => {
    if (collapseSignal > 0) setExpanded(false);
  }, [collapseSignal]);
  const children = Object.values(node.children).sort((a, b) => a.name.localeCompare(b.name));
  const hasChildren = children.length > 0;
  const isActive = activeDirPath === node.path;
  const totalCount = getTotalCount(node);

  if (totalCount === 0) return null;

  return (
    <div>
      <button
        onClick={() => onSelectDirPath(node.path)}
        className={`w-full text-left py-2 flex items-center gap-2 transition-colors ${
          isActive
            ? 'bg-dark-700 text-accent border-l-2 border-accent'
            : 'text-gray-300 hover:bg-dark-700 hover:text-white border-l-2 border-transparent'
        }`}
        style={{ paddingLeft: `${depth * 12 + 16}px`, paddingRight: '16px' }}
      >
        {hasChildren ? (
          <span
            onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
            className="w-4 h-4 flex items-center justify-center flex-shrink-0 text-gray-500 hover:text-gray-300 cursor-pointer"
          >
            <svg
              className={`w-3 h-3 transition-transform ${expanded ? 'rotate-90' : ''}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </span>
        ) : (
          <span className="w-4 h-4 flex-shrink-0" />
        )}
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
        </svg>
        <span className="flex-1 text-sm truncate">{node.name}</span>
        <span className="text-xs text-gray-500 flex-shrink-0">{totalCount}</span>
      </button>
      {expanded && hasChildren && (
        <div>
          {children.map((child) => (
            <DirTreeNode
              key={child.path}
              node={child}
              activeDirPath={activeDirPath}
              onSelectDirPath={onSelectDirPath}
              depth={depth + 1}
              collapseSignal={collapseSignal}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Sidebar({
  folders,
  activeFolder,
  onSelectFolder,
  onAddFolder,
  onRenameFolder,
  onDeleteFolder,
  onAddTrackToFolder,
  trackCounts,
  totalTracks,
  collapsed,
  tracks,
  activeDirPath,
  onSelectDirPath,
}) {
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [contextMenu, setContextMenu] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [dirSectionExpanded, setDirSectionExpanded] = useState(true);
  const [playlistSectionExpanded, setPlaylistSectionExpanded] = useState(true);
  const [collapseSignal, setCollapseSignal] = useState(0);

  const dirTree = useMemo(() => buildDirTree(tracks || []), [tracks]);
  const topLevelDirs = useMemo(
    () => Object.values(dirTree.children).sort((a, b) => a.name.localeCompare(b.name)),
    [dirTree]
  );
  const hasDirectories = topLevelDirs.length > 0 || dirTree.trackCount > 0;

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      onAddFolder(newFolderName.trim());
      setNewFolderName('');
      setShowNewFolder(false);
    }
  };

  const handleStartRename = (folder) => {
    setEditingId(folder.id);
    setEditName(folder.name);
    setContextMenu(null);
  };

  const handleRename = () => {
    if (editName.trim() && editingId) {
      onRenameFolder(editingId, editName.trim());
    }
    setEditingId(null);
    setEditName('');
  };

  const handleDrop = (e, folderId) => {
    e.preventDefault();
    setDragOver(null);
    const trackId = e.dataTransfer.getData('trackId');
    if (trackId && folderId) {
      onAddTrackToFolder(trackId, folderId);
    }
  };

  const handleDragOver = (e, folderId) => {
    e.preventDefault();
    setDragOver(folderId);
  };

  if (collapsed) {
    return (
      <div className="w-12 bg-dark-800 border-r border-gray-800 flex flex-col items-center py-4 gap-3 flex-shrink-0">
        <button
          onClick={() => { onSelectFolder(null); onSelectDirPath(null); }}
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
            activeFolder === null && activeDirPath === null ? 'bg-accent text-black' : 'text-gray-400 hover:text-white hover:bg-dark-700'
          }`}
          title="All Music"
          aria-label="All Music"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
          </svg>
        </button>
        {folders.map((f) => (
          <button
            key={f.id}
            onClick={() => onSelectFolder(f.id)}
            className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${
              activeFolder === f.id ? 'bg-accent text-black' : 'text-gray-400 hover:text-white hover:bg-dark-700'
            }`}
            title={f.name}
            aria-label={f.name}
          >
            {f.name.charAt(0).toUpperCase()}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="w-[250px] bg-dark-800 border-r border-gray-800 flex flex-col flex-shrink-0 h-full">
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-lg font-bold text-white flex items-center gap-2">
          <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
          MP3 Player
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto py-2">
        {/* All Music */}
        <button
          onClick={() => { onSelectFolder(null); onSelectDirPath(null); }}
          className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${
            activeFolder === null && activeDirPath === null
              ? 'bg-dark-700 text-accent border-l-2 border-accent'
              : 'text-gray-300 hover:bg-dark-700 hover:text-white border-l-2 border-transparent'
          }`}
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
          </svg>
          <span className="flex-1 text-sm">All Music</span>
          <span className="text-xs text-gray-500">{totalTracks}</span>
        </button>

        {/* Directories Section */}
        {hasDirectories && (
          <>
            <button
              onClick={() => setDirSectionExpanded(!dirSectionExpanded)}
              className="w-full flex items-center gap-2 mt-3 px-4 py-1 group"
            >
              <svg
                className={`w-3 h-3 text-gray-500 group-hover:text-gray-300 transition-transform ${dirSectionExpanded ? 'rotate-90' : ''}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-xs text-gray-500 uppercase tracking-wider group-hover:text-gray-300">Directories</span>
            </button>

            {dirSectionExpanded && (
              <div>
                <div className="flex justify-end px-4 pb-1">
                  <button
                    onClick={() => setCollapseSignal((n) => n + 1)}
                    className="text-xs text-gray-500 hover:text-gray-200 transition-colors"
                    title="Collapse all folders"
                    aria-label="Collapse all folders"
                  >
                    Close all
                  </button>
                </div>
                {dirTree.trackCount > 0 && (
                  <button
                    onClick={() => onSelectDirPath('.')}
                    className={`w-full text-left px-4 py-2 flex items-center gap-2 transition-colors ${
                      activeDirPath === '.'
                        ? 'bg-dark-700 text-accent border-l-2 border-accent'
                        : 'text-gray-300 hover:bg-dark-700 hover:text-white border-l-2 border-transparent'
                    }`}
                    style={{ paddingLeft: '28px' }}
                  >
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                    </svg>
                    <span className="flex-1 text-sm truncate">Root</span>
                    <span className="text-xs text-gray-500">{dirTree.trackCount}</span>
                  </button>
                )}
                {topLevelDirs.map((node) => (
                  <DirTreeNode
                    key={node.path}
                    node={node}
                    activeDirPath={activeDirPath}
                    onSelectDirPath={onSelectDirPath}
                    depth={0}
                    collapseSignal={collapseSignal}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Playlists Section */}
        {folders.length > 0 && (
          <>
            <button
              onClick={() => setPlaylistSectionExpanded(!playlistSectionExpanded)}
              className="w-full flex items-center gap-2 mt-3 px-4 py-1 group"
            >
              <svg
                className={`w-3 h-3 text-gray-500 group-hover:text-gray-300 transition-transform ${playlistSectionExpanded ? 'rotate-90' : ''}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-xs text-gray-500 uppercase tracking-wider group-hover:text-gray-300">Playlists</span>
            </button>

            {playlistSectionExpanded && folders.map((folder) => (
              <div
                key={folder.id}
                onDrop={(e) => handleDrop(e, folder.id)}
                onDragOver={(e) => handleDragOver(e, folder.id)}
                onDragLeave={() => setDragOver(null)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu({ id: folder.id, x: e.clientX, y: e.clientY });
                }}
                className={`relative ${dragOver === folder.id ? 'ring-1 ring-accent ring-inset' : ''}`}
              >
                {editingId === folder.id ? (
                  <div className="px-4 py-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRename();
                        if (e.key === 'Escape') { setEditingId(null); setEditName(''); }
                      }}
                      onBlur={handleRename}
                      className="w-full px-2 py-1 bg-dark-700 border border-accent rounded text-sm text-white focus:outline-none"
                      autoFocus
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => onSelectFolder(folder.id)}
                    className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${
                      activeFolder === folder.id
                        ? 'bg-dark-700 text-accent border-l-2 border-accent'
                        : 'text-gray-300 hover:bg-dark-700 hover:text-white border-l-2 border-transparent'
                    }`}
                  >
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <span className="flex-1 text-sm truncate">{folder.name}</span>
                    <span className="text-xs text-gray-500">{trackCounts[folder.id] || 0}</span>
                  </button>
                )}
              </div>
            ))}
          </>
        )}
      </nav>

      <div className="p-3 border-t border-gray-800">
        {showNewFolder ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFolder();
                if (e.key === 'Escape') { setShowNewFolder(false); setNewFolderName(''); }
              }}
              placeholder="Playlist name"
              className="flex-1 px-2 py-1.5 bg-dark-700 border border-gray-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              autoFocus
            />
            <button
              onClick={handleCreateFolder}
              className="px-3 py-1.5 bg-accent text-black text-sm rounded font-medium hover:bg-accent-hover transition-colors"
            >
              Add
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowNewFolder(true)}
            className="w-full flex items-center justify-center gap-2 py-2 text-sm text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Playlist
          </button>
        )}
      </div>

      {contextMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setContextMenu(null)} />
          <div
            className="fixed z-50 bg-dark-700 border border-gray-700 rounded-lg shadow-xl py-1 min-w-[150px]"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              onClick={() => handleStartRename(folders.find((f) => f.id === contextMenu.id))}
              className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-dark-800 hover:text-white transition-colors"
            >
              Rename
            </button>
            <button
              onClick={() => {
                if (window.confirm('Delete this playlist? Tracks will not be removed from your library.')) {
                  onDeleteFolder(contextMenu.id);
                }
                setContextMenu(null);
              }}
              className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-dark-800 hover:text-red-300 transition-colors"
            >
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}