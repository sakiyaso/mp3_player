import React from 'react';
import { getCoverUrl, defaultCoverArt, formatDuration } from '../utils/metadata';

export default function NowPlaying({ track, currentTime, duration, onClose }) {
  if (!track) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fixed inset-0 z-50 bg-dark-950/95 flex items-center justify-center" onClick={onClose}>
      <div className="max-w-lg w-full mx-4 text-center" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors"
          aria-label="Close now playing"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <img
          src={track.coverArt ? getCoverUrl(track.coverArt) : defaultCoverArt()}
          alt={`${track.title} cover art`}
          className="w-72 h-72 mx-auto rounded-xl shadow-2xl object-cover bg-dark-700 mb-8"
        />

        <h2 className="text-2xl font-bold text-white mb-1 truncate">{track.title}</h2>
        <p className="text-lg text-gray-400 mb-1 truncate">{track.artist}</p>
        <p className="text-sm text-gray-500 mb-6 truncate">{track.album}{track.year ? ` • ${track.year}` : ''}</p>

        <div className="w-full bg-dark-700 rounded-full h-1.5 mb-2">
          <div
            className="bg-accent h-1.5 rounded-full transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>{formatDuration(currentTime)}</span>
          <span>{formatDuration(duration)}</span>
        </div>
      </div>
    </div>
  );
}