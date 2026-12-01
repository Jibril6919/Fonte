export const THEMES = {
  dark: {
    bg: '#09090B',
    bgT: 'rgba(9,9,11,0.82)',
    surface: '#131316',
    surface2: '#1D1D22',
    raise: '#2A2A31',
    text: '#FAFAF8',
    sub: '#9C9CA4',
    faint: '#5E5E66',
    hairline: 'rgba(255,255,255,0.06)',
    hairline2: 'rgba(255,255,255,0.16)',
    cardline: 'rgba(255,255,255,0.055)',
    plaqueHi: 'rgba(255,255,255,0.06)',
    shadow: 'inset 0 1px 0 rgba(255,255,255,0.035)',
    shadowLg: '0 24px 48px -12px rgba(0,0,0,0.55)',
    overlay: 'rgba(0,0,0,0.64)',
    scheme: 'dark',
  },
  black: {
    bg: '#000000',
    bgT: 'rgba(0,0,0,0.8)',
    surface: '#0E0E11',
    surface2: '#191920',
    raise: '#25252C',
    text: '#FAFAF8',
    sub: '#98989F',
    faint: '#585860',
    hairline: 'rgba(255,255,255,0.07)',
    hairline2: 'rgba(255,255,255,0.18)',
    cardline: 'rgba(255,255,255,0.06)',
    plaqueHi: 'rgba(255,255,255,0.07)',
    shadow: 'inset 0 1px 0 rgba(255,255,255,0.035)',
    shadowLg: '0 24px 48px -12px rgba(0,0,0,0.7)',
    overlay: 'rgba(0,0,0,0.72)',
    scheme: 'dark',
  },
  light: {
    bg: '#F4F4F2',
    bgT: 'rgba(244,244,242,0.85)',
    surface: '#FFFFFF',
    surface2: '#ECEBE8',
    raise: '#FFFFFF',
    text: '#161618',
    sub: '#6E6E75',
    faint: '#A6A6AC',
    hairline: 'rgba(0,0,0,0.07)',
    hairline2: 'rgba(0,0,0,0.18)',
    cardline: 'rgba(0,0,0,0.05)',
    plaqueHi: 'rgba(255,255,255,0.9)',
    shadow: '0 1px 2px rgba(17,17,20,0.04), 0 4px 16px rgba(17,17,20,0.05)',
    shadowLg: '0 24px 48px -12px rgba(17,17,20,0.18)',
    overlay: 'rgba(20,20,24,0.42)',
    scheme: 'light',
  },
};

export const ACCENTS = [
  {
    id: 'fonte',
    name: 'Fonte',
    dark: '#FF4F33',
    light: '#DE3A20',
  },
  {
    id: 'ambre',
    name: 'Ambre',
    dark: '#F2A71B',
    light: '#C98700',
  },
  {
    id: 'vert',
    name: 'Vert',
    dark: '#35C476',
    light: '#1D9C57',
  },
  {
    id: 'bleu',
    name: 'Bleu',
    dark: '#4D9DFF',
    light: '#2470E0',
  },
  {
    id: 'violet',
    name: 'Violet',
    dark: '#9C8DFF',
    light: '#6D59E0',
  },
  {
    id: 'mono',
    name: 'Mono',
    dark: '#EDEBE6',
    light: '#1A1A1C',
  },
];

const textColorOn = (e) => {
  try {
    let t = parseInt(e.slice(1, 3), 16);
    let a = parseInt(e.slice(3, 5), 16);
    let r = parseInt(e.slice(5, 7), 16);
    if ((t * 299 + a * 587 + r * 114) / 1000 >= 150) {
      return '#161616';
    } else {
      return '#FFFFFF';
    }
  } catch {
    return '#FFFFFF';
  }
};

export const accentColor = (e) => {
  if (e.accent === 'custom' && e.customColor) {
    return e.customColor;
  }
  let t = ACCENTS.find((r) => r.id === e.accent) || ACCENTS[0];
  let a = e.theme === 'light' ? 'light' : 'dark';
  return t[a] || t.dark;
};

export const accentTextColor = (e) =>
  e.accent === 'custom' && e.customColor
    ? textColorOn(e.customColor)
    : e.accent === 'ambre'
      ? '#161616'
      : e.accent === 'mono'
        ? e.theme === 'light'
          ? '#F6F5F3'
          : '#131316'
        : '#FFFFFF';

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  accent: 'fonte',
  customColor: '#FF4F33',
  unit: 'kg',
  showRpe: true,
  restOn: false,
  restTarget: 90,
  bodyTracking: false,
  bodyMode: 'day',
  reviewsOn: true,
  goal: {
    type: 'none',
    target: 4,
    programId: null,
  },
  logoBg: '#0B0B0C',
  logoFg: '#FF4F33',
};
