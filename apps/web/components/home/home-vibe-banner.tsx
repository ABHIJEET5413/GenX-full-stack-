'use client';

import Link from 'next/link';
import { Clapperboard, Compass, Plus, Sparkles } from 'lucide-react';
import { useAuth } from '../app-providers';
import s from './home-vibe-banner.module.css';

export function HomeVibeBanner({ isAnonymous }: { isAnonymous: boolean }) {
  const { user } = useAuth();
  const handle = user?.username ? `@${user.username}` : 'creator';

  const openPostStudio = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('genx:open-upload', { detail: { mode: 'POST' } }));
    }
  };

  return (
    <section className={s.banner} aria-label="GenX vibe studio">
      <div className={s.topRow}>
        <span className={s.livePill}>
          <span className={s.liveDot} aria-hidden="true" />
          LIVE PULSE
        </span>
        <span className={s.sparkTag}>
          <Sparkles size={12} aria-hidden="true" />
          GEN-Z FEED
        </span>
      </div>

      <div className={s.headlineRow}>
        <div>
          <p className={s.headline}>
            Drop your <span className={s.gradWord}>vibe</span>, {handle}
          </p>
          <p className={s.sub}>Fresh drops, late-night reels &amp; instant streaks — all in one scroll.</p>
        </div>

        <div className={s.quickActions}>
          {!isAnonymous && (
            <button
              type="button"
              className={s.dropBtn}
              onClick={openPostStudio}
            >
              <Plus size={15} strokeWidth={2.5} aria-hidden="true" />
              <span>Drop</span>
            </button>
          )}
          <Link href="/reels" className={s.ghostPill}>
            <Clapperboard size={14} aria-hidden="true" />
            <span>Reels</span>
          </Link>
          <Link href="/explore" className={s.ghostPill}>
            <Compass size={14} aria-hidden="true" />
            <span>Explore</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
