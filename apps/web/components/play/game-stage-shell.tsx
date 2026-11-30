'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Button, Switch } from '@genx/ui-kit';
import { playAudio, type PlayAudioSettings, type PlayQualityTier } from '../../lib/play-audio';
import s from './game-stage-shell.module.css';

export type GameStagePhase = 'LOADING' | 'READY' | 'PLAYING' | 'COUNTDOWN' | 'PAUSED' | 'OVER';

export interface GameControlHint {
  keys: string;
  action: string;
}

const QUALITY_OPTIONS: PlayQualityTier[] = ['AUTO', 'HIGH', 'MEDIUM', 'LOW'];

export function GameStageShell({
  title,
  subtitle,
  phase,
  loadProgress = 100,
  loadStatus = 'Preparing game…',
  countdownNum = 0,
  fps,
  qualityLabel,
  controlsHint,
  settings,
  onChangeSettings,
  onPause,
  onResume,
  onRestart,
  onExit,
  hudOverlay,
  readyOverlay,
  gameOverOverlay,
  extraPauseButton,
  children,
}: {
  title: string;
  subtitle: string;
  phase: GameStagePhase;
  loadProgress?: number;
  loadStatus?: string;
  countdownNum?: number;
  fps?: number;
  qualityLabel?: string;
  controlsHint: GameControlHint[];
  settings: PlayAudioSettings;
  onChangeSettings: (next: PlayAudioSettings) => void;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
  hudOverlay?: React.ReactNode;
  readyOverlay?: React.ReactNode;
  gameOverOverlay?: React.ReactNode;
  extraPauseButton?: React.ReactNode;
  children: React.ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [pauseTab, setPauseTab] = useState<'MENU' | 'SETTINGS' | 'CONTROLS'>('MENU');
  const hadFullscreenRef = useRef(false);

  const requestFs = useCallback(async () => {
    const el = stageRef.current;
    if (!el || typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // Graceful fallback: stageRoot already fills 100dvw x 100dvh theater mode
    }
  }, []);

  const exitFs = useCallback(async () => {
    if (typeof document === 'undefined') return;
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore exit errors
    }
  }, []);

  const finishExit = useCallback(() => {
    setConfirmExit(false);
    playAudio.setDucked(false);
    void exitFs().finally(() => onExit());
  }, [exitFs, onExit]);

  const requestExit = useCallback(() => {
    if (phase === 'PLAYING' || phase === 'PAUSED' || phase === 'COUNTDOWN') {
      if (phase === 'PLAYING') onPause();
      setConfirmExit(true);
      return;
    }
    finishExit();
  }, [finishExit, onPause, phase]);

  // Lock page scroll while game stage is mounted + attempt fullscreen entry
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    void requestFs();
    return () => {
      document.body.style.overflow = prevOverflow;
      playAudio.setDucked(false);
      void exitFs();
    };
  }, [exitFs, requestFs]);

  // Duck music while paused/confirming
  useEffect(() => {
    playAudio.setDucked(phase === 'PAUSED' || confirmExit);
  }, [confirmExit, phase]);

  // Auto-pause on tab hidden, window blur, or exiting fullscreen during active play
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && phase === 'PLAYING') onPause();
    };
    const onBlur = () => {
      if (phase === 'PLAYING') onPause();
    };
    const onFsChange = () => {
      const nowFs = Boolean(document.fullscreenElement);
      setIsFullscreen(nowFs);
      if (hadFullscreenRef.current && !nowFs && phase === 'PLAYING') {
        onPause();
      }
      hadFullscreenRef.current = nowFs;
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [onPause, phase]);

  // Esc key handling: pause active run, close confirm/resume, or exit hub
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (confirmExit) {
        setConfirmExit(false);
        return;
      }
      if (phase === 'PLAYING') {
        setPauseTab('MENU');
        onPause();
      } else if (phase === 'PAUSED') {
        onResume();
      } else if (phase === 'READY' || phase === 'OVER') {
        finishExit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmExit, finishExit, onPause, onResume, phase]);

  return (
    <div ref={stageRef} className={s.stageRoot} data-game-stage={title} data-phase={phase}>
      <div className={s.canvasHost}>{children}</div>

      <div className={s.topControls}>
        <div className={s.topCluster}>
          <button type="button" className={s.stageBtn} onClick={requestExit} aria-label="Exit game to hub">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Hub</span>
          </button>
          {typeof fps === 'number' && fps > 0 && (
            <span className={s.fpsChip} data-testid="game-fps-chip">
              {fps} FPS{qualityLabel ? ` · ${qualityLabel}` : ''}
            </span>
          )}
        </div>

        <div className={s.topCluster}>
          <button
            type="button"
            className={`${s.stageBtn} ${s.iconBtn}`}
            aria-label={settings.musicEnabled ? 'Mute audio' : 'Unmute audio'}
            onClick={() => onChangeSettings({ ...settings, musicEnabled: !settings.musicEnabled })}
          >
            {settings.musicEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            className={`${s.stageBtn} ${s.iconBtn}`}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            onClick={() => (isFullscreen ? void exitFs() : void requestFs())}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>

          {phase === 'PLAYING' && (
            <button
              type="button"
              className={`${s.stageBtn} ${s.iconBtn}`}
              aria-label="Pause game"
              onClick={() => {
                setPauseTab('MENU');
                onPause();
              }}
            >
              <Pause size={15} />
            </button>
          )}
        </div>
      </div>

      {hudOverlay}

      {phase === 'LOADING' && (
        <div className={`${s.overlayBackdrop} ${s.loadingBackdrop}`} role="status" aria-live="polite">
          <div className={s.modalCard}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.14em', color: '#38bdf8' }}>
              GENX PLAY WORLD
            </span>
            <h1 className={s.modalTitle}>{title}</h1>
            <p className={s.modalSub}>{loadStatus}</p>
            <div className={s.progressTrack}>
              <div className={s.progressFill} style={{ width: `${Math.max(4, Math.min(100, loadProgress))}%` }} />
            </div>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1' }}>
              {Math.round(loadProgress)}%
            </span>
          </div>
        </div>
      )}

      {phase === 'READY' && readyOverlay}

      {phase === 'COUNTDOWN' && (
        <div className={s.overlayBackdrop} aria-live="assertive">
          <div className={s.countdownNumber} key={countdownNum}>
            {countdownNum > 0 ? countdownNum : 'GO!'}
          </div>
        </div>
      )}

      {phase === 'PAUSED' && !confirmExit && (
        <div className={s.overlayBackdrop} role="dialog" aria-modal="true" aria-label={`${title} paused`}>
          <div className={s.modalCard}>
            <div>
              <h2 className={s.modalTitle}>Paused</h2>
              <p className={s.modalSub}>{subtitle}</p>
            </div>

            {pauseTab === 'MENU' && (
              <div className={s.menuStack}>
                <Button type="button" onClick={onResume}>
                  <Play size={15} aria-hidden="true" /> Resume
                </Button>
                <Button type="button" variant="secondary" onClick={onRestart}>
                  <RotateCcw size={15} aria-hidden="true" /> Restart Run
                </Button>
                {extraPauseButton}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <Button type="button" variant="secondary" onClick={() => setPauseTab('SETTINGS')}>
                    <Settings size={14} aria-hidden="true" /> Settings
                  </Button>
                  <Button type="button" variant="secondary" onClick={() => setPauseTab('CONTROLS')}>
                    Controls
                  </Button>
                </div>
                <Button type="button" variant="ghost" onClick={() => setConfirmExit(true)}>
                  Exit to Hub
                </Button>
              </div>
            )}

            {pauseTab === 'SETTINGS' && (
              <div className={s.menuStack}>
                <div className={s.inlineRow}>
                  <span>Music</span>
                  <Switch
                    checked={settings.musicEnabled}
                    onChange={(v) => onChangeSettings({ ...settings, musicEnabled: v })}
                    aria-label="Music toggle"
                  />
                </div>
                <label className={s.inlineRow}>
                  <span>Music vol ({Math.round(settings.musicVolume * 100)}%)</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(settings.musicVolume * 100)}
                    onChange={(e) => onChangeSettings({ ...settings, musicVolume: Number(e.target.value) / 100 })}
                    style={{ width: 130, accentColor: '#38bdf8' }}
                  />
                </label>
                <div className={s.inlineRow}>
                  <span>Sound FX</span>
                  <Switch
                    checked={settings.sfxEnabled}
                    onChange={(v) => onChangeSettings({ ...settings, sfxEnabled: v })}
                    aria-label="SFX toggle"
                  />
                </div>
                <label className={s.inlineRow}>
                  <span>SFX vol ({Math.round(settings.sfxVolume * 100)}%)</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(settings.sfxVolume * 100)}
                    onChange={(e) => onChangeSettings({ ...settings, sfxVolume: Number(e.target.value) / 100 })}
                    style={{ width: 130, accentColor: '#ec4899' }}
                  />
                </label>
                <div className={s.inlineRow}>
                  <span>Quality</span>
                  <div className={s.qualityPills}>
                    {QUALITY_OPTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        className={`${s.qualityPill} ${settings.quality === q ? s.qualityPillActive : ''}`}
                        onClick={() => onChangeSettings({ ...settings, quality: q })}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
                <Button type="button" variant="secondary" onClick={() => setPauseTab('MENU')}>
                  Back to Pause Menu
                </Button>
              </div>
            )}

            {pauseTab === 'CONTROLS' && (
              <div className={s.menuStack}>
                <div className={s.controlsGrid}>
                  {controlsHint.map((c) => (
                    <div key={c.keys} className={s.controlItem}>
                      <span className={s.controlKey}>{c.keys}</span>
                      <span className={s.controlDesc}>{c.action}</span>
                    </div>
                  ))}
                </div>
                <Button type="button" variant="secondary" onClick={() => setPauseTab('MENU')}>
                  Back to Pause Menu
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {confirmExit && (
        <div className={s.overlayBackdrop} role="dialog" aria-modal="true" aria-label="Confirm exit run">
          <div className={s.modalCard}>
            <h2 className={s.modalTitle}>Exit to Games Hub?</h2>
            <p className={s.modalSub}>Your active run is still in progress and won&apos;t be submitted.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <Button type="button" onClick={() => setConfirmExit(false)}>
                Keep Playing
              </Button>
              <Button type="button" variant="danger" onClick={finishExit}>
                Exit to Hub
              </Button>
            </div>
          </div>
        </div>
      )}

      {phase === 'OVER' && gameOverOverlay}
    </div>
  );
}
