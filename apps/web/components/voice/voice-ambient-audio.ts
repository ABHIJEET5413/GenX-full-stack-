'use client';

/**
 * Pure Web Audio API harmonic synthesizer for the Aether Voice Realm.
 * Zero external audio assets — crisp portal warps, optional ambient pad, and gift/level chimes.
 */
let sharedCtx: AudioContext | null = null;
let padNodes: { gain: GainNode; oscs: OscillatorNode[] } | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) sharedCtx = new Ctor();
  if (sharedCtx.state === 'suspended') void sharedCtx.resume().catch(() => undefined);
  return sharedCtx;
}

export function playPortalWarpSound(direction: 'enter' | 'exit', muted: boolean): void {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const freqs = direction === 'enter' ? [220, 330, 440, 659.25] : [523.25, 392, 293.66];
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.075, now + 0.25);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
  master.connect(ctx.destination);

  for (const [idx, base] of freqs.entries()) {
    const osc = ctx.createOscillator();
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(direction === 'enter' ? base * 0.72 : base * 1.15, now);
    osc.frequency.exponentialRampToValueAtTime(direction === 'enter' ? base : base * 0.7, now + 0.9);
    osc.connect(master);
    osc.start(now + idx * 0.04);
    osc.stop(now + 1.15);
  }
}

export function setRealmAmbientSound(enabled: boolean): void {
  if (!enabled) {
    if (padNodes && sharedCtx) {
      const now = sharedCtx.currentTime;
      try {
        padNodes.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        const old = padNodes;
        window.setTimeout(() => {
          for (const o of old.oscs) { try { o.stop(); } catch { /* ignore */ } }
        }, 400);
      } catch { /* ignore */ }
      padNodes = null;
    }
    return;
  }
  if (padNodes) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 540;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.025, now + 1.4);
  filter.connect(gain);
  gain.connect(ctx.destination);

  // Warm celestial Dmaj9 chord drone
  const oscs = [146.83, 220, 277.18, 329.63].map((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.value = freq;
    osc.connect(filter);
    osc.start(now);
    return osc;
  });
  padNodes = { gain, oscs };
}

export function playVoiceChime(kind: 'gift' | 'luxury' | 'levelup' | 'coin' | 'bond', muted: boolean): void {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes =
    kind === 'levelup' ? [523.25, 659.25, 783.99, 1046.5]
      : kind === 'luxury' ? [440, 554.37, 659.25, 880]
        : kind === 'bond' ? [392, 493.88, 587.33, 783.99]
          : kind === 'coin' ? [880, 1174.66]
            : [587.33, 783.99];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const t0 = now + idx * 0.065;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.36);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.4);
  });
}
