import type { DropQuality } from './tower-types';

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/**
 * Procedural Web Audio Foley + Mobile Haptics engine tailored for Apex Tower 3D:
 * crane hook release, concrete landing thud, ascending perfect chimes, structural wobble creaks,
 * cascading collapse rumbles, and game-over cadence.
 */
export class TowerAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = false;
  private volume = 0.72;
  private hapticsEnabled = true;

  configure(opts: { muted: boolean; volume: number; hapticsEnabled?: boolean }): void {
    this.muted = opts.muted;
    this.volume = Math.max(0, Math.min(1, opts.volume));
    if (opts.hapticsEnabled !== undefined) this.hapticsEnabled = opts.hapticsEnabled;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || this.volume <= 0.01 || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    if (!this.noiseBuf) {
      const len = Math.floor(this.ctx.sampleRate * 0.6);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) ch[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }
    return this.ctx;
  }

  private vibrate(pattern: number | number[]): void {
    if (this.muted || !this.hapticsEnabled || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore blocked haptics on unsupported platforms
      }
    }
  }

  playRelease(): void {
    this.vibrate(12);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Metallic crane hook release click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.085);
    gain.gain.setValueAtTime(0.18 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playLand(quality: DropQuality, streak: number): void {
    if (quality === 'PERFECT') this.vibrate([16, 22, 26]);
    else if (quality === 'RISKY') this.vibrate([26, 18, 30]);
    else this.vibrate(18);

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Heavy architectural block concrete thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(quality === 'RISKY' ? 98 : 122, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    thudGain.gain.setValueAtTime(0.32 * this.volume, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thud.connect(thudGain).connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.17);

    // Masonry dust puff burst
    if (this.noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(quality === 'RISKY' ? 420 : 680, now);
      filter.Q.setValueAtTime(1.2, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.14 * this.volume, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      src.connect(filter).connect(nGain).connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.13);
    }

    // Harmonic feedback chime for precision or saved balance
    if (quality === 'PERFECT' || quality === 'SAVED') {
      const baseHz = quality === 'SAVED' ? 659.25 : PENTATONIC[Math.min(PENTATONIC.length - 1, Math.max(0, streak - 1))]!;
      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(baseHz, now + 0.02);
      chimeGain.gain.setValueAtTime(0.22 * this.volume, now + 0.02);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      chime.connect(chimeGain).connect(ctx.destination);
      chime.start(now + 0.02);
      chime.stop(now + 0.36);

      const fifth = ctx.createOscillator();
      const fifthGain = ctx.createGain();
      fifth.type = 'triangle';
      fifth.frequency.setValueAtTime(baseHz * 1.5, now + 0.05);
      fifthGain.gain.setValueAtTime(0.11 * this.volume, now + 0.05);
      fifthGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      fifth.connect(fifthGain).connect(ctx.destination);
      fifth.start(now + 0.05);
      fifth.stop(now + 0.4);
    } else if (quality === 'RISKY') {
      this.playCreak(0.7);
    }
  }

  playCreak(intensity: number): void {
    this.vibrate(14);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145 + intensity * 45, now);
    osc.frequency.linearRampToValueAtTime(112, now + 0.24);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.Q.setValueAtTime(5.5, now);
    gain.gain.setValueAtTime(0.09 * intensity * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playCollapseStart(): void {
    this.vibrate([55, 30, 85, 35, 110]);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.55);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(260, now);
    subGain.gain.setValueAtTime(0.28 * this.volume, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    sub.connect(lp).connect(subGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.62);
  }

  playDebrisImpact(strength: number): void {
    const s = Math.max(0.2, Math.min(1, strength));
    this.vibrate(Math.round(14 + s * 28));
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(75 + s * 40, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.18);
    gain.gain.setValueAtTime(0.26 * s * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);

    if (this.noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480 + s * 600, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.18 * s * this.volume, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      src.connect(filter).connect(nGain).connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.2);
    }
  }

  playGameOver(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [392.0, 349.23, 293.66];
    notes.forEach((hz, idx) => {
      const t = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hz, t);
      gain.gain.setValueAtTime(0.14 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
    this.noiseBuf = null;
  }
}
