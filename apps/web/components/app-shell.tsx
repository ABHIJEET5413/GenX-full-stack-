'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Card, Spinner, type Theme, useTheme, useToast } from '@genx/ui-kit';
import { socialApi, type SearchDoc } from '../lib/social-api';
import { useAuth, useLocale } from './app-providers';
import { AuthGate } from './auth-gate';
import { GuestBanner } from './guest-banner';
import { LockedFeatureNotice } from './locked-feature-notice';
import { UploadModal } from './upload-modal';
import styles from './app-shell.module.css';

const THEME_OPTIONS: readonly Theme[] = ['dark', 'neon', 'cyberpunk', 'light', 'system'];

interface NavItem {
  href: string;
  icon: string;
  labelKey: 'nav.home' | 'nav.explore' | 'nav.reels' | 'nav.messages' | 'nav.notifications' | 'nav.profile';
  publicAnon: boolean;
  match: (pathname: string) => boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { href: '/', icon: '⌂', labelKey: 'nav.home', publicAnon: true, match: (p) => p === '/' || p.startsWith('/post/') },
  { href: '/explore', icon: '⌕', labelKey: 'nav.explore', publicAnon: true, match: (p) => p.startsWith('/explore') },
  { href: '/reels', icon: '◉', labelKey: 'nav.reels', publicAnon: true, match: (p) => p.startsWith('/reels') },
  { href: '/messages', icon: '✉', labelKey: 'nav.messages', publicAnon: false, match: (p) => p.startsWith('/messages') },
  { href: '/notifications', icon: '✦', labelKey: 'nav.notifications', publicAnon: false, match: (p) => p.startsWith('/notifications') },
  { href: '/profile', icon: '☺', labelKey: 'nav.profile', publicAnon: false, match: (p) => p.startsWith('/profile') || p.startsWith('/u/') },
];

const EXTRA_SPACES: ReadonlyArray<{ href: string; label: string }> = [
  { href: '/calls', label: 'Calls' },
  { href: '/live', label: 'Live' },
  { href: '/watch', label: 'Watch' },
  { href: '/play', label: 'Play' },
  { href: '/matchmaking', label: 'Match' },
  { href: '/communities', label: 'Groups' },
  { href: '/events', label: 'Events' },
  { href: '/marketplace', label: 'Market' },
  { href: '/studio', label: 'Studio' },
  { href: '/privacy', label: 'Privacy' },
];

const isAnonAllowedPath = (pathname: string): boolean =>
  pathname === '/' ||
  pathname === '/explore' ||
  pathname === '/reels' ||
  pathname.startsWith('/post/') ||
  pathname === '/complete-account';

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const { theme, setTheme, toggleTheme } = useTheme();
  const { locale, toggleLocale, tr } = useLocale();
  const { addToast } = useToast();
  const { authStatus, user, signOut } = useAuth();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [offline, setOffline] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchDoc[]>([]);

  const isAuthenticated = authStatus === 'authenticated' && user !== null;
  const isAnonymous = user?.accountType === 'ANONYMOUS';

  useEffect(() => {
    if (!isAuthenticated || isAnonymous) setUploadOpen(false);
  }, [isAuthenticated, isAnonymous]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q || !isAuthenticated || isAnonymous) { setSuggestions([]); return; }
    const timer = setTimeout(() => {
      void socialApi.autocomplete(q, 'ALL', 5).then((res) => setSuggestions(res.items)).catch(() => setSuggestions([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, isAuthenticated, isAnonymous]);

  useEffect(() => {
    setOffline(!navigator.onLine);
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [pathname]);

  if (authStatus === 'loading') {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--bg)', color: 'var(--ink)' }}>
        <Card variant="flat" padding={28} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Spinner size="md" />
          <span>Loading GenX…</span>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthGate />;
  }

  const routeBlockedForAnon = isAnonymous && !isAnonAllowedPath(pathname);

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar} aria-label="GenX navigation">
        <Link href="/" className={styles.brand} aria-label="GenX home">
          <span>G</span>enX<i>·</i>
        </Link>

        {isAnonymous ? (
          <Link
            href="/complete-account"
            className={styles.authLink}
            title={tr('guest.lockedPrompt')}
            style={{ textAlign: 'left' }}
          >
            🔒 Search · {tr('guest.lockedPrompt')}
          </Link>
        ) : (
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
        )}

        <div className={styles.sidebarScroll}>
          <nav className={styles.navList} aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const locked = isAnonymous && !item.publicAnon;
              const active = item.match(pathname);
              if (locked) {
                return (
                  <Link
                    key={item.href}
                    href="/complete-account"
                    className={styles.navLink}
                    aria-disabled="true"
                    title={tr('guest.lockedPrompt')}
                    style={{ opacity: 0.55 }}
                  >
                    <span className={styles.navIcon} aria-hidden="true">{item.icon}</span>
                    <span>{tr(item.labelKey)}</span>
                    <small style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>🔒</small>
                  </Link>
                );
              }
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
            {isAnonymous ? (
              <button
                type="button"
                className={styles.navLink}
                aria-disabled="true"
                title={tr('guest.lockedPrompt')}
                style={{ opacity: 0.55 }}
                onClick={() => {
                  addToast('info', tr('guest.lockedPrompt'));
                  router.push('/complete-account');
                }}
              >
                <span className={styles.navIcon} aria-hidden="true">＋</span>
                <span>{tr('nav.upload')}</span>
                <small style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>🔒</small>
              </button>
            ) : (
              <button
                type="button"
                className={`${styles.navLink} ${uploadOpen ? styles.navLinkActive : ''}`}
                aria-expanded={uploadOpen}
                onClick={() => setUploadOpen(true)}
              >
                <span className={styles.navIcon} aria-hidden="true">＋</span>
                <span>{tr('nav.upload')}</span>
              </button>
            )}
          </nav>

          <div className={styles.spacesSection}>
            <div className={styles.spacesGrid} aria-label="Realtime media spaces">
              {EXTRA_SPACES.map((space) => {
                const active = pathname === space.href || pathname.startsWith(`${space.href}/`);
                return isAnonymous ? (
                  <Link
                    key={space.href}
                    href="/complete-account"
                    className={styles.spacePill}
                    aria-disabled="true"
                    title={tr('guest.lockedPrompt')}
                    style={{ opacity: 0.5 }}
                  >
                    🔒 {space.label}
                  </Link>
                ) : (
                  <Link
                    key={space.href}
                    href={space.href}
                    className={`${styles.spacePill} ${active ? styles.spacePillActive : ''}`}
                    aria-current={active ? 'page' : undefined}
                    title={space.label}
                  >
                    {space.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <div className={styles.controls}>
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

          <div className={styles.bottomActions}>
            <button
              type="button"
              className={styles.bottomBtn}
              onClick={toggleLocale}
              aria-label={locale === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
            >
              {locale === 'en' ? 'EN / हि' : 'हि / EN'}
            </button>

            <button type="button" className={styles.bottomBtn} onClick={() => void signOut()}>
              {tr('auth.signOut')}
            </button>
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

        <GuestBanner />

        {offline && (
          <div className={styles.offlineBanner} role="status" aria-live="polite">
            {tr('feed.offline')} — changes cannot sync until your connection returns.
          </div>
        )}

        <main className={styles.main} id="main-content">
          {routeBlockedForAnon ? <LockedFeatureNotice /> : children}
        </main>
      </div>

      <nav className={styles.bottomBar} aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => {
          const locked = isAnonymous && !item.publicAnon;
          const active = item.match(pathname);
          const label = tr(item.labelKey);
          return (
            <Link
              key={item.href}
              href={locked ? '/complete-account' : item.href}
              className={`${styles.bottomLink} ${active && !locked ? styles.bottomLinkActive : ''}`}
              aria-current={active && !locked ? 'page' : undefined}
              aria-disabled={locked || undefined}
              aria-label={locked ? `${label} (${tr('guest.lockedPrompt')})` : label}
              title={locked ? tr('guest.lockedPrompt') : undefined}
              style={locked ? { opacity: 0.5 } : undefined}
            >
              <span aria-hidden="true">{locked ? '🔒' : item.icon}</span>
              <span>{label}</span>
            </Link>
          );
        })}
        {isAnonymous ? (
          <button
            type="button"
            className={styles.bottomLink}
            aria-disabled="true"
            aria-label={`${tr('nav.upload')} (${tr('guest.lockedPrompt')})`}
            title={tr('guest.lockedPrompt')}
            style={{ opacity: 0.5 }}
            onClick={() => {
              addToast('info', tr('guest.lockedPrompt'));
              router.push('/complete-account');
            }}
          >
            <span aria-hidden="true">🔒</span>
            <span>{tr('nav.upload')}</span>
          </button>
        ) : (
          <button
            type="button"
            className={`${styles.bottomLink} ${uploadOpen ? styles.bottomLinkActive : ''}`}
            aria-label={tr('nav.upload')}
            aria-expanded={uploadOpen}
            onClick={() => setUploadOpen(true)}
          >
            <span aria-hidden="true">＋</span>
            <span>{tr('nav.upload')}</span>
          </button>
        )}
      </nav>
      {!isAnonymous && <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />}
    </div>
  );
}
