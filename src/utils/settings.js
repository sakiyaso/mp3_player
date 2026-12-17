export const STORAGE_KEY = 'mp3player.settings';

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  brightness: 100,
  startupVolume: 70,
};

export const BRIGHTNESS_RANGE = { min: 50, max: 110 };

// Colors are stored as "R G B" triplets so Tailwind can apply opacity modifiers.
export const THEMES = {
  dark: {
    label: 'Dark',
    colors: {
      'dark-950': '10 10 10',
      'dark-900': '18 18 18',
      'dark-800': '26 26 26',
      'dark-700': '42 42 42',
      accent: '29 185 84',
      'accent-hover': '30 215 96',
      scroll: '58 58 58',
      'scroll-hover': '74 74 74',
    },
  },
  midnight: {
    label: 'Midnight',
    colors: {
      'dark-950': '7 11 22',
      'dark-900': '11 16 32',
      'dark-800': '19 26 46',
      'dark-700': '29 39 64',
      accent: '96 165 250',
      'accent-hover': '147 197 253',
      scroll: '44 58 92',
      'scroll-hover': '62 80 122',
    },
  },
  amoled: {
    label: 'AMOLED',
    colors: {
      'dark-950': '0 0 0',
      'dark-900': '0 0 0',
      'dark-800': '13 13 13',
      'dark-700': '26 26 26',
      accent: '29 185 84',
      'accent-hover': '30 215 96',
      scroll: '40 40 40',
      'scroll-hover': '60 60 60',
    },
  },
  warm: {
    label: 'Warm',
    colors: {
      'dark-950': '18 14 11',
      'dark-900': '26 20 16',
      'dark-800': '36 28 22',
      'dark-700': '51 40 31',
      accent: '249 115 22',
      'accent-hover': '251 146 60',
      scroll: '80 62 48',
      'scroll-hover': '100 80 62',
    },
  },
};

const clamp = (value, min, max, fallback) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

export function normalizeSettings(input) {
  const source = input && typeof input === 'object' ? input : {};
  return {
    theme: Object.prototype.hasOwnProperty.call(THEMES, source.theme)
      ? source.theme
      : DEFAULT_SETTINGS.theme,
    brightness: clamp(
      Number(source.brightness),
      BRIGHTNESS_RANGE.min,
      BRIGHTNESS_RANGE.max,
      DEFAULT_SETTINGS.brightness
    ),
    startupVolume: clamp(
      Number(source.startupVolume),
      0,
      100,
      DEFAULT_SETTINGS.startupVolume
    ),
  };
}

export function loadSettings() {
  try {
    return normalizeSettings(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return normalizeSettings(null);
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage can be full or unavailable. Settings still apply for this session.
  }
}

export function applySettings(settings) {
  const root = document.documentElement;
  const palette = THEMES[settings.theme] || THEMES[DEFAULT_SETTINGS.theme];
  Object.entries(palette.colors).forEach(([name, triplet]) => {
    root.style.setProperty(`--c-${name}`, triplet);
  });

  const appRoot = document.getElementById('root');
  if (appRoot) {
    appRoot.style.filter =
      settings.brightness === 100 ? '' : `brightness(${settings.brightness / 100})`;
  }
}