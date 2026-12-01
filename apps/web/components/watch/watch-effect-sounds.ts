'use client';

type SoundPreset = 'chime' | 'warm' | 'sparkle' | 'pop' | 'pulse';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => undefined);
  return audioCtx;
}

/** Plays a subtle, synthesized Web Audio cue (zero audio file bloat, 100% muteable). */
export function playWatchEffectSound(preset: SoundPreset): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.06, now);
  master.connect(ctx.destination);

  const playTone = (freq: number, startOffset: number, dur: number, type: OscillatorType = 'sine', peak = 0.9) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    g.gain.setValueAtTime(0.0001, now + startOffset);
    g.gain.exponentialRampToValueAtTime(peak, now + startOffset + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + dur + 0.02);
  };

  if (preset === 'chime') {
    playTone(587.33, 0, 0.34, 'sine', 0.8);
    playTone(880, 0.09, 0.42, 'sine', 0.65);
  } else if (preset === 'warm') {
    playTone(392, 0, 0.45, 'triangle', 0.7);
    playTone(493.88, 0.08, 0.45, 'sine', 0.6);
    playTone(587.33, 0.16, 0.5, 'sine', 0.55);
  } else if (preset === 'sparkle') {
    [784, 988, 1175, 1568].forEach((f, idx) => playTone(f, idx * 0.055, 0.28, 'sine', 0.45));
  } else if (preset === 'pop') {
    playTone(320, 0, 0.12, 'triangle', 0.85);
    playTone(640, 0.07, 0.2, 'sine', 0.6);
  } else if (preset === 'pulse') {
    playTone(130, 0, 0.14, 'sine', 0.95);
    playTone(115, 0.18, 0.18, 'sine', 0.75);
  }
}
