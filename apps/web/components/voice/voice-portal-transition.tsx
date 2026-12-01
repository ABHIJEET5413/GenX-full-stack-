'use client';

import { useEffect, useRef, useState } from 'react';
import { FastForward, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { playPortalWarpSound } from './voice-ambient-audio';

/**
 * Polished Solaris Penthouse loading & arrival transition screen.
 */
export function VoicePortalTransition({
  direction,
  repeatVisit,
  soundMuted,
  onToggleSound,
  onComplete,
}: {
  direction: 'enter' | 'exit';
  repeatVisit: boolean;
  soundMuted: boolean;
  onToggleSound: () => void;
  onComplete: () => void;
}) {
  const doneRef = useRef(false);
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(12);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setFading(true);
    window.setTimeout(onComplete, 180);
  };

  useEffect(() => {
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const durationMs = reduced ? 200 : direction === 'exit' ? 520 : repeatVisit ? 650 : 1_350;
    playPortalWarpSound(direction, soundMuted);

    const start = performance.now();
    const tick = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((performance.now() - start) / durationMs) * 100));
      setProgress(pct);
    }, 36);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') finish();
    };
    window.addEventListener('keydown', onKey);
    const timer = window.setTimeout(finish, durationMs);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [direction, repeatVisit, soundMuted]);

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="voice-portal-transition"
      data-portal-direction={direction}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'grid',
        placeItems: 'center',
        background:
          'radial-gradient(circle at 50% 34%, rgba(229, 184, 105, 0.2), transparent 48%), linear-gradient(180deg, #0b0d16 0%, #090a0f 100%)',
        color: '#f5efe6',
        opacity: fading ? 0 : 1,
        transition: 'opacity 0.2s ease',
      }}
    >
      <div style={{ position: 'absolute', top: 20, right: 24, display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label="Toggle sound"
          style={{
            height: 34,
            padding: '0 13px',
            borderRadius: 999,
            border: '1px solid rgba(229,184,105,0.28)',
            background: 'rgba(15,17,26,0.75)',
            color: '#f5efe6',
            fontSize: '0.75rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          {soundMuted ? <VolumeX size={14} /> : <Volume2 size={14} color="#e5b869" />}
          <span>{soundMuted ? 'Muted' : 'Audio On'}</span>
        </button>
        <button
          type="button"
          onClick={finish}
          data-testid="voice-portal-skip"
          style={{
            height: 34,
            padding: '0 13px',
            borderRadius: 999,
            border: '1px solid rgba(229,184,105,0.42)',
            background: 'rgba(229,184,105,0.14)',
            color: '#f7dba0',
            fontSize: '0.75rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <FastForward size={14} /> Skip
        </button>
      </div>

      <div style={{ display: 'grid', justifyItems: 'center', gap: 14, width: 'min(380px, 90vw)', textAlign: 'center' }}>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 22,
            display: 'grid',
            placeItems: 'center',
            background: 'linear-gradient(145deg, rgba(229,184,105,0.28), rgba(58,37,24,0.6))',
            border: '1px solid rgba(229,184,105,0.55)',
            boxShadow: '0 0 42px rgba(229,184,105,0.28)',
            color: '#f7dba0',
          }}
        >
          <Sparkles size={30} />
        </div>
        <span style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#e5b869' }}>
          GenX · Solaris Penthouse 3D
        </span>
        <h1 style={{ margin: 0, fontSize: '1.42rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
          {direction === 'enter' ? 'Preparing the Penthouse Lounge' : 'Returning to GenX'}
        </h1>
        <div style={{ width: '100%', height: 5, borderRadius: 999, background: 'rgba(245,239,230,0.1)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #c69142, #f7dba0)',
              transition: 'width 60ms linear',
            }}
          />
        </div>
        <span style={{ fontSize: '0.74rem', color: 'rgba(245,239,230,0.56)' }}>
          {direction === 'enter' ? `Loading 3D lighting, shaders & spatial audio · ${progress}%` : 'Closing session…'}
        </span>
      </div>
    </div>
  );
}
