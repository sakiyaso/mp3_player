export function getMediaUrl(filePath) {
  if (!filePath) return null;
  const normalized = filePath.startsWith('/') ? filePath : '/' + filePath;
  return 'file://' + encodeURI(normalized).replace(/#/g, '%23');
}

export function getCoverUrl(coverPath) {
  if (!coverPath) return null;
  const normalized = coverPath.startsWith('/') ? coverPath : '/' + coverPath;
  return 'file://' + encodeURI(normalized).replace(/#/g, '%23');
}

export function formatDuration(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function defaultCoverArt() {
  return 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">
      <rect width="100" height="100" rx="8" fill="#2a2a2a"/>
      <circle cx="50" cy="45" r="20" stroke="#555" stroke-width="2" fill="none"/>
      <circle cx="50" cy="45" r="6" fill="#555"/>
      <path d="M35 72 Q50 60 65 72" stroke="#555" stroke-width="2" fill="none"/>
    </svg>
  `);
}