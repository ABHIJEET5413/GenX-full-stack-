'use client';

/**
 * Synthesized Web Audio ringtone + soft caller ringback, paired with
 * a royalty-free `/sounds/ringtone.mp3` fallback element and browser
 * autoplay-unlock tracking.
 */
export class CallAudioEngine {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private ringInterval: ReturnType<typeof setInterval> | null = null;
  private ringbackInterval: ReturnType<typeof setInterval> | null = null;
  private vibrateInterval: ReturnType<typeof setInterval> | null = null;
  private unlocked = false;
  private activeKind: 'none' | 'incoming' | 'ringback' = 'none';
  private blockedListeners = new Set<(blocked: boolean) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      const unlockOnce = () => {
        void this.unlock().catch(() => undefined);
      };
      window.addEventListener('pointerdown', unlockOnce, { passive: true });
      window.addEventListener('keydown', unlockOnce, { passive: true });
    }
  }

  onBlockedChange(listener: (blocked: boolean) => void): () => void {
    this.blockedListeners.add(listener);
    return () => {
      this.blockedListeners.delete(listener);
    };
  }

  private notifyBlocked(blocked: boolean): void {
    for (const fn of this.blockedListeners) fn(blocked);
  }

  async unlock(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (!this.audioEl && typeof Audio !== 'undefined') {
        this.audioEl = new Audio('/sounds/ringtone.mp3');
        this.audioEl.loop = true;
        this.audioEl.preload = 'auto';
      }
      this.unlocked = !this.ctx || this.ctx.state === 'running';
      if (this.unlocked) {
        this.notifyBlocked(false);
        if (this.activeKind === 'incoming') {
          this.playIncomingPattern();
        }
      }
      return this.unlocked;
    } catch {
      return false;
    }
  }

  private playToneBurst(freqs: number[], durationSec: number, peakGain: number, delaySec = 0): boolean {
    if (!this.ctx || this.ctx.state !== 'running') return false;
    const now = this.ctx.currentTime + delaySec;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    gain.connect(this.ctx.destination);

    for (const freq of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    }
    return true;
  }

  private playIncomingPattern(): void {
    if (!this.ctx || this.ctx.state !== 'running') {
      if (!this.audioEl && typeof Audio !== 'undefined') {
        this.audioEl = new Audio('/sounds/ringtone.mp3');
        this.audioEl.loop = true;
      }
      this.audioEl
        ?.play()
        .then(() => this.notifyBlocked(false))
        .catch(() => this.notifyBlocked(true));
      return;
    }
    this.notifyBlocked(false);
    this.playToneBurst([523.25, 1046.5], 0.42, 0.14, 0);
    this.playToneBurst([659.25, 1318.5], 0.68, 0.14, 0.34);
  }

  startIncomingRingtone(): void {
    this.stopAll();
    this.activeKind = 'incoming';
    void this.unlock().then((ok) => {
      if (this.activeKind !== 'incoming') return;
      if (!ok) this.notifyBlocked(true);
      this.playIncomingPattern();
    });
    this.ringInterval = setInterval(() => {
      if (this.activeKind === 'incoming') this.playIncomingPattern();
    }, 2_200);
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([260, 140, 260]);
        this.vibrateInterval = setInterval(() => {
          navigator.vibrate?.([260, 140, 260]);
        }, 2_200);
      } catch {
        // Ignore browsers blocking vibrate before user interaction
      }
    }
  }

  startCallerRingback(): void {
    this.stopAll();
    this.activeKind = 'ringback';
    const pulse = () => {
      if (this.activeKind !== 'ringback') return;
      this.playToneBurst([440, 480], 0.85, 0.055, 0);
    };
    void this.unlock().then(() => pulse());
    this.ringbackInterval = setInterval(pulse, 2_800);
  }

  stopAll(): void {
    this.activeKind = 'none';
    if (this.ringInterval) {
      clearInterval(this.ringInterval);
      this.ringInterval = null;
    }
    if (this.ringbackInterval) {
      clearInterval(this.ringbackInterval);
      this.ringbackInterval = null;
    }
    if (this.vibrateInterval) {
      clearInterval(this.vibrateInterval);
      this.vibrateInterval = null;
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(0);
      } catch {
        // ignore
      }
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {
        // ignore
      }
    }
    this.notifyBlocked(false);
  }
}

let sharedEngine: CallAudioEngine | null = null;

export function getCallAudioEngine(): CallAudioEngine {
  if (!sharedEngine) sharedEngine = new CallAudioEngine();
  return sharedEngine;
}
