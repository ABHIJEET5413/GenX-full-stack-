'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { type Theme, useTheme } from '@genx/ui-kit';
import { socialApi, type SearchDoc } from '../lib/social-api';
import { useLocale } from './app-providers';
import styles from './app-shell.module.css';

const THEME_OPTIONS: readonly Theme[] = ['dark', 'neon', 'cyberpunk', 'light', 'system'];

interface NavItem {
  href: string;
  icon: string;
  labelKey: 'nav.home' | 'nav.explore' | 'nav.reels' | 'nav.messages' | 'nav.notifications' | 'nav.profile';
  match: (pathname: string) => boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { href: '/', icon: '⌂', labelKey: 'nav.home', match: (p) => p === '/' || p.startsWith('/post/') || p.startsWith('/stories/') },
  { href: '/explore', icon: '⌕', labelKey: 'nav.explore', match: (p) => p.startsWith('/explore') || p.startsWith('/search') },
  { href: '/reels', icon: '◉', labelKey: 'nav.reels', match: (p) => p.startsWith('/reels') },
  { href: '/messages', icon: '✉', labelKey: 'nav.messages', match: (p) => p.startsWith('/messages') },
  { href: '/notifications', icon: '✦', labelKey: 'nav.notifications', match: (p) => p.startsWith('/notifications') },
  { href: '/profile', icon: '☺', labelKey: 'nav.profile', match: (p) => p.startsWith('/profile') || p.startsWith('/u/') },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const { theme, setTheme, toggleTheme } = useTheme();
  const { locale, toggleLocale, tr } = useLocale();
  const [offline, setOffline] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchDoc[]>([]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q || !signedIn) { setSuggestions([]); return; }
    const timer = setTimeout(() => {
      void socialApi.autocomplete(q, 'ALL', 5).then((res) => setSuggestions(res.items)).catch(() => setSuggestions([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, signedIn]);

  useEffect(() => {
    setOffline(!navigator.onLine);
    setSignedIn(Boolean(sessionStorage.getItem('genx.accessToken')));
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [pathname]);

  const signOut = () => {
    sessionStorage.removeItem('genx.accessToken');
    setSignedIn(false);
    window.location.assign('/login');
  };

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar} aria-label="GenX navigation">
        <Link href="/" className={styles.brand} aria-label="GenX home">
          <span>G</span>enX<i>·</i>
        </Link>

        <form
          className={styles.searchForm}
          onSubmit={(e) => {
            e.preventDefault();
            if (!searchQuery.trim()) return;
            setSuggestions([]);
            router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
          }}
        >
          <input
            aria-label="Quick search GenX"
            className={styles.searchInput}
            placeholder="Search @users, #tags…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {suggestions.length > 0 && (
            <ul className={styles.searchDropdown} role="listbox" aria-label="Search suggestions">
              {suggestions.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.type === 'USER' ? `/u/${item.entityId}` : item.type === 'HASHTAG' ? `/explore?topic=${encodeURIComponent(item.entityId)}` : `/post/${item.entityId}`}
                    onClick={() => setSuggestions([])}
                  >
                    <strong>{item.title}</strong>
                    <small>{item.type}</small>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </form>

        <nav className={styles.navList} aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <span className={styles.navIcon} aria-hidden="true">{item.icon}</span>
                <span>{tr(item.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.controls}>
          <div className={styles.rowActions} aria-label="Realtime media spaces">
            <Link href="/calls" className={styles.authLink}>Calls</Link>
            <Link href="/live" className={styles.authLink}>Live</Link>
            <Link href="/watch" className={styles.authLink}>Watch</Link>
            <Link href="/play" className={styles.authLink}>Play</Link>
            <Link href="/matchmaking" className={styles.authLink}>Match</Link>
            <Link href="/communities" className={styles.authLink}>Groups</Link>
            <Link href="/events" className={styles.authLink}>Events</Link>
            <Link href="/marketplace" className={styles.authLink}>Market</Link>
            <Link href="/studio" className={styles.authLink}>Studio</Link>
            <Link href="/privacy" className={styles.authLink}>Privacy</Link>
          </div>
          <label className={styles.controlRow}>
            <span className={styles.controlLabel}>Theme</span>
            <select
              aria-label="Theme selector"
              className={styles.select}
              value={theme}
              onChange={(event) => setTheme(event.target.value as Theme)}
            >
              {THEME_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {tr(`themes.${option}`)}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.rowActions}>
            <button
              type="button"
              className={styles.langToggle}
              onClick={toggleLocale}
              aria-label={locale === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
            >
              {locale === 'en' ? 'EN / हि' : 'हि / EN'}
            </button>

            {signedIn ? (
              <button type="button" className={styles.authLink} onClick={signOut}>
                Sign out
              </button>
            ) : (
              <Link href="/login" className={styles.authLink}>
                {tr('auth.signIn')}
              </Link>
            )}
          </div>
        </div>
      </aside>

      <div className={styles.contentWrap}>
        <header className={styles.mobileTop}>
          <Link href="/" className={styles.brand} aria-label="GenX home">
            <span>G</span>enX<i>·</i>
          </Link>
          <div className={styles.mobileControls}>
            <button
              type="button"
              className={styles.langToggle}
              onClick={toggleTheme}
              aria-label={`Switch theme (current ${theme})`}
            >
              {tr(`themes.${theme}`)}
            </button>
            <button
              type="button"
              className={styles.langToggle}
              onClick={toggleLocale}
              aria-label="Toggle language"
            >
              {locale === 'en' ? 'EN/हि' : 'हि/EN'}
            </button>
          </div>
        </header>

        {offline && (
          <div className={styles.offlineBanner} role="status" aria-live="polite">
            {tr('feed.offline')} — changes cannot sync until your connection returns.
          </div>
        )}

        <main className={styles.main} id="main-content">
          {children}
        </main>
      </div>

      <nav className={styles.bottomBar} aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => {
          const active = item.match(pathname);
          const label = tr(item.labelKey);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.bottomLink} ${active ? styles.bottomLinkActive : ''}`}
              aria-current={active ? 'page' : undefined}
              aria-label={label}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
