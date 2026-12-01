'use client';

import { useEffect, useRef, useState } from 'react';
import { findWatchSlashCommand, type WatchEffectKind } from '../../lib/watch-commands';
import type { WatchEffectEventDto } from '../../lib/watch-api';
import { playWatchEffectSound } from './watch-effect-sounds';

export type WatchEffectsMode = 'full' | 'subtle' | 'off';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  alpha: number;
  life: number;
  maxLife: number;
  glyph: string;
  color: string;
  wobbleAmp: number;
  wobbleFreq: number;
  seed: number;
  kind: 'glyph' | 'confetti' | 'star' | 'glow';
};

type BannerNotice = {
  id: string;
  icon: string;
  sender: string;
  text: string;
  accent: string;
  secret: boolean;
  isNote: boolean;
};

const CONFETTI_COLORS = ['#ff2e93', '#8b5cf6', '#38bdf8', '#34d399', '#facc15', '#fb7185'];

function spawnBurst(command: WatchEffectKind, w: number, h: number, subtle: boolean): Particle[] {
  const count = subtle ? 14 : 34;
  const out: Particle[] = [];
  const rand = (min: number, max: number) => min + Math.random() * (max - min);

  const pushGlyph = (glyph: string, opts: { x: number; y: number; vx: number; vy: number; size: number; maxLife: number; color?: string }) => {
    out.push({
      x: opts.x, y: opts.y, vx: opts.vx, vy: opts.vy, size: opts.size,
      rot: rand(-0.35, 0.35), vrot: rand(-1.2, 1.2), alpha: 1, life: 0, maxLife: opts.maxLife,
      glyph, color: opts.color ?? '#ff4d94', wobbleAmp: rand(16, 42), wobbleFreq: rand(2.2, 4.5), seed: rand(0, 6.28),
      kind: 'glyph',
    });
  };

  if (command === 'kiss') {
    for (let i = 0; i < count; i += 1) {
      const edge = i % 2 === 0 ? rand(w * 0.04, w * 0.34) : rand(w * 0.66, w * 0.96);
      pushGlyph(i % 4 === 0 ? '✨' : '💋', { x: edge, y: rand(h * 0.42, h * 0.94), vx: rand(-20, 20), vy: -rand(95, 175), size: rand(24, 38), maxLife: rand(2.2, 2.9) });
    }
  } else if (command === 'hearts') {
    const glyphs = ['💖', '💗', '💕', '❤️'];
    for (let i = 0; i < count; i += 1) {
      pushGlyph(glyphs[i % glyphs.length]!, { x: rand(w * 0.06, w * 0.94), y: rand(h * 0.45, h * 0.96), vx: rand(-22, 22), vy: -rand(105, 185), size: rand(22, 36), maxLife: rand(2.1, 2.9) });
    }
  } else if (command === 'hug') {
    for (let i = 0; i < Math.round(count * 0.85); i += 1) {
      pushGlyph(i % 3 === 0 ? '🫂' : '✨', { x: i % 2 === 0 ? rand(18, w * 0.28) : rand(w * 0.72, w - 18), y: rand(h * 0.25, h * 0.85), vx: rand(-12, 12), vy: -rand(45, 95), size: rand(22, 34), maxLife: rand(2.0, 2.6) });
    }
  } else if (command === 'petals') {
    const glyphs = ['🌸', '🌹', '🌺'];
    for (let i = 0; i < count; i += 1) {
      pushGlyph(glyphs[i % glyphs.length]!, { x: rand(0, w), y: rand(-10, h * 0.35), vx: rand(-45, 55), vy: rand(85, 155), size: rand(20, 30), maxLife: rand(2.4, 3.0) });
    }
  } else if (command === 'confetti') {
    for (let i = 0; i < (subtle ? 20 : 44); i += 1) {
      const fromLeft = i % 2 === 0;
      out.push({
        x: fromLeft ? rand(12, 50) : w - rand(12, 50),
        y: h - rand(20, 70),
        vx: (fromLeft ? 1 : -1) * rand(130, 320),
        vy: -rand(260, 480),
        size: rand(7, 13),
        rot: rand(0, 6.28), vrot: rand(-7, 7),
        alpha: 1, life: 0, maxLife: rand(2.0, 2.7),
        glyph: '', color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]!,
        wobbleAmp: 0, wobbleFreq: 0, seed: 0, kind: 'confetti',
      });
    }
  } else if (command === 'stars' || command === 'moonlight') {
    const isMoon = command === 'moonlight';
    for (let i = 0; i < count; i += 1) {
      out.push({
        x: isMoon ? rand(20, w - 20) : rand(-40, w * 0.6),
        y: isMoon ? rand(30, h - 30) : rand(20, h * 0.55),
        vx: isMoon ? rand(-24, 24) : rand(210, 380),
        vy: isMoon ? rand(-30, -10) : rand(45, 115),
        size: isMoon ? rand(3, 7) : rand(14, 22),
        rot: 0, vrot: 0, alpha: 1, life: 0, maxLife: rand(1.9, 2.8),
        glyph: isMoon ? '🌙' : '✨',
        color: isMoon ? '#bfdbfe' : '#bae6fd',
        wobbleAmp: isMoon ? 24 : 0, wobbleFreq: 2.5, seed: rand(0, 6.28),
        kind: isMoon && i % 5 !== 0 ? 'glow' : 'star',
      });
    }
  } else if (command === 'popcorn') {
    for (let i = 0; i < Math.round(count * 0.85); i += 1) {
      pushGlyph('🍿', { x: rand(w * 0.08, w * 0.92), y: h + 10, vx: rand(-65, 65), vy: -rand(230, 380), size: rand(20, 30), maxLife: rand(1.8, 2.4) });
    }
  } else if (command === 'butterfly') {
    for (let i = 0; i < Math.round(count * 0.7); i += 1) {
      const fromLeft = i % 2 === 0;
      pushGlyph('🦋', { x: fromLeft ? -20 : w + 20, y: rand(h * 0.14, h * 0.78), vx: (fromLeft ? 1 : -1) * rand(90, 170), vy: rand(-30, 20), size: rand(22, 32), maxLife: rand(2.5, 3.0) });
    }
  } else if (command === 'fireworks') {
    const centers = [{ cx: w * 0.18, cy: h * 0.24 }, { cx: w * 0.82, cy: h * 0.24 }];
    for (const c of centers) {
      for (let i = 0; i < (subtle ? 10 : 20); i += 1) {
        const ang = (Math.PI * 2 * i) / (subtle ? 10 : 20);
        const spd = rand(85, 190);
        out.push({
          x: c.cx, y: c.cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          size: rand(3.5, 6.5), rot: 0, vrot: 0, alpha: 1, life: 0, maxLife: rand(1.6, 2.4),
          glyph: '', color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]!,
          wobbleAmp: 0, wobbleFreq: 0, seed: 0, kind: 'glow',
        });
      }
    }
  } else if (command === 'note') {
    for (let i = 0; i < (subtle ? 8 : 16); i += 1) {
      pushGlyph(i % 2 === 0 ? '💌' : '💖', { x: rand(w * 0.22, w * 0.78), y: h * 0.26 + rand(-18, 28), vx: rand(-25, 25), vy: -rand(45, 90), size: rand(16, 24), maxLife: rand(1.8, 2.5) });
    }
  } else if (command === 'heartbeat') {
    for (let i = 0; i < (subtle ? 8 : 14); i += 1) {
      const side = i % 2 === 0 ? rand(24, w * 0.18) : rand(w * 0.82, w - 24);
      pushGlyph('💓', { x: side, y: rand(h * 0.2, h * 0.8), vx: rand(-8, 8), vy: -rand(30, 60), size: rand(20, 28), maxLife: rand(1.8, 2.3) });
    }
  }
  return out;
}

export function WatchEffectsCanvas({
  activeEffect,
  mode,
  soundsEnabled,
}: {
  activeEffect: WatchEffectEventDto | null;
  mode: WatchEffectsMode;
  soundsEnabled: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const [banner, setBanner] = useState<BannerNotice | null>(null);
  const [vignetteAccent, setVignetteAccent] = useState<string | null>(null);

  useEffect(() => {
    if (!activeEffect) return;
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (mode === 'off') return;
    const spec = findWatchSlashCommand(activeEffect.command);
    if (!spec) return;

    if (soundsEnabled) playWatchEffectSound(spec.soundPreset);

    const isNote = activeEffect.command === 'note';
    setBanner({
      id: activeEffect.id,
      icon: spec.icon,
      sender: activeEffect.senderDisplayName,
      text: isNote && activeEffect.arg ? activeEffect.arg : activeEffect.arg ? `${spec.label} · ${activeEffect.arg}` : spec.label,
      accent: spec.accent,
      secret: spec.secret,
      isNote,
    });
    if (activeEffect.command === 'hug' || activeEffect.command === 'heartbeat' || activeEffect.command === 'moonlight') {
      setVignetteAccent(spec.accent);
    }

    const hideTimer = window.setTimeout(() => {
      setBanner((cur) => (cur?.id === activeEffect.id ? null : cur));
      setVignetteAccent(null);
    }, Math.min(3_200, spec.durationMs));

    const canvas = canvasRef.current;
    if (!canvas) return () => window.clearTimeout(hideTimer);

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width || window.innerWidth);
    const h = Math.max(200, rect.height || window.innerHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const burst = spawnBurst(activeEffect.command, w, h, mode === 'subtle' || reduced);
    particlesRef.current = [...particlesRef.current.slice(-24), ...burst];

    if (rafRef.current !== null) return () => window.clearTimeout(hideTimer);

    let lastT = performance.now();
    let frameCount = 0;
    const fpsStart = lastT;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      frameCount += 1;

      const ctx = canvas.getContext('2d');
      if (!ctx) { rafRef.current = null; return; }
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        const progress = p.life / p.maxLife;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'confetti' || p.glyph === '🍿') p.vy += 420 * dt;
        if (p.kind === 'glow' && p.wobbleAmp === 0) { p.vx *= 0.97; p.vy = p.vy * 0.97 + 45 * dt; }
        p.rot += p.vrot * dt;

        const fadeIn = Math.min(1, progress * 5);
        const fadeOut = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;
        const alpha = Math.min(0.86, fadeIn * fadeOut * 0.88);
        const drawX = p.x + (p.wobbleAmp ? Math.sin(p.life * p.wobbleFreq + p.seed) * p.wobbleAmp : 0);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(drawX, p.y);
        ctx.rotate(p.rot);
        if (p.kind === 'confetti') {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else if (p.kind === 'glow') {
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.font = `${Math.round(p.size)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.glyph, 0, 0);
        }
        ctx.restore();
        alive.push(p);
      }
      ctx.restore();
      particlesRef.current = alive;

      if (alive.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        const elapsedSec = Math.max(0.05, (now - fpsStart) / 1000);
        document.documentElement.dataset.watchEffectsFps = String(Math.min(60, Math.round(frameCount / elapsedSec)));
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);

    return () => window.clearTimeout(hideTimer);
  }, [activeEffect, mode, soundsEnabled]);

  useEffect(() => () => {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
  }, []);

  if (mode === 'off') return null;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 34, overflow: 'hidden' }} data-testid="watch-effects-layer" data-effects-mode={mode}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />

      {vignetteAccent && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: `inset 0 0 90px ${vignetteAccent}55`,
            transition: 'opacity 0.4s ease',
          }}
        />
      )}

      {banner && (
        <div
          data-testid="watch-effect-banner"
          style={{
            position: 'absolute',
            top: 66,
            left: '50%',
            transform: 'translateX(-50%)',
            maxWidth: 'min(420px, 88%)',
            padding: banner.isNote ? '10px 18px' : '7px 14px',
            borderRadius: 999,
            background: 'rgba(10, 11, 22, 0.84)',
            backdropFilter: 'blur(12px)',
            border: `1px solid ${banner.accent}88`,
            boxShadow: `0 12px 32px ${banner.accent}33`,
            color: '#fff',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: banner.isNote ? '0.9rem' : '0.8rem',
            fontWeight: 700,
          }}
        >
          <span style={{ fontSize: '1.1rem' }}>{banner.icon}</span>
          <span>
            <strong style={{ color: '#f9a8d4' }}>{banner.sender}:</strong> {banner.text}
          </span>
          {banner.secret && (
            <span style={{ fontSize: '0.66rem', padding: '2px 7px', borderRadius: 999, background: 'rgba(192,132,252,0.25)', color: '#e9d5ff' }}>
              Secret!
            </span>
          )}
        </div>
      )}
    </div>
  );
}
