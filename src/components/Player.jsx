import React from 'react';
import { getCoverUrl, defaultCoverArt, formatDuration } from '../utils/metadata';

export default function Player({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  isShuffle,
  repeatMode,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onSetVolume,
  onToggleShuffle,
  onCycleRepeat,
  onShowNowPlaying,
}) {
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleSeekChange = (e) => {
    const time = (parseFloat(e.target.value) / 100) * duration;
    onSeek(time);
  };

  const handleVolumeChange = (e) => {
    onSetVolume(parseFloat(e.target.value) / 100);
  };

  const repeatIcons = {
    off: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    all: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    one: (
      <span className="relative">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        <span className="absolute -top-1 -right-1 text-[8px] font-bold">1</span>
      </span>
    ),
  };

  return (
    <div className="h-[90px] bg-dark-800 border-t border-gray-700/50 flex items-center px-4 gap-4 flex-shrink-0">
      {/* Track info */}
      <div
        className="flex items-center gap-3 w-[250px] min-w-0 cursor-pointer"
        onClick={onShowNowPlaying}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') onShowNowPlaying(); }}
      >
        {currentTrack ? (
          <>
            <img
              src={currentTrack.coverArt ? getCoverUrl(currentTrack.coverArt) : defaultCoverArt()}
              alt=""
              className="w-14 h-14 rounded-lg flex-shrink-0 object-cover bg-dark-700"
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{currentTrack.title}</p>
              <p className="text-xs text-gray-400 truncate">{currentTrack.artist}</p>
            </div>
          </>
        ) : (
          <div className="text-sm text-gray-500">No track selected</div>
        )}
      </div>

      {/* Controls */}
      <div className="flex-1 flex flex-col items-center gap-1 max-w-xl mx-auto">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleShuffle}
            className={`p-1 transition-colors ${isShuffle ? 'text-accent' : 'text-gray-400 hover:text-white'}`}
            title={`Shuffle ${isShuffle ? 'on' : 'off'}`}
            aria-label={`Shuffle ${isShuffle ? 'on' : 'off'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </button>

          <button
            onClick={onPrev}
            className="p-1 text-gray-300 hover:text-white transition-colors"
            title="Previous"
            aria-label="Previous track"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
            </svg>
          </button>

          <button
            onClick={onTogglePlay}
            className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
            title={isPlaying ? 'Pause' : 'Play'}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />
              </svg>
            ) : (
              <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M5 3l14 9-14 9V3z" />
              </svg>
            )}
          </button>

          <button
            onClick={onNext}
            className="p-1 text-gray-300 hover:text-white transition-colors"
            title="Next"
            aria-label="Next track"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 18l8.5-6L6 6v12zm10-12v12h2V6h-2z" />
            </svg>
          </button>

          <button
            onClick={onCycleRepeat}
            className={`p-1 transition-colors ${repeatMode !== 'off' ? 'text-accent' : 'text-gray-400 hover:text-white'}`}
            title={`Repeat: ${repeatMode}`}
            aria-label={`Repeat mode: ${repeatMode}`}
          >
            {repeatIcons[repeatMode]}
          </button>
        </div>

        <div className="w-full flex items-center gap-2 px-2">
          <span className="text-xs text-gray-400 w-10 text-right tabular-nums">{formatDuration(currentTime)}</span>
          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={progress}
            onChange={handleSeekChange}
            className="flex-1 h-1 accent-accent"
            style={{
              background: `linear-gradient(to right, #1DB954 ${progress}%, #3a3a3a ${progress}%)`,
            }}
            aria-label="Seek"
          />
          <span className="text-xs text-gray-400 w-10 tabular-nums">{formatDuration(duration)}</span>
        </div>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-2 w-[150px] justify-end">
        <button
          onClick={() => onSetVolume(volume > 0 ? 0 : 0.7)}
          className="text-gray-400 hover:text-white transition-colors"
          aria-label={volume > 0 ? 'Mute' : 'Unmute'}
        >
          {volume === 0 ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
            </svg>
          ) : volume < 0.5 ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M18.364 5.636a9 9 0 010 12.728" />
            </svg>
          )}
        </button>
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(volume * 100)}
          onChange={handleVolumeChange}
          className="w-24 h-1 accent-accent"
          style={{
            background: `linear-gradient(to right, #1DB954 ${volume * 100}%, #3a3a3a ${volume * 100}%)`,
          }}
          aria-label="Volume"
        />
      </div>
    </div>
  );
}