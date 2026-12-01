'use client';

import { useEffect, useRef, useState } from 'react';
import { FastForward, Radio, Volume2, VolumeX } from 'lucide-react';
import { useLocale } from '../app-providers';
import { playPortalWarpSound } from './voice-ambient-audio';
import s from './voice-portal-transition.module.css';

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
  const { tr } = useLocale();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const [fading, setFading] = useState(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setFading(true);
    window.setTimeout(onComplete, 180);
  };

  useEffect(() => {
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const durationMs = reduced ? 220 : direction === 'exit' ? 580 : repeatVisit ? 650 : 1_550;
    playPortalWarpSound(direction, soundMuted);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') finish();
    };
    window.addEventListener('keydown', onKey);
    const timer = window.setTimeout(finish, durationMs);

    const canvas = canvasRef.current;
    if (!canvas || reduced) {
      return () => { window.clearTimeout(timer); window.removeEventListener('keydown', onKey); };
    }

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => { window.clearTimeout(timer); window.removeEventListener('keydown', onKey); };

    const stars = Array.from({ length: 120 }, (_, i) => ({
      angle: (i / 120) * Math.PI * 2 + Math.random() * 0.25,
      dist: 18 + Math.random() * Math.max(w, h) * 0.55,
      speed: 220 + Math.random() * 480,
      color: i % 3 === 0 ? '#fbbf24' : i % 3 === 1 ? '#2dd4bf' : '#c4b5fd',
      width: 1.2 + Math.random() * 2.2,
    }));

    const start = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const t = Math.min(1, elapsed / durationMs);
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      // Bending space concentric portal rings
      for (let r = 0; r < 6; r += 1) {
        const phase = direction === 'enter' ? (t * 2.4 + r / 6) % 1 : 1 - ((t * 2.2 + r / 6) % 1);
        const radius = 36 + Math.pow(phase, 1.5) * Math.hypot(cx, cy);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = r % 2 === 0 ? `rgba(251,191,36,${(1 - phase) * 0.42})` : `rgba(45,212,191,${(1 - phase) * 0.46})`;
        ctx.lineWidth = 1.5 + (1 - phase) * 3;
        ctx.stroke();
      }

      // Starlight radial streaks warping toward the portal
      for (const st of stars) {
        const move = (elapsed / 1000) * st.speed * (direction === 'enter' ? 1 : -1);
        const maxR = Math.hypot(cx, cy);
        const d1 = ((st.dist + move) % maxR + maxR) % maxR;
        const tailLen = Math.min(68, 12 + (d1 / maxR) * 58);
        const d0 = Math.max(8, d1 - tailLen);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(st.angle) * d0, cy + Math.sin(st.angle) * d0);
        ctx.lineTo(cx + Math.cos(st.angle) * d1, cy + Math.sin(st.angle) * d1);
        ctx.strokeStyle = st.color;
        ctx.globalAlpha = Math.min(0.85, d1 / (maxR * 0.35));
        ctx.lineWidth = st.width;
        ctx.stroke();
      }
      ctx.restore();
      if (!doneRef.current) raf = window.requestAnimationFrame(draw);
    };
    raf = window.requestAnimationFrame(draw);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      window.cancelAnimationFrame(raf);
    };
  }, [direction, repeatVisit, soundMuted]);

  return (
    <div
      className={`${s.portalOverlay} ${fading ? s.portalExiting : ''}`}
      role="status"
      aria-live="polite"
      data-testid="voice-portal-transition"
      data-portal-direction={direction}
    >
      <canvas ref={canvasRef} className={s.portalCanvas} aria-hidden="true" />
      <div className={s.portalControls}>
        <button type="button" className={s.portalBtn} onClick={onToggleSound} aria-label="Toggle portal sound">
          {soundMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          <span>{tr('voice.ambientSound')}</span>
        </button>
        <button type="button" className={s.portalBtn} onClick={finish} data-testid="voice-portal-skip">
          <FastForward size={14} />
          <span>{tr('voice.portalSkip')}</span>
        </button>
      </div>
      <div className={s.portalCore}>
        <div className={s.portalRing}>
          <Radio size={40} strokeWidth={1.8} />
        </div>
        <span className={s.portalRealmTag}>{tr('voice.realmName')}</span>
        <h1 className={s.portalTitle}>
          {direction === 'enter' ? tr('voice.portalEntering') : tr('voice.portalExiting')}
        </h1>
      </div>
    </div>
  );
}
