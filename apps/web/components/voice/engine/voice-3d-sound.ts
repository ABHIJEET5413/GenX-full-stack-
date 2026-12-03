'use client';

/**
 * Procedural Web Audio foley & ambient soundscape engine for Solaris Penthouse 3D.
 * Zero external asset dependencies; respects user mute toggle & autoplay unlock.
 */
export class Voice3DSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceNodes: AudioNode[] = [];
  private muted = false;
  private volume = 0.65;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** Soft marble heel tap synced with avatar stride */
  public playFootstep(brisk = false): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(brisk ? 195 : 155, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.065);
    filter.type = 'lowpass';
    filter.frequency.value = brisk ? 980 : 720;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(brisk ? 0.12 : 0.085, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.08);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  /** Heavy walnut double door swing open + champagne brass latch release */
  public playDoorOpen(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    // Brass latch click
    const latch = ctx.createOscillator();
    const lGain = ctx.createGain();
    latch.type = 'sine';
    latch.frequency.setValueAtTime(1480, t);
    latch.frequency.exponentialRampToValueAtTime(620, t + 0.05);
    lGain.gain.setValueAtTime(0.11, t);
    lGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    latch.connect(lGain);
    lGain.connect(this.masterGain);
    latch.start(t);
    latch.stop(t + 0.07);

    // Warm low-mid wood swing resonance
    const wood = ctx.createOscillator();
    const wGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    wood.type = 'sawtooth';
    wood.frequency.setValueAtTime(84, t + 0.06);
    wood.frequency.linearRampToValueAtTime(118, t + 0.72);
    filter.type = 'bandpass';
    filter.frequency.value = 210;
    filter.Q.value = 2.4;
    wGain.gain.setValueAtTime(0.001, t + 0.05);
    wGain.gain.linearRampToValueAtTime(0.075, t + 0.25);
    wGain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    wood.connect(filter);
    filter.connect(wGain);
    wGain.connect(this.masterGain);
    wood.start(t + 0.05);
    wood.stop(t + 0.9);
  }

  /** Soft heavy walnut double door closing latch thud */
  public playDoorClose(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    const thud = ctx.createOscillator();
    const gain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(110, t);
    thud.frequency.exponentialRampToValueAtTime(38, t + 0.16);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    thud.connect(gain);
    gain.connect(this.masterGain);
    thud.start(t);
    thud.stop(t + 0.22);
  }

  /** Soft velvet sofa cushion settle / stand up */
  public playSofa(sitting: boolean): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;
    const bufLen = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufLen) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(sitting ? 340 : 480, t);
    filter.frequency.exponentialRampToValueAtTime(sitting ? 140 : 280, t + 0.2);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(t);
  }

  /** Subtle glassy pop for bubble chat */
  public playBubblePop(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, t);
    osc.frequency.exponentialRampToValueAtTime(990, t + 0.08);
    gain.gain.setValueAtTime(0.055, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  /** Tiered luxury 3D gift sound signatures */
  public playGift(tier: 'STARTER' | 'SWEET' | 'LUXURY' | 'MYTHIC'): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;
    const notes =
      tier === 'MYTHIC'
        ? [261.6, 329.6, 392.0, 493.9, 587.3, 784.0, 1046.5]
        : tier === 'LUXURY'
          ? [392.0, 493.9, 587.3, 784.0, 987.8]
          : tier === 'SWEET'
            ? [523.3, 659.3, 784.0, 1046.5]
            : [587.3, 880.0];

    notes.forEach((freq, idx) => {
      const start = t + idx * (tier === 'MYTHIC' ? 0.11 : 0.07);
      const dur = tier === 'MYTHIC' ? 1.45 : tier === 'LUXURY' ? 0.9 : 0.42;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tier === 'MYTHIC' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(tier === 'MYTHIC' ? 0.11 : 0.085, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    });
  }

  /** Subtle glass-on-marble click tick while Truth & Dare bottle spins */
  public playBottleTick(speedFactor = 1): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180 + speedFactor * 420, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.032);
    gain.gain.setValueAtTime(0.055, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.038);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.042);
  }

  /** Dramatic champagne chime when the spinning bottle lands on a chosen player */
  public playBottleLand(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;
    for (const [idx, freq] of [523.25, 659.25, 783.99, 1046.5].entries()) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.06);
      gain.gain.setValueAtTime(0.001, t + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.095, t + idx * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + idx * 0.06 + 0.72);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t + idx * 0.06);
      osc.stop(t + idx * 0.06 + 0.76);
    }
  }

  /** Warm subtle penthouse twilight ambient chord (kept soft for voice clarity) */
  public startAmbience(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.ambienceNodes.length > 0) return;

    const ambGain = ctx.createGain();
    ambGain.gain.value = 0.022;
    ambGain.connect(this.masterGain);
    this.ambienceGain = ambGain;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 360;
    filter.connect(ambGain);

    for (const freq of [110, 164.81, 220, 277.18]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start();
      this.ambienceNodes.push(osc);
    }
    this.ambienceNodes.push(filter, ambGain);
  }

  public stopAmbience(): void {
    for (const node of this.ambienceNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch { /* ignore */ }
    }
    this.ambienceNodes = [];
    this.ambienceGain = null;
  }

  public dispose(): void {
    this.stopAmbience();
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}
