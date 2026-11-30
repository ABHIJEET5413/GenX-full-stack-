'use client';

import { useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import s from './play-portal.module.css';

export function PlayPortalOverlay({
  open,
  onDone,
}: {
  open: boolean;
  onDone: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(onDone, reduced ? 240 : 1050);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onDone]);

  if (!open) return null;

  return (
    <div
      className={s.overlay}
      role="dialog"
      aria-label="Entering GenX Play World"
      onClick={onDone}
    >
      <div className={s.tunnel} aria-hidden="true">
        <span className={`${s.ring} ${s.r1}`} />
        <span className={`${s.ring} ${s.r2}`} />
        <span className={`${s.ring} ${s.r3}`} />
        <span className={`${s.ring} ${s.r4}`} />
        <span className={`${s.ring} ${s.r5}`} />
        <div className={s.coreGlow} />
      </div>
      <div className={s.caption}>
        <span className={s.badge}>
          <Sparkles size={13} aria-hidden="true" />
          ENTERING GENX PLAY WORLD
        </span>
        <p className={s.title}>Diving through the portal…</p>
        <span className={s.skipHint}>Click anywhere or press Esc to skip</span>
      </div>
    </div>
  );
}
