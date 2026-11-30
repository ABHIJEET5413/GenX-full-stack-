export type PlayAudioTrack = 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
export type PlayQualityTier = 'AUTO' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface PlayAudioSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  portalEnabled: boolean;
  quality: PlayQualityTier;
}

const STORAGE_KEY = 'genx:play:settings:v2';

export const DEFAULT_PLAY_SETTINGS: PlayAudioSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.45,
  sfxVolume: 0.72,
  portalEnabled: true,
  quality: 'AUTO',
};

const VALID_QUALITIES = new Set<PlayQualityTier>(['AUTO', 'HIGH', 'MEDIUM', 'LOW']);

export function loadPlaySettings(): PlayAudioSettings {
  if (typeof window === 'undefined') return DEFAULT_PLAY_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem('genx:play:settings:v1');
    if (!raw) return DEFAULT_PLAY_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PlayAudioSettings>;
    const q = parsed.quality && VALID_QUALITIES.has(parsed.quality) ? parsed.quality : DEFAULT_PLAY_SETTINGS.quality;
    return {
      musicEnabled: parsed.musicEnabled ?? DEFAULT_PLAY_SETTINGS.musicEnabled,
      sfxEnabled: parsed.sfxEnabled ?? DEFAULT_PLAY_SETTINGS.sfxEnabled,
      musicVolume: typeof parsed.musicVolume === 'number' ? Math.max(0, Math.min(1, parsed.musicVolume)) : DEFAULT_PLAY_SETTINGS.musicVolume,
      sfxVolume: typeof parsed.sfxVolume === 'number' ? Math.max(0, Math.min(1, parsed.sfxVolume)) : DEFAULT_PLAY_SETTINGS.sfxVolume,
      portalEnabled: parsed.portalEnabled ?? DEFAULT_PLAY_SETTINGS.portalEnabled,
      quality: q,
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
  percussion: boolean;
};

const TRACKS: Record<PlayAudioTrack, TrackSpec> = {
  ONLINE: {
    stepMs: 220,
    bassNotes: [130.81, 130.81, 155.56, 174.61, 196.0, 196.0, 174.61, 155.56],
    leadNotes: [523.25, 622.25, 783.99, 622.25, 698.46, 783.99, 932.33, 783.99],
    wave: 'triangle',
    bassWave: 'sawtooth',
    filterHz: 1250,
    percussion: true,
  },
  COUPLE_NORMAL: {
    stepMs: 560,
    bassNotes: [174.61, 174.61, 146.83, 146.83, 116.54, 116.54, 130.81, 130.81],
    leadNotes: [440.0, 523.25, 659.25, 587.33, 440.0, 523.25, 587.33, 523.25],
    wave: 'sine',
    bassWave: 'sine',
    filterHz: 750,
    percussion: false,
  },
  COUPLE_NSFW: {
    stepMs: 390,
    bassNotes: [110.0, 110.0, 98.0, 98.0, 87.31, 87.31, 98.0, 103.83],
    leadNotes: [329.63, 392.0, 493.88, 392.0, 349.23, 440.0, 523.25, 493.88],
    wave: 'triangle',
    bassWave: 'sine',
    filterHz: 620,
    percussion: false,
  },
};

const COIN_PENTATONIC = [880, 987.77, 1108.73, 1318.51, 1479.98, 1760];

class PlayAudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private currentTrack: PlayAudioTrack = 'ONLINE';
  private settings: PlayAudioSettings = DEFAULT_PLAY_SETTINGS;
  private active = false;
  private ducked = false;
  private unlockBound = false;

  private bindAutoUnlock(): void {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const unlock = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => undefined);
      }
      if (this.active && this.settings.musicEnabled && !this.timer) {
        this.startLoop();
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    this.bindAutoUnlock();
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain.connect(this.ctx.destination);
        this.sfxGain.connect(this.ctx.destination);
        // Pre-allocate reusable 0.35s white noise buffer (zero runtime GC)
        const len = Math.floor(this.ctx.sampleRate * 0.35);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const ch = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i += 1) ch[i] = Math.random() * 2 - 1;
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
    const duckMult = this.ducked ? 0.25 : 1;
    const mVol = this.settings.musicEnabled ? this.settings.musicVolume * 0.16 * duckMult : 0;
    const sVol = this.settings.sfxEnabled ? this.settings.sfxVolume * 0.38 : 0;
    this.musicGain.gain.setTargetAtTime(mVol, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(sVol, now, 0.04);
  }

  setDucked(isDucked: boolean): void {
    this.ducked = isDucked;
    this.applyVolumes();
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

    const leadOsc = ctx.createOscillator();
    const leadEnv = ctx.createGain();
    leadOsc.type = spec.wave;
    leadOsc.frequency.setValueAtTime(spec.leadNotes[idx] ?? 440, now);
    const dur = (spec.stepMs / 1000) * 1.1;
    leadEnv.gain.setValueAtTime(0.001, now);
    leadEnv.gain.linearRampToValueAtTime(0.45, now + 0.03);
    leadEnv.gain.exponentialRampToValueAtTime(0.001, now + dur);
    leadOsc.connect(leadEnv);
    leadEnv.connect(filter);
    leadOsc.start(now);
    leadOsc.stop(now + dur + 0.02);

    if (idx % 2 === 0) {
      const bassOsc = ctx.createOscillator();
      const bassEnv = ctx.createGain();
      bassOsc.type = spec.bassWave;
      bassOsc.frequency.setValueAtTime(spec.bassNotes[idx] ?? 110, now);
      const bDur = (spec.stepMs / 1000) * 1.7;
      bassEnv.gain.setValueAtTime(0.001, now);
      bassEnv.gain.linearRampToValueAtTime(0.6, now + 0.025);
      bassEnv.gain.exponentialRampToValueAtTime(0.001, now + bDur);
      bassOsc.connect(bassEnv);
      bassEnv.connect(filter);
      bassOsc.start(now);
      bassOsc.stop(now + bDur + 0.02);
    }

    if (spec.percussion && this.noiseBuf && idx % 2 === 1) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6000, now);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.12, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      src.connect(hp);
      hp.connect(env);
      env.connect(this.musicGain);
      src.start(now);
      src.stop(now + 0.045);
    }
  }

  stop(): void {
    this.active = false;
    this.ducked = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  private tone(freqStart: number, freqEnd: number, durSec: number, type: OscillatorType = 'sine', gain = 0.5, delay = 0): void {
    if (!this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd !== freqStart) osc.frequency.exponentialRampToValueAtTime(Math.max(35, freqEnd), t0 + durSec);
    env.gain.setValueAtTime(gain, t0);
    env.gain.exponentialRampToValueAtTime(0.001, t0 + durSec);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + durSec + 0.02);
  }

  private noise(filterType: BiquadFilterType, freqHz: number, durSec: number, gain: number): void {
    if (!this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.noiseBuf) return;
    const t0 = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freqHz, t0);
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, t0);
    env.gain.exponentialRampToValueAtTime(0.001, t0 + durSec);
    src.connect(flt);
    flt.connect(env);
    env.connect(this.sfxGain);
    src.start(t0);
    src.stop(t0 + Math.min(durSec + 0.01, 0.34));
  }

  sfxPortal(): void {
    this.tone(180, 920, 0.55, 'sine', 0.55);
    this.tone(420, 1240, 0.4, 'triangle', 0.35, 0.14);
  }

  sfxFootstep(): void {
    this.noise('lowpass', 320 + Math.random() * 120, 0.045, 0.14);
  }

  sfxLaneSwitch(): void {
    this.noise('bandpass', 1400, 0.075, 0.18);
    this.tone(300, 480, 0.06, 'sine', 0.16);
  }

  sfxCoin(combo = 0): void {
    const base = COIN_PENTATONIC[combo % COIN_PENTATONIC.length] ?? 987.77;
    this.tone(base, base * 1.33, 0.085, 'sine', 0.38);
    this.tone(base * 2, base * 2, 0.05, 'triangle', 0.14, 0.02);
  }

  sfxJump(): void {
    this.tone(220, 640, 0.15, 'triangle', 0.42);
    this.noise('bandpass', 900, 0.08, 0.16);
  }

  sfxRoll(): void {
    this.tone(360, 130, 0.14, 'sine', 0.32);
    this.noise('lowpass', 700, 0.12, 0.22);
  }

  sfxPowerup(): void {
    this.tone(523.25, 783.99, 0.14, 'triangle', 0.48, 0);
    this.tone(659.25, 1046.5, 0.16, 'triangle', 0.45, 0.07);
    this.tone(783.99, 1567.98, 0.22, 'sine', 0.42, 0.14);
  }

  sfxShieldSave(): void {
    this.tone(720, 240, 0.28, 'sawtooth', 0.44);
    this.noise('highpass', 2200, 0.22, 0.35);
  }

  sfxStumble(): void {
    this.tone(180, 72, 0.2, 'sawtooth', 0.48);
    this.noise('lowpass', 520, 0.16, 0.34);
  }

  sfxMonsterGrowl(): void {
    this.tone(105, 58, 0.42, 'sawtooth', 0.46, 0);
    this.tone(112, 52, 0.42, 'sawtooth', 0.36, 0.03);
    this.noise('lowpass', 360, 0.3, 0.28);
  }

  sfxCrash(): void {
    this.tone(170, 44, 0.42, 'sawtooth', 0.65);
    this.noise('lowpass', 950, 0.3, 0.55);
  }

  sfxCountdown(final = false): void {
    this.tone(final ? 880 : 523.25, final ? 1174.66 : 523.25, final ? 0.22 : 0.11, 'triangle', 0.44);
  }

  sfxLaser(): void {
    this.tone(920, 260, 0.09, 'sawtooth', 0.24);
  }

  sfxExplosion(): void {
    this.tone(140, 42, 0.26, 'sawtooth', 0.45);
    this.noise('lowpass', 650, 0.24, 0.42);
  }

  sfxStackDrop(streak = 0): void {
    const pitch = Math.min(1200, 320 * Math.pow(1.06, Math.min(streak, 18)));
    this.tone(pitch, pitch * 1.12, 0.14, 'triangle', 0.45);
  }

  sfxBrickHit(combo = 0): void {
    const pitch = 440 + Math.min(combo, 12) * 55;
    this.tone(pitch, pitch * 1.2, 0.08, 'sine', 0.36);
  }
}

export const playAudio = new PlayAudioEngine();
