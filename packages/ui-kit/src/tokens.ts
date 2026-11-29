/** GenX Atelier design-system tokens */

export type Theme = 'dark' | 'neon' | 'cyberpunk' | 'light' | 'system';

export interface ThemeTokens {
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceHover: string;
  surfaceGlass: string;
  line: string;
  lineSubtle: string;
  ink: string;
  inkSecondary: string;
  muted: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentInk: string;
  cream: string;
  error: string;
  success: string;
  warning: string;
  ringUnseen: string;
  ringSeen: string;
  ringCloseFriends: string;
  shadowSm: string;
  shadowMd: string;
  shadowLg: string;
  shadowModal: string;
}

export const themeTokens: Record<Exclude<Theme, 'system'>, ThemeTokens> = {
  dark: {
    bg: '#09090b',
    surface: '#121215',
    surfaceElevated: '#1a1a1f',
    surfaceHover: '#222229',
    surfaceGlass: 'rgba(18, 18, 21, 0.78)',
    line: '#27272e',
    lineSubtle: 'rgba(255, 255, 255, 0.06)',
    ink: '#f7f6f2',
    inkSecondary: '#c8c7c2',
    muted: '#8e8e98',
    accent: '#ff5232',
    accentHover: '#ff694d',
    accentSoft: 'rgba(255, 82, 50, 0.14)',
    accentInk: '#ffffff',
    cream: '#f3efe6',
    error: '#ff5c77',
    success: '#22c55e',
    warning: '#f59e0b',
    ringUnseen: 'linear-gradient(135deg, #ff5232 0%, #f59e0b 52%, #ec4899 100%)',
    ringSeen: '#34343d',
    ringCloseFriends: 'linear-gradient(135deg, #22c55e 0%, #10b981 100%)',
    shadowSm: '0 2px 8px rgba(0, 0, 0, 0.28)',
    shadowMd: '0 8px 24px rgba(0, 0, 0, 0.38)',
    shadowLg: '0 18px 48px rgba(0, 0, 0, 0.52)',
    shadowModal: '0 28px 80px rgba(0, 0, 0, 0.68)',
  },
  light: {
    bg: '#faf9f6',
    surface: '#ffffff',
    surfaceElevated: '#f2f0eb',
    surfaceHover: '#eae7e0',
    surfaceGlass: 'rgba(250, 249, 246, 0.84)',
    line: '#e4e1d9',
    lineSubtle: 'rgba(17, 17, 19, 0.06)',
    ink: '#111113',
    inkSecondary: '#3f3f46',
    muted: '#64646e',
    accent: '#d9381e',
    accentHover: '#be2d15',
    accentSoft: 'rgba(217, 56, 30, 0.10)',
    accentInk: '#ffffff',
    cream: '#22211e',
    error: '#dc2626',
    success: '#16a34a',
    warning: '#d97706',
    ringUnseen: 'linear-gradient(135deg, #e11d48 0%, #f97316 55%, #f59e0b 100%)',
    ringSeen: '#d4d1c8',
    ringCloseFriends: 'linear-gradient(135deg, #16a34a 0%, #059669 100%)',
    shadowSm: '0 1px 4px rgba(17, 17, 19, 0.06)',
    shadowMd: '0 6px 20px rgba(17, 17, 19, 0.08)',
    shadowLg: '0 16px 40px rgba(17, 17, 19, 0.12)',
    shadowModal: '0 24px 64px rgba(17, 17, 19, 0.18)',
  },
  neon: {
    bg: '#080914',
    surface: '#101224',
    surfaceElevated: '#171a33',
    surfaceHover: '#1f2342',
    surfaceGlass: 'rgba(16, 18, 36, 0.80)',
    line: '#262b4d',
    lineSubtle: 'rgba(255, 255, 255, 0.08)',
    ink: '#eef0ff',
    inkSecondary: '#b8bce0',
    muted: '#7f85b2',
    accent: '#00f59b',
    accentHover: '#33ffad',
    accentSoft: 'rgba(0, 245, 155, 0.14)',
    accentInk: '#041a10',
    cream: '#d8dcf5',
    error: '#ff4769',
    success: '#00f59b',
    warning: '#ffb020',
    ringUnseen: 'linear-gradient(135deg, #00f59b 0%, #00c2ff 55%, #7c3aed 100%)',
    ringSeen: '#2e345c',
    ringCloseFriends: 'linear-gradient(135deg, #22c55e 0%, #00f59b 100%)',
    shadowSm: '0 2px 10px rgba(0, 0, 0, 0.35)',
    shadowMd: '0 8px 28px rgba(0, 0, 0, 0.48)',
    shadowLg: '0 18px 48px rgba(0, 0, 0, 0.60)',
    shadowModal: '0 28px 80px rgba(0, 0, 0, 0.72)',
  },
  cyberpunk: {
    bg: '#0c0812',
    surface: '#170d26',
    surfaceElevated: '#211336',
    surfaceHover: '#2b1946',
    surfaceGlass: 'rgba(23, 13, 38, 0.80)',
    line: '#3a205c',
    lineSubtle: 'rgba(255, 255, 255, 0.08)',
    ink: '#faf0ff',
    inkSecondary: '#dfb8f5',
    muted: '#a47bc4',
    accent: '#00f0ff',
    accentHover: '#4ff6ff',
    accentSoft: 'rgba(0, 240, 255, 0.14)',
    accentInk: '#06191c',
    cream: '#f8d6ff',
    error: '#ff2a6d',
    success: '#05ffa1',
    warning: '#ffc857',
    ringUnseen: 'linear-gradient(135deg, #ff2a6d 0%, #ff7a00 50%, #00f0ff 100%)',
    ringSeen: '#462a6b',
    ringCloseFriends: 'linear-gradient(135deg, #05ffa1 0%, #00d98b 100%)',
    shadowSm: '0 2px 10px rgba(0, 0, 0, 0.38)',
    shadowMd: '0 8px 28px rgba(0, 0, 0, 0.50)',
    shadowLg: '0 18px 48px rgba(0, 0, 0, 0.62)',
    shadowModal: '0 28px 80px rgba(0, 0, 0, 0.76)',
  },
};

export const spacing = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64] as const;

export const radius = {
  none: 0,
  xs: 4,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  '2xl': 26,
  full: 9999,
} as const;

export const fontSize = {
  xs: '0.75rem',
  sm: '0.875rem',
  md: '1rem',
  lg: '1.125rem',
  xl: '1.25rem',
  '2xl': '1.5rem',
  '3xl': '1.875rem',
  '4xl': '2.25rem',
} as const;

export const typography = {
  fontFamily: {
    sans: "var(--font-sans, 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif)",
    display: "var(--font-display, 'Instrument Serif', Georgia, serif)",
    mono: "var(--font-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace)",
  },
  typeScale: {
    micro: { size: '0.6875rem', lineHeight: 1.35, letterSpacing: '0.02em' },
    caption: { size: '0.75rem', lineHeight: 1.4, letterSpacing: '0.01em' },
    bodySm: { size: '0.875rem', lineHeight: 1.45, letterSpacing: '0em' },
    body: { size: '0.9375rem', lineHeight: 1.5, letterSpacing: '-0.005em' },
    titleSm: { size: '1rem', lineHeight: 1.35, letterSpacing: '-0.01em' },
    titleMd: { size: '1.25rem', lineHeight: 1.25, letterSpacing: '-0.02em' },
    titleLg: { size: '1.625rem', lineHeight: 1.18, letterSpacing: '-0.025em' },
    display: { size: '2.25rem', lineHeight: 1.08, letterSpacing: '-0.03em' },
  },
} as const;

export const motion = {
  durations: {
    instant: '90ms',
    fast: '160ms',
    normal: '240ms',
    slow: '360ms',
    spring: '420ms',
  },
  easings: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    decelerate: 'cubic-bezier(0.16, 1, 0.3, 1)',
    spring: 'cubic-bezier(0.22, 1.35, 0.36, 1)',
  },
} as const;

export const elevation = {
  flat: 'none',
  raised: 'var(--shadowSm)',
  floating: 'var(--shadowMd)',
  overlay: 'var(--shadowLg)',
  modal: 'var(--shadowModal)',
} as const;

export const zIndex = {
  base: 0,
  dropdown: 100,
  sticky: 200,
  overlay: 300,
  modal: 400,
  toast: 500,
} as const;

const TOKEN_CSS_VARS: Readonly<Record<keyof ThemeTokens, string>> = {
  bg: '--bg',
  surface: '--surface',
  surfaceElevated: '--surfaceElevated',
  surfaceHover: '--surfaceHover',
  surfaceGlass: '--surfaceGlass',
  line: '--line',
  lineSubtle: '--lineSubtle',
  ink: '--ink',
  inkSecondary: '--inkSecondary',
  muted: '--muted',
  accent: '--accent',
  accentHover: '--accentHover',
  accentSoft: '--accentSoft',
  accentInk: '--accentInk',
  cream: '--cream',
  error: '--error',
  success: '--success',
  warning: '--warning',
  ringUnseen: '--ringUnseen',
  ringSeen: '--ringSeen',
  ringCloseFriends: '--ringCloseFriends',
  shadowSm: '--shadowSm',
  shadowMd: '--shadowMd',
  shadowLg: '--shadowLg',
  shadowModal: '--shadowModal',
};

export function themeTokensToCssVars(tokens: ThemeTokens): Record<string, string> {
  const vars: Record<string, string> = {
    '--gx-bg': tokens.bg,
    '--gx-surface': tokens.surface,
    '--gx-line': tokens.line,
    '--gx-ink': tokens.ink,
    '--gx-muted': tokens.muted,
    '--gx-accent': tokens.accent,
    '--gx-accent-ink': tokens.accentInk,
    '--ease-standard': motion.easings.standard,
    '--ease-decelerate': motion.easings.decelerate,
    '--ease-spring': motion.easings.spring,
    '--dur-fast': motion.durations.fast,
    '--dur-normal': motion.durations.normal,
    '--dur-spring': motion.durations.spring,
  };
  for (const [key, cssVar] of Object.entries(TOKEN_CSS_VARS) as Array<[keyof ThemeTokens, string]>) {
    vars[cssVar] = tokens[key];
  }
  return vars;
}
