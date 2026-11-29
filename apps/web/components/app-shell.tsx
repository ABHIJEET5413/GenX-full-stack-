'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Clapperboard,
  Heart,
  Home,
  Languages,
  Lock,
  LogOut,
  Palette,
  PlusSquare,
  Search,
  Send,
  Settings,
  User,
  type LucideIcon,
} from 'lucide-react';
import { Card, Spinner, type Theme, useTheme, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from './app-providers';
import { AuthGate } from './auth-gate';
import { useCallPip } from './call-pip-provider';
import { GuestBanner } from './guest-banner';
import { LockedFeatureNotice } from './locked-feature-notice';
export { LockedFeatureNotice };
import { SidebarSearch } from './sidebar-search';
import { UploadModal } from './upload-modal';
import styles from './app-shell.module.css';

const THEME_OPTIONS: readonly Theme[] = ['dark', 'neon', 'cyberpunk', 'light', 'system'];

interface NavItem {
  href: string;
  Icon: LucideIcon;
  labelKey: 'nav.home' | 'nav.explore' | 'nav.reels' | 'nav.messages' | 'nav.notifications' | 'nav.profile';
  publicAnon: boolean;
  match: (pathname: string) => boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { href: '/', Icon: Home, labelKey: 'nav.home', publicAnon: true, match: (p) => p === '/' || p.startsWith('/post/') || p.startsWith('/p/') },
  { href: '/explore', Icon: Search, labelKey: 'nav.explore', publicAnon: true, match: (p) => p.startsWith('/explore') || p.startsWith('/search') },
  { href: '/reels', Icon: Clapperboard, labelKey: 'nav.reels', publicAnon: true, match: (p) => p.startsWith('/reels') },
  { href: '/messages', Icon: Send, labelKey: 'nav.messages', publicAnon: false, match: (p) => p.startsWith('/messages') },
  { href: '/notifications', Icon: Heart, labelKey: 'nav.notifications', publicAnon: false, match: (p) => p.startsWith('/notifications') },
  { href: '/profile', Icon: User, labelKey: 'nav.profile', publicAnon: false, match: (p) => p.startsWith('/profile') || p.startsWith('/u/') },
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
  { href: '/settings', label: 'Privacy' },
];

const isAnonAllowedPath = (pathname: string): boolean =>
  pathname === '/' ||
  pathname === '/explore' ||
  pathname === '/reels' ||
  pathname === '/search' ||
  pathname.startsWith('/post/') ||
  pathname.startsWith('/p/') ||
  pathname.startsWith('/notifications') ||
  pathname === '/complete-account';

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const { theme, setTheme, toggleTheme } = useTheme();
  const { locale, toggleLocale, tr } = useLocale();
  const { addToast } = useToast();
  const { authStatus, user, signOut } = useAuth();
  const { unreadNotificationCount } = useCallPip();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [offline, setOffline] = useState(false);

  const isAuthenticated = authStatus === 'authenticated' && user !== null;
  const isAnonymous = user?.accountType === 'ANONYMOUS';
  const navHref = (item: NavItem): string =>
    item.href === '/profile' && user?.username ? `/u/${user.username}` : item.href;
  const avatarThumb = user?.avatarSmallUrl ?? user?.avatarUrl ?? null;

  useEffect(() => {
    if (!isAuthenticated || isAnonymous) setUploadOpen(false);
  }, [isAuthenticated, isAnonymous]);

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
        <Link href="/" className={styles.brand} aria-label="GenX home" title="GenX">
          <span>G</span>
          <span className={styles.brandRest}>
            enX<i>·</i>
          </span>
        </Link>

        <SidebarSearch />

        <div className={styles.sidebarScroll}>
          <nav className={styles.navList} aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const { Icon } = item;
              const locked = isAnonymous && !item.publicAnon;
              const active = item.match(pathname);
              const label = tr(item.labelKey);
              if (locked) {
                return (
                  <Link
                    key={item.href}
                    href="/complete-account"
                    className={styles.navLink}
                    aria-disabled="true"
                    aria-label={`${label} (${tr('guest.lockedPrompt')})`}
                    title={tr('guest.lockedPrompt')}
                    style={{ opacity: 0.55 }}
                  >
                    <span className={styles.navIcon} aria-hidden="true">
                      <Icon size={24} strokeWidth={1.75} />
                    </span>
                    <span className={styles.navLabel}>{label}</span>
                    <Lock size={14} strokeWidth={1.75} className={styles.navLockIcon} aria-hidden="true" />
                  </Link>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={navHref(item)}
                  className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
                  aria-current={active ? 'page' : undefined}
                  aria-label={label}
                  title={label}
                >
                  <span className={styles.navIcon} aria-hidden="true">
                    {item.href === '/profile' && avatarThumb ? (
                      <img
                        src={avatarThumb}
                        alt=""
                        width={24}
                        height={24}
                        className={styles.navAvatar}
                      />
                    ) : (
                      <Icon size={24} strokeWidth={active ? 2.1 : 1.75} />
                    )}
                    {item.href === '/notifications' && unreadNotificationCount > 0 && (
                      <span className={styles.navRailDot} aria-hidden="true" />
                    )}
                  </span>
                  <span className={styles.navLabel}>{label}</span>
                  {item.href === '/notifications' && unreadNotificationCount > 0 && (
                    <span className={styles.navBadge}>{unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}</span>
                  )}
                </Link>
              );
            })}
            {isAnonymous ? (
              <button
                type="button"
                className={styles.navLink}
                aria-disabled="true"
                aria-label={`${tr('nav.upload')} (${tr('guest.lockedPrompt')})`}
                title={tr('guest.lockedPrompt')}
                style={{ opacity: 0.55 }}
                onClick={() => {
                  addToast('info', tr('guest.lockedPrompt'));
                  router.push('/complete-account');
                }}
              >
                <span className={styles.navIcon} aria-hidden="true">
                  <PlusSquare size={24} strokeWidth={1.75} />
                </span>
                <span className={styles.navLabel}>{tr('nav.upload')}</span>
                <Lock size={14} strokeWidth={1.75} className={styles.navLockIcon} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className={`${styles.navLink} ${uploadOpen ? styles.navLinkActive : ''}`}
                aria-expanded={uploadOpen}
                aria-label={tr('nav.upload')}
                title={tr('nav.upload')}
                onClick={() => setUploadOpen(true)}
              >
                <span className={styles.navIcon} aria-hidden="true">
                  <PlusSquare size={24} strokeWidth={uploadOpen ? 2.1 : 1.75} />
                </span>
                <span className={styles.navLabel}>{tr('nav.upload')}</span>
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
              title={locale === 'en' ? 'EN / हि' : 'हि / EN'}
            >
              {locale === 'en' ? 'EN / हि' : 'हि / EN'}
            </button>

            <button
              type="button"
              className={styles.bottomBtn}
              onClick={() => void signOut()}
              aria-label={tr('auth.signOut')}
              title={tr('auth.signOut')}
            >
              {tr('auth.signOut')}
            </button>
          </div>

          <div className={styles.railControls}>
            <Link
              href={isAnonymous ? '/complete-account' : '/settings'}
              className={styles.railControlBtn}
              aria-label="Settings"
              title="Settings"
            >
              <Settings size={20} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className={styles.railControlBtn}
              onClick={toggleTheme}
              aria-label={`Switch theme (${tr(`themes.${theme}`)})`}
              title={`Theme: ${tr(`themes.${theme}`)}`}
            >
              <Palette size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.railControlBtn}
              onClick={toggleLocale}
              aria-label={locale === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
              title={locale === 'en' ? 'EN / हि' : 'हि / EN'}
            >
              <Languages size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.railControlBtn}
              onClick={() => void signOut()}
              aria-label={tr('auth.signOut')}
              title={tr('auth.signOut')}
            >
              <LogOut size={20} strokeWidth={1.75} aria-hidden="true" />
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
          const { Icon } = item;
          const locked = isAnonymous && !item.publicAnon;
          const active = item.match(pathname);
          const label = tr(item.labelKey);
          return (
            <Link
              key={item.href}
              href={locked ? '/complete-account' : navHref(item)}
              className={`${styles.bottomLink} ${active && !locked ? styles.bottomLinkActive : ''}`}
              aria-current={active && !locked ? 'page' : undefined}
              aria-disabled={locked || undefined}
              aria-label={locked ? `${label} (${tr('guest.lockedPrompt')})` : label}
              title={locked ? tr('guest.lockedPrompt') : label}
              style={locked ? { opacity: 0.5 } : undefined}
            >
              <span className={styles.bottomIconWrap} aria-hidden="true">
                {locked ? (
                  <Lock size={22} strokeWidth={1.75} />
                ) : item.href === '/profile' && avatarThumb ? (
                  <img
                    src={avatarThumb}
                    alt=""
                    width={22}
                    height={22}
                    style={{ width: 22, height: 22, borderRadius: '50%', objectFit: 'cover', verticalAlign: 'middle' }}
                  />
                ) : (
                  <Icon size={22} strokeWidth={active ? 2.1 : 1.75} />
                )}
              </span>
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
            <span className={styles.bottomIconWrap} aria-hidden="true">
              <Lock size={22} strokeWidth={1.75} />
            </span>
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
            <span className={styles.bottomIconWrap} aria-hidden="true">
              <PlusSquare size={22} strokeWidth={uploadOpen ? 2.1 : 1.75} />
            </span>
            <span>{tr('nav.upload')}</span>
          </button>
        )}
      </nav>
      {!isAnonymous && <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />}
    </div>
  );
}
