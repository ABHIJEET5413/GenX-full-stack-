'use client';

import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { t, type Locale, type TranslationKey } from '@genx/i18n';
import { ThemeProvider, ToastProvider, themeTokens, useTheme, type ThemeTokens } from '@genx/ui-kit';
import { gateway, type AuthUserDto } from '../lib/gateway';
import { recordNavigationPath } from '../lib/nav-history';
import { CallPipProvider } from './call-pip-provider';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  tr: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

export type AuthStatus = 'loading' | 'unauthenticated' | 'authenticated';

interface AuthContextValue {
  authStatus: AuthStatus;
  user: AuthUserDto | null;
  refreshAuth: () => Promise<void>;
  setSession: (user: AuthUserDto, accessToken?: string) => void;
  signOut: () => Promise<void>;
}

const LOCALE_STORAGE_KEY = 'genx-locale';
const LocaleContext = createContext<LocaleContextValue | null>(null);
const AuthContext = createContext<AuthContextValue | null>(null);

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

function NavigationHistoryTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) recordNavigationPath(pathname);
  }, [pathname]);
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

  const [authStatus, setAuthStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const redirectedRef = useRef(false);

  const redirectToLoginOnce = useCallback(() => {
    if (redirectedRef.current || typeof window === 'undefined') return;
    const path = window.location?.pathname ?? '/';
    const isPublic = path === '/' || path.startsWith('/login') || path.startsWith('/register') || path.startsWith('/complete-account');
    if (isPublic) return;
    redirectedRef.current = true;
    window.location.replace('/login');
  }, []);

  const refreshAuth = useCallback(async () => {
    const me = await gateway.me();
    if (me.ok) {
      redirectedRef.current = false;
      setUser(me.data.user);
      setAuthStatus('authenticated');
      return;
    }
    if (me.code === 'OFFLINE') {
      return;
    }
    const refreshed = await gateway.refresh();
    if (refreshed.ok) {
      const retry = await gateway.me();
      if (retry.ok) {
        redirectedRef.current = false;
        setUser(retry.data.user);
        setAuthStatus('authenticated');
        return;
      }
    }
    setUser(null);
    setAuthStatus('unauthenticated');
    redirectToLoginOnce();
  }, [redirectToLoginOnce]);

  const setSession = useCallback((nextUser: AuthUserDto, _accessToken?: string) => {
    redirectedRef.current = false;
    setUser(nextUser);
    setAuthStatus('authenticated');
  }, []);

  const signOut = useCallback(async () => {
    await gateway.logout().catch(() => undefined);
    setUser(null);
    setAuthStatus('unauthenticated');
    window.location.assign('/');
  }, []);

  useEffect(() => {
    void refreshAuth();
    const onChanged = () => { void refreshAuth(); };
    const onExpired = () => {
      setUser(null);
      setAuthStatus('unauthenticated');
      redirectToLoginOnce();
    };
    window.addEventListener('genx:auth-changed', onChanged);
    window.addEventListener('genx:session-expired', onExpired);
    return () => {
      window.removeEventListener('genx:auth-changed', onChanged);
      window.removeEventListener('genx:session-expired', onExpired);
    };
  }, [refreshAuth, redirectToLoginOnce]);

  const authValue = useMemo<AuthContextValue>(
    () => ({ authStatus, user, refreshAuth, setSession, signOut }),
    [authStatus, user, refreshAuth, setSession, signOut],
  );

  return (
    <ThemeProvider initial="dark">
      <ThemeVarSync />
      <NavigationHistoryTracker />
      <ToastProvider>
        <LocaleContext.Provider value={localeValue}>
          <AuthContext.Provider value={authValue}>
            <CallPipProvider>{children}</CallPipProvider>
          </AuthContext.Provider>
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

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AppProviders');
  }
  return ctx;
}
