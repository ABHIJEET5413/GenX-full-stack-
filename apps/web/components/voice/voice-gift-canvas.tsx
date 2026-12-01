'use client';

import { useEffect, useRef } from 'react';
import type { VoiceGiftReceiptDto } from '../../lib/voice-api';
import s from './voice-room-stage.module.css';

export type LevelUpBanner = {
  id: string;
  displayName: string;
  newLevel: number;
  levelName: string;
  levelEmoji: string;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  emoji?: string;
};

export function VoiceGiftCanvas({
  activeGift,
  levelUp,
}: {
  activeGift: VoiceGiftReceiptDto | null;
  levelUp: LevelUpBanner | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const reducedRef = useRef(false);

  useEffect(() => {
    reducedRef.current = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  }, []);

  // Spawn particles whenever a new gift receipt arrives
  useEffect(() => {
    if (!activeGift || reducedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const isSpectacle = activeGift.animKind === 'ROOM_SPECTACLE' || activeGift.animKind === 'ROOM_CANVAS';
    const count = activeGift.animKind === 'ROOM_SPECTACLE' ? 84 : activeGift.animKind === 'ROOM_CANVAS' ? 56 : 28;
    const palette = [activeGift.accent || '#fbbf24', '#2dd4bf', '#fde68a', '#f472b6', '#ffffff'];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const speed = isSpectacle ? 2.4 + Math.random() * 5.2 : 1.4 + Math.random() * 3.1;
      particlesRef.current.push({
        x: w * (isSpectacle ? 0.5 : 0.3 + Math.random() * 0.4),
        y: h * (isSpectacle ? 0.44 : 0.52),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isSpectacle ? 1.8 : 2.3),
        size: i % 5 === 0 ? 22 : 3 + Math.random() * 5,
        color: palette[i % palette.length]!,
        alpha: 1,
        life: 0,
        maxLife: isSpectacle ? 115 + Math.random() * 45 : 75 + Math.random() * 30,
        ...(i % 5 === 0 ? { emoji: activeGift.giftEmoji } : {}),
      });
    }
  }, [activeGift]);

  // Spawn celebratory confetti on level-up
  useEffect(() => {
    if (!levelUp || reducedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const colors = ['#fbbf24', '#2dd4bf', '#f472b6', '#a78bfa', '#fef08a'];
    for (let i = 0; i < 64; i++) {
      particlesRef.current.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: h * 0.25,
        vx: (Math.random() - 0.5) * 6,
        vy: -3 - Math.random() * 4,
        size: i % 8 === 0 ? 20 : 4 + Math.random() * 4,
        color: colors[i % colors.length]!,
        alpha: 1,
        life: 0,
        maxLife: 110 + Math.random() * 40,
        ...(i % 8 === 0 ? { emoji: levelUp.levelEmoji } : {}),
      });
    }
  }, [levelUp]);

  // Single lightweight RAF loop that only renders when particles exist and measures live FPS
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let frames = 0;
    let sampleStart = performance.now();

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = (now: number) => {
      frames += 1;
      if (now - sampleStart >= 750) {
        const fps = Math.round((frames * 1000) / (now - sampleStart));
        document.documentElement.dataset.voiceGiftCanvasFps = String(Math.min(120, Math.max(1, fps)));
        frames = 0;
        sampleStart = now;
      }

      const list = particlesRef.current;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (list.length > 0) {
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i]!;
          p.life += 1;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.065;
          p.vx *= 0.992;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
          if (p.life >= p.maxLife) {
            list.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          if (p.emoji) {
            ctx.font = `${p.size}px system-ui, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.emoji, p.x, p.y);
          } else {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha * 0.25;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = p.alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const isLuxury = activeGift && (activeGift.animKind === 'ROOM_CANVAS' || activeGift.animKind === 'ROOM_SPECTACLE');
  const recipientText = activeGift
    ? activeGift.targetMode === 'ALL_SEATED'
      ? `All on Seats (${activeGift.recipients.length})`
      : activeGift.recipients[0]?.displayName ?? 'Stage'
    : '';

  return (
    <div className={s.fxLayer} aria-live="polite">
      <canvas ref={canvasRef} className={s.fxCanvas} data-testid="voice-gift-canvas" />

      {activeGift && (
        <div
          className={`${s.giftBanner} ${isLuxury ? s.giftBannerLuxury : ''}`}
          style={{ borderColor: `${activeGift.accent}88` }}
          data-testid="voice-gift-banner"
        >
          <span className={s.giftBannerEmoji}>{activeGift.giftEmoji}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 900, fontSize: '0.88rem', color: '#f8fafc' }}>
              {activeGift.sender.displayName} sent {activeGift.giftName}
              {activeGift.quantity > 1 ? ` ×${activeGift.quantity}` : ''}
            </div>
            <div style={{ fontSize: '0.74rem', color: '#cbd5e1' }}>
              to <strong style={{ color: '#fef08a' }}>{recipientText}</strong> · +
              {activeGift.recipients.reduce((acc, r) => acc + r.popularityGained, 0).toLocaleString()} Popularity
            </div>
          </div>
          {activeGift.comboCount >= 2 && (
            <span className={s.comboPill} data-testid="voice-gift-combo">
              COMBO ×{activeGift.comboCount}
            </span>
          )}
        </div>
      )}

      {levelUp && (
        <div className={s.levelUpBanner} data-testid="voice-levelup-banner">
          <span style={{ fontSize: '1.7rem' }}>{levelUp.levelEmoji}</span>
          <div>
            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#fef08a', fontWeight: 800 }}>
              Popularity Level Up!
            </div>
            <div style={{ fontWeight: 900, fontSize: '0.96rem', color: '#ffffff' }}>
              {levelUp.displayName} reached Lv.{levelUp.newLevel} {levelUp.levelName}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
