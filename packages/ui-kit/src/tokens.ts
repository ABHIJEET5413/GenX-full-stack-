/** GenX design-system tokens */

export type Theme = 'dark' | 'neon' | 'cyberpunk' | 'light' | 'system';

export interface ThemeTokens {
  bg: string; surface: string; line: string; ink: string; muted: string;
  accent: string; cream: string; error: string; success: string; warning: string;
}

export const themeTokens: Record<Exclude<Theme, 'system'>, ThemeTokens> = {
  dark: {
    bg: '#101111', surface: '#181a19', line: '#2b2e2b', ink: '#f4f4ee',
    muted: '#9a9d96', accent: '#d7fa3d', cream: '#ecebe4',
    error: '#ff6078', success: '#4ade80', warning: '#fbbf24',
  },
  neon: {
    bg: '#0a0a1a', surface: '#131326', line: '#2a2a4a', ink: '#e0e0ff',
    muted: '#8888aa', accent: '#00ff88', cream: '#d0d0e0',
    error: '#ff4466', success: '#00ff88', warning: '#ffaa00',
  },
  cyberpunk: {
    bg: '#0d0d0d', surface: '#1a0a2e', line: '#3d1a5c', ink: '#ff00ff',
    muted: '#aa66cc', accent: '#00ffff', cream: '#ffccff',
    error: '#ff0044', success: '#00ff99', warning: '#ff6600',
  },
  light: {
    bg: '#f6f6ef', surface: '#ffffff', line: '#dedfd7', ink: '#151714',
    muted: '#656961', accent: '#3d8c40', cream: '#20221f',
    error: '#dc2626', success: '#16a34a', warning: '#d97706',
  },
};

export const spacing = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64] as const;

export const radius = { none: 0, sm: 4, md: 8, lg: 12, xl: 16, full: 9999 } as const;

export const fontSize = {
  xs: '0.75rem', sm: '0.875rem', md: '1rem', lg: '1.125rem',
  xl: '1.25rem', '2xl': '1.5rem', '3xl': '1.875rem', '4xl': '2.25rem',
} as const;

export const zIndex = {
  base: 0, dropdown: 100, sticky: 200, overlay: 300, modal: 400, toast: 500,
} as const;
