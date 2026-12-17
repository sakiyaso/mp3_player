import React, { useEffect, useState } from 'react';
import { THEMES, BRIGHTNESS_RANGE } from '../utils/settings';

const TABS = [
  { id: 'appearance', label: 'Appearance' },
  { id: 'sound', label: 'Sound' },
  { id: 'updates', label: 'Updates' },
];

function AppearancePanel({ settings, onChange }) {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-sm font-medium text-gray-300 mb-2">Color theme</h3>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(THEMES).map(([id, theme]) => {
            const selected = settings.theme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChange({ theme: id })}
                aria-pressed={selected}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border text-sm transition-colors ${
                  selected
                    ? 'border-accent text-white'
                    : 'border-gray-700 text-gray-400 hover:text-white hover:border-gray-600'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full flex-shrink-0 border border-gray-600"
                  style={{ backgroundColor: `rgb(${theme.colors.accent})` }}
                />
                {theme.label}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-300">Brightness</h3>
          <span className="text-xs text-gray-500">{settings.brightness}%</span>
        </div>
        <input
          type="range"
          min={BRIGHTNESS_RANGE.min}
          max={BRIGHTNESS_RANGE.max}
          step={1}
          value={settings.brightness}
          onChange={(e) => onChange({ brightness: Number(e.target.value) })}
          className="w-full"
          aria-label="Brightness"
        />
      </section>
    </div>
  );
}

function SoundPanel({ settings, onChange }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-sm font-medium text-gray-300">Startup volume</h3>
          <p className="text-xs text-gray-500 mt-0.5">Volume the player uses when the app opens.</p>
        </div>
        <span className="text-xs text-gray-500">{settings.startupVolume}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={settings.startupVolume}
        onChange={(e) => onChange({ startupVolume: Number(e.target.value) })}
        className="w-full"
        aria-label="Startup volume"
      />
    </section>
  );
}

function UpdatesPanel() {
  const [currentVersion, setCurrentVersion] = useState('');
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const loadVersion = async () => {
      try {
        const version = await window.electronAPI?.getAppVersion?.();
        if (!cancelled) setCurrentVersion(version || '');
      } catch {
        // The version stays blank when the bridge is unavailable.
      }
    };
    loadVersion();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCheck = async () => {
    setChecking(true);
    setResult(null);
    try {
      const info = await window.electronAPI.checkForUpdates();
      setResult(info);
    } catch (err) {
      setResult({ error: err.message || 'Update check failed' });
    } finally {
      setChecking(false);
    }
  };

  const renderResult = () => {
    if (!result) return null;
    if (result.error) {
      return (
        <div className="px-3 py-2 bg-red-900/30 border border-red-800 rounded-lg text-sm text-red-300">
          Could not check for updates: {result.error}
        </div>
      );
    }
    if (result.updateAvailable) {
      return (
        <div className="px-3 py-2 bg-green-900/30 border border-green-800 rounded-lg text-sm text-green-300 flex items-center justify-between gap-3">
          <span>Version {result.latestVersion} is available.</span>
          {result.url && (
            <button
              type="button"
              onClick={() => window.electronAPI.openExternal(result.url)}
              className="px-3 py-1.5 bg-accent text-black font-medium rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap"
            >
              View release
            </button>
          )}
        </div>
      );
    }
    return <p className="text-sm text-gray-400">You are up to date.</p>;
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-gray-400">Installed version</p>
        <p className="text-white font-medium">{currentVersion || 'Unknown'}</p>
      </div>
      <button
        type="button"
        onClick={handleCheck}
        disabled={checking}
        className="px-4 py-2 bg-dark-700 border border-gray-700 rounded-lg text-sm text-gray-200 hover:text-white hover:border-gray-600 transition-colors disabled:opacity-50"
      >
        {checking ? 'Checking...' : 'Check for updates'}
      </button>
      {renderResult()}
    </div>
  );
}

export default function SettingsModal({ initialTab, settings, onChange, onClose }) {
  const [tab, setTab] = useState(initialTab || 'appearance');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleBackdropDown = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onMouseDown={handleBackdropDown}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="bg-dark-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800 flex-shrink-0">
          <h2 id="settings-title" className="text-base font-semibold text-white">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors"
            aria-label="Close settings"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div role="tablist" className="flex gap-1 px-5 border-b border-gray-800 flex-shrink-0">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`px-3 py-2.5 text-sm border-b-2 -mb-px transition-colors ${
                  active
                    ? 'border-accent text-white'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="p-5 overflow-y-auto">
          {tab === 'appearance' && <AppearancePanel settings={settings} onChange={onChange} />}
          {tab === 'sound' && <SoundPanel settings={settings} onChange={onChange} />}
          {tab === 'updates' && <UpdatesPanel />}
        </div>
      </div>
    </div>
  );
}