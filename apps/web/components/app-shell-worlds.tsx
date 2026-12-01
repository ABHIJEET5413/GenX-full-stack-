'use client';

import Link from 'next/link';
import { Gamepad2, Lock, Radio, Tv } from 'lucide-react';
import { triggerPlayPrewarm } from '../lib/play-api';
import { isVoiceRoomsFeatureEnabled } from '../lib/voice-catalog';
import { useLocale } from './app-providers';
import styles from './app-shell.module.css';

export function SidebarWorldLinks({ pathname, isAnonymous }: { pathname: string; isAnonymous: boolean }) {
  const { tr } = useLocale();
  const voiceEnabled = isVoiceRoomsFeatureEnabled();
  const playActive = !isAnonymous && pathname.startsWith('/play');
  const watchActive = !isAnonymous && pathname.startsWith('/watch');
  const voiceActive = !isAnonymous && pathname.startsWith('/voice');

  const prewarmProps = isAnonymous
    ? {}
    : { onMouseEnter: triggerPlayPrewarm, onFocus: triggerPlayPrewarm, onTouchStart: triggerPlayPrewarm };

  return (
    <>
      <div className={styles.playDivider} role="separator" />
      <Link
        href={isAnonymous ? '/complete-account' : '/play'}
        className={`${styles.navLink} ${styles.playNavLink} ${playActive ? styles.navLinkActive : ''}`}
        aria-current={playActive ? 'page' : undefined}
        aria-disabled={isAnonymous || undefined}
        aria-label={isAnonymous ? `${tr('nav.play')} (${tr('guest.lockedPrompt')})` : tr('nav.play')}
        title={isAnonymous ? tr('guest.lockedPrompt') : tr('nav.play')}
        style={isAnonymous ? { opacity: 0.55 } : undefined}
        {...prewarmProps}
        data-testid="sidebar-play-link"
      >
        <span className={styles.navIcon} aria-hidden="true">
          <Gamepad2 size={20} strokeWidth={playActive ? 2.2 : 1.85} />
        </span>
        <span className={styles.navLabel}>{tr('nav.play')}</span>
        {isAnonymous ? (
          <Lock size={14} strokeWidth={1.75} className={styles.navLockIcon} aria-hidden="true" />
        ) : (
          <span className={styles.playWorldTag} aria-hidden="true">WORLD</span>
        )}
      </Link>

      <Link
        href={isAnonymous ? '/complete-account' : '/watch'}
        className={`${styles.navLink} ${styles.watchNavLink} ${watchActive ? styles.navLinkActive : ''}`}
        aria-current={watchActive ? 'page' : undefined}
        aria-disabled={isAnonymous || undefined}
        aria-label={isAnonymous ? `${tr('nav.watchTogether')} (${tr('guest.lockedPrompt')})` : tr('nav.watchTogether')}
        title={isAnonymous ? tr('guest.lockedPrompt') : tr('nav.watchTogether')}
        style={isAnonymous ? { opacity: 0.55 } : undefined}
        {...prewarmProps}
        data-testid="sidebar-watch-together-link"
      >
        <span className={styles.navIcon} aria-hidden="true">
          <Tv size={20} strokeWidth={watchActive ? 2.2 : 1.85} />
        </span>
        <span className={styles.navLabel}>{tr('nav.watchTogether')}</span>
        {isAnonymous ? (
          <Lock size={14} strokeWidth={1.75} className={styles.navLockIcon} aria-hidden="true" />
        ) : (
          <span className={styles.watchWorldTag} aria-hidden="true">{tr('watch.tag')}</span>
        )}
      </Link>

      {voiceEnabled && (
        <Link
          href={isAnonymous ? '/complete-account' : '/voice'}
          className={`${styles.navLink} ${styles.voiceNavLink} ${voiceActive ? styles.navLinkActive : ''}`}
          aria-current={voiceActive ? 'page' : undefined}
          aria-disabled={isAnonymous || undefined}
          aria-label={isAnonymous ? `${tr('nav.voiceRooms')} (${tr('guest.lockedPrompt')})` : tr('nav.voiceRooms')}
          title={isAnonymous ? tr('guest.lockedPrompt') : tr('nav.voiceRooms')}
          style={isAnonymous ? { opacity: 0.55 } : undefined}
          {...prewarmProps}
          data-testid="sidebar-voice-rooms-link"
        >
          <span className={styles.navIcon} aria-hidden="true">
            <Radio size={20} strokeWidth={voiceActive ? 2.2 : 1.85} />
          </span>
          <span className={styles.navLabel}>{tr('nav.voiceRooms')}</span>
          {isAnonymous ? (
            <Lock size={14} strokeWidth={1.75} className={styles.navLockIcon} aria-hidden="true" />
          ) : (
            <span className={styles.voiceWorldTag} aria-hidden="true">{tr('voice.tag')}</span>
          )}
        </Link>
      )}
    </>
  );
}

export function MobileWorldQuickLinks({ isAnonymous }: { isAnonymous: boolean }) {
  const { tr } = useLocale();
  const voiceEnabled = isVoiceRoomsFeatureEnabled();
  if (isAnonymous) return null;
  const fullWatch = tr('nav.watchTogether');
  const shortWatch = fullWatch.split(' ')[0] || fullWatch;
  const fullVoice = tr('nav.voiceRooms');
  const shortVoice = fullVoice.split(' ')[0] || fullVoice;
  return (
    <>
      <Link href="/play" className={`${styles.mobileWorldBtn} ${styles.mobilePlayBtn}`} aria-label={tr('nav.play')} title={tr('nav.play')} onTouchStart={triggerPlayPrewarm} data-testid="mobile-play-link">
        <Gamepad2 size={14} aria-hidden="true" />
        <span>{tr('nav.play')}</span>
      </Link>
      <Link href="/watch" className={`${styles.mobileWorldBtn} ${styles.mobileWatchBtn}`} aria-label={fullWatch} title={fullWatch} onTouchStart={triggerPlayPrewarm} data-testid="mobile-watch-link">
        <Tv size={14} aria-hidden="true" />
        <span className={styles.mobileWatchFull}>{fullWatch}</span>
        <span className={styles.mobileWatchShort}>{shortWatch}</span>
      </Link>
      {voiceEnabled && (
        <Link href="/voice" className={`${styles.mobileWorldBtn} ${styles.mobileVoiceBtn}`} aria-label={fullVoice} title={fullVoice} onTouchStart={triggerPlayPrewarm} data-testid="mobile-voice-link">
          <Radio size={14} aria-hidden="true" />
          <span className={styles.mobileWatchFull}>{fullVoice}</span>
          <span className={styles.mobileWatchShort}>{shortVoice}</span>
        </Link>
      )}
    </>
  );
}
