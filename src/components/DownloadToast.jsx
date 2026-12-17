import React, { useEffect, useState } from 'react';
import { onDownloadProgress } from '../utils/fileSystem';
import {
  getDownloadStatus,
  setDownloadStatus,
  subscribeDownloadStatus,
} from '../utils/downloadStatus';

const AUTO_HIDE_MS = 3000;

export default function DownloadToast() {
  const [status, setStatus] = useState(getDownloadStatus);

  useEffect(() => subscribeDownloadStatus(setStatus), []);

  useEffect(() => {
    const cleanup = onDownloadProgress((progress) => {
      if (!progress || !getDownloadStatus().active) return;
      setDownloadStatus({
        percent: typeof progress.percent === 'number' ? progress.percent : 0,
        status: progress.eta ? `Downloading, ETA ${progress.eta}` : 'Downloading...',
      });
    });
    return cleanup;
  }, []);

  const isFinished = status.done || Boolean(status.error);

  useEffect(() => {
    if (!isFinished) return undefined;
    const timer = setTimeout(() => {
      setDownloadStatus({ done: false, error: '' });
    }, AUTO_HIDE_MS);
    return () => clearTimeout(timer);
  }, [isFinished]);

  if (!status.active && !isFinished) return null;

  const percent = Math.min(100, Math.max(0, Math.round(status.percent || 0)));
  const title = status.error ? 'Download failed' : status.done ? 'Download complete' : 'Downloading';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 z-[55] w-64 max-w-[calc(100vw-2rem)] bg-dark-800 border border-gray-700 rounded-lg shadow-xl px-3 py-2"
    >
      <div className="flex items-center justify-between text-xs text-gray-300 mb-1.5">
        <span className="font-medium">{title}</span>
        {status.active && <span className="text-gray-500">{percent}%</span>}
      </div>
      {status.error ? (
        <p className="text-xs text-red-300 truncate" title={status.error}>
          {status.error}
        </p>
      ) : (
        <>
          <div className="w-full h-1 bg-dark-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${status.done ? 100 : percent}%` }}
            />
          </div>
          {status.status && (
            <p className="text-[11px] text-gray-500 mt-1 truncate">{status.status}</p>
          )}
        </>
      )}
    </div>
  );
}