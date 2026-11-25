'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { t, type Locale, type TranslationKey } from '@genx/i18n';
import { ThemeProvider, ToastProvider, themeTokens, useTheme, type ThemeTokens } from '@genx/ui-kit';
import { CallPipProvider } from './call-pip-provider';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  tr: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

const LOCALE_STORAGE_KEY = 'genx-locale';
const LocaleContext = createContext<LocaleContextValue | null>(null);

function resolveActiveTokens(theme: ReturnType<typeof useTheme>['theme']): ThemeTokens {
  if (theme !== 'system') return themeTokens[theme];
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return themeTokens.light;
  }
  return themeTokens.dark;
}

function ThemeVarSync() {
  const { theme } = useTheme();

  useEffect(() => {
    const apply = () => {
      const tokens = resolveActiveTokens(theme);
      const root = document.documentElement.style;
      root.setProperty('--bg', tokens.bg);
      root.setProperty('--surface', tokens.surface);
      root.setProperty('--line', tokens.line);
      root.setProperty('--ink', tokens.ink);
      root.setProperty('--muted', tokens.muted);
      root.setProperty('--accent', tokens.accent);
      root.setProperty('--cream', tokens.cream);
      root.setProperty('--error', tokens.error);
      root.setProperty('--success', tokens.success);
      root.setProperty('--warning', tokens.warning);
      root.setProperty('--gx-bg', tokens.bg);
      root.setProperty('--gx-surface', tokens.surface);
      root.setProperty('--gx-line', tokens.line);
      root.setProperty('--gx-ink', tokens.ink);
      root.setProperty('--gx-muted', tokens.muted);
      root.setProperty('--gx-accent', tokens.accent);
      root.setProperty('--gx-accent-ink', theme === 'light' ? '#ffffff' : '#0b0e05');
      document.documentElement.dataset.theme = theme;
    };

    apply();
    if (theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: light)');
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');

  useEffect(() => {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === 'en' || stored === 'hi') {
      setLocaleState(stored);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === 'en' ? 'hi' : 'en';
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const tr = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => t(locale, key, params),
    [locale],
  );

  const localeValue = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, toggleLocale, tr }),
    [locale, setLocale, toggleLocale, tr],
  );

  return (
    <ThemeProvider initial="dark">
      <ThemeVarSync />
      <ToastProvider>
        <LocaleContext.Provider value={localeValue}>
          <CallPipProvider>{children}</CallPipProvider>
        </LocaleContext.Provider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used within AppProviders');
  }
  return ctx;
}
