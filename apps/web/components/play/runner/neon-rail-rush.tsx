'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../app-providers';
import { playApi, type PlayRunFinishDto, type PlayRunStartDto } from '../../../lib/play-api';
import { playAudio, type PlayAudioSettings } from '../../../lib/play-audio';
import { finalizePlayRun, loadLocalWeeklyBest } from '../../../lib/play-run-tracker';
import { GameStageShell, type GameControlHint, type GameStagePhase } from '../game-stage-shell';
import {
  activateHoverboard,
  createInitialRunnerState,
  steerLane,
  stepRunnerState,
  triggerJump,
  triggerRoll,
} from './runner-engine';
import {
  RunnerGameOverOverlay,
  RunnerHudOverlay,
  RunnerReadyOverlay,
  type RunnerHudSnapshot,
} from './runner-overlays';
import { NeonRailRushScene } from './runner-scene';
import { THEME_LABELS, type RunnerResult, type RunnerThemeId } from './runner-types';
import s from './runner.module.css';

const CONTROLS: GameControlHint[] = [
  { keys: '← → / A D', action: 'Switch rail lanes' },
  { keys: '↑ / W / Space', action: 'Jump onto roofs & over barriers' },
  { keys: '↓ / S', action: 'Roll under barriers / fast-drop' },
  { keys: 'Shift / E', action: 'Activate Hoverboard shield' },
  { keys: 'Swipe', action: 'Touch controls on mobile' },
  { keys: 'Esc', action: 'Pause / resume game' },
];

const TUTORIAL_KEY = 'genx:play:runner_tut_seen:v1';

export function NeonRailRush({
  initialBest = 0,
  settings,
  onChangeSettings,
  onExit,
  onRunFinished,
}: {
  initialBest?: number;
  settings: PlayAudioSettings;
  onChangeSettings: (next: PlayAudioSettings) => void;
  onExit: () => void;
  onRunFinished?: () => void;
}) {
  const { user } = useAuth();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<NeonRailRushScene | null>(null);
  const stateRef = useRef(createInitialRunnerState());
  const runStartPromiseRef = useRef<Promise<PlayRunStartDto | null> | null>(null);
  const bestScoreRef = useRef(loadLocalWeeklyBest('NEON_RAIL_RUSH', user?.id, initialBest));
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    bestScoreRef.current = loadLocalWeeklyBest('NEON_RAIL_RUSH', user?.id, Math.max(bestScoreRef.current, initialBest));
  }, [initialBest, user?.id]);

  const [phase, setPhase] = useState<GameStagePhase>('LOADING');
  const [loadProgress, setLoadProgress] = useState(5);
  const [loadStatus, setLoadStatus] = useState('Initializing 3D rail engine…');
  const [countdownNum, setCountdownNum] = useState(0);
  const [fps, setFps] = useState(60);
  const [qualityLabel, setQualityLabel] = useState('HIGH');
  const [themeBanner, setThemeBanner] = useState<string | null>(null);
  const [tutorialStep, setTutorialStep] = useState<string | null>(null);
  const [hud, setHud] = useState<RunnerHudSnapshot>({
    score: 0,
    coins: 0,
    distance: 0,
    multiplier: 1,
    speedRatio: 0,
    monsterWarning: true,
    hoverboardCharges: 1,
    powerups: { jetpack: 0, magnet: 0, sneakers: 0, multiplier: 0, hoverboard: 0 },
    theme: 'SUNSET_YARD',
  });
  const [lastResult, setLastResult] = useState<RunnerResult | null>(null);
  const [personalBest, setPersonalBest] = useState(() => bestScoreRef.current);
  const [isNewBest, setIsNewBest] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [serverSummary, setServerSummary] = useState<PlayRunFinishDto | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitScoreRef = useRef<(res: RunnerResult) => Promise<void>>(async () => undefined);

  const clearCountdown = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  const submitScore = useCallback(
    async (res: RunnerResult) => {
      setLastResult(res);
      setPhase('OVER');
      setSaveError(null);
      playAudio.sfxCrash();
      setTimeout(() => playAudio.sfxMonsterGrowl(), 160);
      setSubmitting(true);
      const outcome = await finalizePlayRun({
        gameKey: 'NEON_RAIL_RUSH',
        userId: user?.id,
        previousBest: bestScoreRef.current,
        startPromise: runStartPromiseRef.current,
        score: res.score,
        coins: res.coins,
        distance: res.distance,
        maxMultiplier: res.maxMultiplier,
        durationMs: res.durationMs,
        userMeta: {
          ...(user?.username ? { username: user.username } : {}),
          ...(user?.name ? { displayName: user.name } : {}),
          ...(user?.avatarSmallUrl !== undefined ? { avatarUrl: user.avatarSmallUrl } : {}),
        },
      });
      bestScoreRef.current = outcome.personalBest;
      setPersonalBest(outcome.personalBest);
      setIsNewBest(outcome.isNewBest);
      setServerSummary(outcome.summary);
      setSaveError(outcome.saveError);
      setSubmitting(false);
      if (outcome.summary) onRunFinished?.();
    },
    [onRunFinished, user?.avatarSmallUrl, user?.id, user?.name, user?.username],
  );
  submitScoreRef.current = submitScore;

  const startNewRun = useCallback(() => {
    clearCountdown();
    const fresh = createInitialRunnerState();
    fresh.phase = 'PLAYING';
    stateRef.current = fresh;
    setLastResult(null);
    setServerSummary(null);
    setSaveError(null);
    setIsNewBest(false);
    setPhase('PLAYING');
    playAudio.sfxPowerup();
    playAudio.sfxMonsterGrowl();

    if (typeof window !== 'undefined' && !window.localStorage.getItem(TUTORIAL_KEY)) {
      window.localStorage.setItem(TUTORIAL_KEY, '1');
      setTutorialStep('Swipe or press ← → to switch lanes · ↑ to jump · ↓ to roll');
      setTimeout(() => setTutorialStep('Use glowing yellow ramps to sprint across train rooftops!'), 3400);
      setTimeout(() => setTutorialStep(null), 6800);
    }

    runStartPromiseRef.current = playApi.startRun('NEON_RAIL_RUSH').catch(() => null);
  }, [clearCountdown]);

  const handlePause = useCallback(() => {
    clearCountdown();
    if (stateRef.current.phase !== 'PLAYING') return;
    stateRef.current.phase = 'PAUSED';
    setPhase('PAUSED');
  }, [clearCountdown]);

  const handleResume = useCallback(() => {
    clearCountdown();
    if (stateRef.current.phase !== 'PAUSED') return;
    stateRef.current.phase = 'COUNTDOWN';
    setPhase('COUNTDOWN');
    let n = 3;
    setCountdownNum(n);
    playAudio.sfxCountdown(false);
    countdownTimerRef.current = setInterval(() => {
      n -= 1;
      if (n > 0) {
        setCountdownNum(n);
        playAudio.sfxCountdown(false);
      } else {
        clearCountdown();
        setCountdownNum(0);
        playAudio.sfxCountdown(true);
        stateRef.current.phase = 'PLAYING';
        setPhase('PLAYING');
      }
    }, 680);
  }, [clearCountdown]);

  useEffect(() => {
    sceneRef.current?.setQuality(settings.quality);
  }, [settings.quality]);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    let alive = true;
    let rafId = 0;

    const scene = new NeonRailRushScene(host, settings.quality);
    sceneRef.current = scene;

    const onResize = () => scene.resize();
    window.addEventListener('resize', onResize);

    void scene
      .load((pct, status) => {
        if (!alive) return;
        setLoadProgress(pct);
        setLoadStatus(status);
      })
      .then(() => {
        if (!alive) return;
        stateRef.current.phase = 'READY';
        setPhase('READY');
      })
      .catch(() => {
        if (!alive) return;
        stateRef.current.phase = 'READY';
        setPhase('READY');
      });

    let lastTs = performance.now();
    let hudAcc = 0;

    const callbacks = {
      onCoin: (combo: number) => playAudio.sfxCoin(combo),
      onPowerup: () => playAudio.sfxPowerup(),
      onJump: () => playAudio.sfxJump(),
      onRoll: () => playAudio.sfxRoll(),
      onLaneSwitch: () => playAudio.sfxLaneSwitch(),
      onFootstep: () => playAudio.sfxFootstep(),
      onStumble: () => {
        playAudio.sfxStumble();
        playAudio.sfxMonsterGrowl();
      },
      onShieldSave: () => playAudio.sfxShieldSave(),
      onThemeChange: (theme: RunnerThemeId) => {
        setThemeBanner(`${THEME_LABELS[theme].name} — ${THEME_LABELS[theme].tagline}`);
        setTimeout(() => setThemeBanner(null), 3200);
      },
      onGameOver: (res: RunnerResult) => {
        void submitScoreRef.current(res);
      },
    };

    const tick = (now: number) => {
      if (!alive) return;
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      const st = stateRef.current;
      if (st.phase === 'PLAYING') {
        stepRunnerState(st, dt, callbacks);
      }
      const avgFps = scene.render(st, dt);

      hudAcc += dt;
      if (hudAcc >= 0.08) {
        hudAcc = 0;
        setFps(avgFps);
        setQualityLabel(scene.getQualityLabel());
        const effMult = st.baseMultiplier * (st.powerups.multiplier > 0 ? 2 : 1);
        setHud({
          score: Math.floor(st.score),
          coins: st.coins,
          distance: Math.floor(st.distance),
          multiplier: effMult,
          speedRatio: Math.max(0, Math.min(1, (st.speed - 24) / 30)),
          monsterWarning: st.monsterWarning,
          hoverboardCharges: st.hoverboardCharges,
          powerups: { ...st.powerups },
          theme: st.theme,
        });
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      clearCountdown();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      scene.dispose();
      sceneRef.current = null;
    };
  }, [clearCountdown]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stateRef.current.phase !== 'PLAYING') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        steerLane(stateRef.current, -1, { onLaneSwitch: () => playAudio.sfxLaneSwitch() });
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        steerLane(stateRef.current, 1, { onLaneSwitch: () => playAudio.sfxLaneSwitch() });
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        e.preventDefault();
        triggerJump(stateRef.current, { onJump: () => playAudio.sfxJump() });
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        triggerRoll(stateRef.current, { onRoll: () => playAudio.sfxRoll() });
      } else if (e.key === 'Shift' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        activateHoverboard(stateRef.current, { onPowerup: () => playAudio.sfxPowerup() });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t || stateRef.current.phase !== 'PLAYING') return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      steerLane(stateRef.current, dx > 0 ? 1 : -1, { onLaneSwitch: () => playAudio.sfxLaneSwitch() });
    } else if (dy < 0) {
      triggerJump(stateRef.current, { onJump: () => playAudio.sfxJump() });
    } else {
      triggerRoll(stateRef.current, { onRoll: () => playAudio.sfxRoll() });
    }
  };

  return (
    <GameStageShell
      title="Neon Rail Rush"
      subtitle="3D Endless Rail Runner · Outrun the Shadow Beast"
      phase={phase}
      loadProgress={loadProgress}
      loadStatus={loadStatus}
      countdownNum={countdownNum}
      fps={fps}
      qualityLabel={qualityLabel}
      controlsHint={CONTROLS}
      settings={settings}
      onChangeSettings={onChangeSettings}
      onPause={handlePause}
      onResume={handleResume}
      onRestart={startNewRun}
      onExit={onExit}
      hudOverlay={
        phase === 'PLAYING' ? (
          <RunnerHudOverlay
            hud={hud}
            themeBanner={themeBanner}
            tutorialStep={tutorialStep}
            onUseHoverboard={() => activateHoverboard(stateRef.current, { onPowerup: () => playAudio.sfxPowerup() })}
          />
        ) : null
      }
      readyOverlay={<RunnerReadyOverlay onStart={startNewRun} onExit={onExit} />}
      gameOverOverlay={
        lastResult ? (
          <RunnerGameOverOverlay
            result={lastResult}
            personalBest={personalBest}
            isNewBest={isNewBest}
            serverSummary={serverSummary}
            submitting={submitting}
            saveError={saveError}
            onRestart={startNewRun}
            onExit={onExit}
          />
        ) : null
      }
    >
      <div className={s.runnerStage} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <div ref={mountRef} className={s.webglMount} />
      </div>
    </GameStageShell>
  );
}

export default NeonRailRush;
