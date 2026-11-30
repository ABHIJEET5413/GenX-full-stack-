export type PlayAudioTrack = 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';

export interface PlayAudioSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  portalEnabled: boolean;
  quality: 'HIGH' | 'BALANCED';
}

const STORAGE_KEY = 'genx:play:settings:v1';

export const DEFAULT_PLAY_SETTINGS: PlayAudioSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.45,
  sfxVolume: 0.7,
  portalEnabled: true,
  quality: 'HIGH',
};

export function loadPlaySettings(): PlayAudioSettings {
  if (typeof window === 'undefined') return DEFAULT_PLAY_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PLAY_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PlayAudioSettings>;
    return {
      musicEnabled: parsed.musicEnabled ?? DEFAULT_PLAY_SETTINGS.musicEnabled,
      sfxEnabled: parsed.sfxEnabled ?? DEFAULT_PLAY_SETTINGS.sfxEnabled,
      musicVolume: typeof parsed.musicVolume === 'number' ? Math.max(0, Math.min(1, parsed.musicVolume)) : DEFAULT_PLAY_SETTINGS.musicVolume,
      sfxVolume: typeof parsed.sfxVolume === 'number' ? Math.max(0, Math.min(1, parsed.sfxVolume)) : DEFAULT_PLAY_SETTINGS.sfxVolume,
      portalEnabled: parsed.portalEnabled ?? DEFAULT_PLAY_SETTINGS.portalEnabled,
      quality: parsed.quality === 'BALANCED' ? 'BALANCED' : 'HIGH',
    };
  } catch {
    return DEFAULT_PLAY_SETTINGS;
  }
}

export function savePlaySettings(settings: PlayAudioSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

type TrackSpec = {
  stepMs: number;
  bassNotes: number[];
  leadNotes: number[];
  wave: OscillatorType;
  bassWave: OscillatorType;
  filterHz: number;
};

const TRACKS: Record<PlayAudioTrack, TrackSpec> = {
  // Energetic synthwave cyber-arcade pulse (C minor)
  ONLINE: {
    stepMs: 240,
    bassNotes: [130.81, 130.81, 155.56, 174.61, 196.0, 196.0, 174.61, 155.56],
    leadNotes: [523.25, 622.25, 783.99, 622.25, 698.46, 783.99, 932.33, 783.99],
    wave: 'triangle',
    bassWave: 'sawtooth',
    filterHz: 1100,
  },
  // Warm dreamy romantic electric-piano progression (F maj7 -> D min7 -> Bb maj7 -> C9)
  COUPLE_NORMAL: {
    stepMs: 560,
    bassNotes: [174.61, 174.61, 146.83, 146.83, 116.54, 116.54, 130.81, 130.81],
    leadNotes: [440.0, 523.25, 659.25, 587.33, 440.0, 523.25, 587.33, 523.25],
    wave: 'sine',
    bassWave: 'sine',
    filterHz: 750,
  },
  // Sultry midnight after-dark R&B lounge groove (A minor 9)
  COUPLE_NSFW: {
    stepMs: 390,
    bassNotes: [110.0, 110.0, 98.0, 98.0, 87.31, 87.31, 98.0, 103.83],
    leadNotes: [329.63, 392.0, 493.88, 392.0, 349.23, 440.0, 523.25, 493.88],
    wave: 'triangle',
    bassWave: 'sine',
    filterHz: 620,
  },
};

class PlayAudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private currentTrack: PlayAudioTrack = 'ONLINE';
  private settings: PlayAudioSettings = DEFAULT_PLAY_SETTINGS;
  private active = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain.connect(this.ctx.destination);
        this.sfxGain.connect(this.ctx.destination);
        this.applyVolumes();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const mVol = this.settings.musicEnabled ? this.settings.musicVolume * 0.18 : 0;
    const sVol = this.settings.sfxEnabled ? this.settings.sfxVolume * 0.35 : 0;
    this.musicGain.gain.setTargetAtTime(mVol, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(sVol, now, 0.04);
  }

  updateSettings(next: PlayAudioSettings): void {
    this.settings = next;
    this.applyVolumes();
    if (this.active && next.musicEnabled && !this.timer) {
      this.startLoop();
    } else if (!next.musicEnabled && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  startTrack(track: PlayAudioTrack, settings?: PlayAudioSettings): void {
    if (settings) this.settings = settings;
    const changed = this.currentTrack !== track;
    this.currentTrack = track;
    this.active = true;
    this.ensureContext();
    this.applyVolumes();
    if (!this.settings.musicEnabled) {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      return;
    }
    if (changed || !this.timer) {
      this.startLoop();
    }
  }

  private startLoop(): void {
    if (this.timer) clearInterval(this.timer);
    const spec = TRACKS[this.currentTrack];
    this.step = 0;
    this.playStep(spec);
    this.timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (!this.active || !this.settings.musicEnabled) return;
      this.playStep(TRACKS[this.currentTrack]);
    }, spec.stepMs);
  }

  private playStep(spec: TrackSpec): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const idx = this.step % spec.leadNotes.length;
    this.step += 1;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(spec.filterHz, now);
    filter.connect(this.musicGain);

    // Lead / pad note
    const leadOsc = ctx.createOscillator();
    const leadEnv = ctx.createGain();
    leadOsc.type = spec.wave;
    leadOsc.frequency.setValueAtTime(spec.leadNotes[idx] ?? 440, now);
    const dur = (spec.stepMs / 1000) * 1.15;
    leadEnv.gain.setValueAtTime(0.001, now);
    leadEnv.gain.linearRampToValueAtTime(0.5, now + 0.04);
    leadEnv.gain.exponentialRampToValueAtTime(0.001, now + dur);
    leadOsc.connect(leadEnv);
    leadEnv.connect(filter);
    leadOsc.start(now);
    leadOsc.stop(now + dur + 0.02);

    // Bass pulse every 2nd step
    if (idx % 2 === 0) {
      const bassOsc = ctx.createOscillator();
      const bassEnv = ctx.createGain();
      bassOsc.type = spec.bassWave;
      bassOsc.frequency.setValueAtTime(spec.bassNotes[idx] ?? 110, now);
      const bDur = (spec.stepMs / 1000) * 1.8;
      bassEnv.gain.setValueAtTime(0.001, now);
      bassEnv.gain.linearRampToValueAtTime(0.65, now + 0.03);
      bassEnv.gain.exponentialRampToValueAtTime(0.001, now + bDur);
      bassOsc.connect(bassEnv);
      bassEnv.connect(filter);
      bassOsc.start(now);
      bassOsc.stop(now + bDur + 0.02);
    }
  }

  stop(): void {
    this.active = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  private tone(freqStart: number, freqEnd: number, durSec: number, type: OscillatorType = 'sine', gain = 0.5): void {
    if (!this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durSec);
    env.gain.setValueAtTime(gain, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + durSec);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + durSec + 0.02);
  }

  sfxPortal(): void {
    this.tone(180, 920, 0.55, 'sine', 0.55);
    setTimeout(() => this.tone(420, 1240, 0.4, 'triangle', 0.35), 160);
  }

  sfxCoin(): void {
    this.tone(987, 1318, 0.09, 'sine', 0.42);
  }

  sfxJump(): void {
    this.tone(240, 620, 0.14, 'triangle', 0.4);
  }

  sfxRoll(): void {
    this.tone(360, 140, 0.12, 'sine', 0.32);
  }

  sfxPowerup(): void {
    this.tone(523, 1046, 0.22, 'triangle', 0.55);
    setTimeout(() => this.tone(784, 1568, 0.2, 'sine', 0.45), 90);
  }

  sfxShieldSave(): void {
    this.tone(660, 220, 0.28, 'sawtooth', 0.45);
  }

  sfxCrash(): void {
    this.tone(190, 52, 0.38, 'sawtooth', 0.65);
  }
}

export const playAudio = new PlayAudioEngine();
