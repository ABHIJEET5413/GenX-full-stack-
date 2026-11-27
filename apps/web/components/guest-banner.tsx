'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@genx/ui-kit';
import { useAuth, useLocale } from './app-providers';
import styles from './auth-gate.module.css';

const formatRemaining = (expiresAtIso: string | null): string => {
  if (!expiresAtIso) return '24:00:00';
  const diffMs = Math.max(0, Date.parse(expiresAtIso) - Date.now());
  const totalSec = Math.floor(diffMs / 1000);
  const hours = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSec % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
};

export function GuestBanner() {
  const { user, refreshAuth } = useAuth();
  const { tr } = useLocale();
  const [remaining, setRemaining] = useState(() => formatRemaining(user?.expiresAt ?? null));

  useEffect(() => {
    if (!user || user.accountType !== 'ANONYMOUS' || !user.expiresAt) return;
    const expiresMs = Date.parse(user.expiresAt);
    const tick = () => {
      setRemaining(formatRemaining(user.expiresAt));
      if (!Number.isNaN(expiresMs) && Date.now() >= expiresMs) {
        void refreshAuth();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [user, refreshAuth]);

  if (!user || user.accountType !== 'ANONYMOUS') return null;

  return (
    <div className={styles.guestBanner} role="region" aria-label="Guest mode banner">
      <div className={styles.guestBannerInfo}>
        <span>{tr('guest.banner')}</span>
        <span className={styles.countdown} aria-live="off">
          {tr('guest.countdownLabel', { time: remaining })}
        </span>
      </div>
      <Link href="/complete-account" style={{ textDecoration: 'none' }}>
        <Button size="sm">{tr('guest.completeButton')}</Button>
      </Link>
    </div>
  );
}
