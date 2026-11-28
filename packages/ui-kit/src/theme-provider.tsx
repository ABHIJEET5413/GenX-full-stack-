import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { type Theme, type ThemeTokens, themeTokens } from './tokens';

interface ThemeCtx { theme: Theme; setTheme: (t: Theme) => void; toggleTheme: () => void }
const Ctx = createContext<ThemeCtx | null>(null);

const STORAGE_KEY = 'genx-theme';
const CYCLE: Theme[] = ['dark', 'neon', 'cyberpunk', 'light', 'system'];

function resolveTokens(theme: Theme): ThemeTokens {
  if (theme !== 'system') return themeTokens[theme];
  if (typeof window === 'undefined') return themeTokens.dark;
  return window.matchMedia('(prefers-color-scheme: light)').matches
    ? themeTokens.light : themeTokens.dark;
}

function toVars(t: ThemeTokens): Record<string, string> {
  const v: Record<string, string> = {};
  for (const [k, val] of Object.entries(t)) v[`--${k}`] = val;
  return v;
}

export function ThemeProvider({ children, initial = 'dark' }: { children: ReactNode; initial?: Theme }) {
  const [theme, setThemeRaw] = useState<Theme>(initial);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (saved) setThemeRaw(saved);
  }, []);

  const setTheme = useCallback((t: Theme) => { setThemeRaw(t); localStorage.setItem(STORAGE_KEY, t); }, []);
  const toggleTheme = useCallback(() => {
    setThemeRaw(prev => { const next = CYCLE[(CYCLE.indexOf(prev) + 1) % CYCLE.length]!; localStorage.setItem(STORAGE_KEY, next); return next; });
  }, []);

  const [resolved, setResolved] = useState(() => resolveTokens(theme));
  useEffect(() => {
    setResolved(resolveTokens(theme));
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const handler = () => setResolved(resolveTokens('system'));
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  const ctx = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);
  return (
    <Ctx.Provider value={ctx}>
      <div style={toVars(resolved)}>{children}</div>
    </Ctx.Provider>
  );
}

export function useTheme(): ThemeCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
