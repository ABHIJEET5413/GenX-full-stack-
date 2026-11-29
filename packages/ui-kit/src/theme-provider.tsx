import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { type Theme, type ThemeTokens, themeTokens, themeTokensToCssVars } from './tokens';

interface ThemeCtx {
  theme: Theme;
  resolvedTheme: Exclude<Theme, 'system'>;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
}

const Ctx = createContext<ThemeCtx | null>(null);

const STORAGE_KEY = 'genx-theme';
const CYCLE: Theme[] = ['dark', 'light', 'neon', 'cyberpunk', 'system'];

function resolveThemeName(theme: Theme): Exclude<Theme, 'system'> {
  if (theme !== 'system') return theme;
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function resolveTokens(theme: Theme): ThemeTokens {
  return themeTokens[resolveThemeName(theme)];
}

export function ThemeProvider({ children, initial = 'dark' }: { children: ReactNode; initial?: Theme }) {
  const [theme, setThemeRaw] = useState<Theme>(initial);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (saved && CYCLE.includes(saved)) setThemeRaw(saved);
  }, []);

  const setTheme = useCallback((t: Theme) => {
    setThemeRaw(t);
    localStorage.setItem(STORAGE_KEY, t);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeRaw((prev) => {
      const next = CYCLE[(CYCLE.indexOf(prev) + 1) % CYCLE.length]!;
      localStorage.setItem(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const [resolvedTheme, setResolvedTheme] = useState<Exclude<Theme, 'system'>>(() => resolveThemeName(theme));
  const [resolved, setResolved] = useState<ThemeTokens>(() => resolveTokens(theme));

  useEffect(() => {
    const sync = () => {
      const nextName = resolveThemeName(theme);
      const nextTokens = themeTokens[nextName];
      setResolvedTheme(nextName);
      setResolved(nextTokens);
      if (typeof document !== 'undefined') {
        const root = document.documentElement;
        const vars = themeTokensToCssVars(nextTokens);
        for (const [k, v] of Object.entries(vars)) {
          root.style.setProperty(k, v);
        }
        root.dataset.theme = theme;
        root.dataset.resolvedTheme = nextName;
      }
    };
    sync();
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [theme]);

  const vars = useMemo(() => themeTokensToCssVars(resolved), [resolved]);
  const ctx = useMemo(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  );

  return (
    <Ctx.Provider value={ctx}>
      <div style={vars} data-theme={theme} data-resolved-theme={resolvedTheme}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

export function useTheme(): ThemeCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
