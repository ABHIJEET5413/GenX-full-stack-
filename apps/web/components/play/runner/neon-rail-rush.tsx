'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Coins, Flame, Pause, Play, RotateCcw, Shield, Trophy } from 'lucide-react';
import { Button } from '@genx/ui-kit';
import { playApi, type PlayRunFinishDto } from '../../../lib/play-api';
import { playAudio } from '../../../lib/play-audio';
import { useAuth } from '../../app-providers';
import {
  activateHoverboard,
  createInitialRunnerState,
  steerLane,
  stepRunner,
  triggerJump,
  triggerRoll,
} from './runner-engine';
import { renderRunnerFrame } from './runner-renderer';
import type { RunnerState, RunnerSummary } from './runner-types';
import s from './runner.module.css';

interface HudSnapshot {
  phase: RunnerState['phase'];
  score: number;
  coins: number;
  distance: number;
  multiplier: number;
  hoverboardCharges: number;
  monsterWarning: boolean;
  jetpack: number;
  magnet: number;
  sneakers: number;
  multTimer: number;
  hoverboard: number;
}

export function NeonRailRush({
  onOpenLeaderboard,
  onRunFinished,
}: {
  onOpenLeaderboard: () => void;
  onRunFinished?: () => void;
}) {
  const { user } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<RunnerState>(createInitialRunnerState());
  const runIdRef = useRef<string | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const [hud, setHud] = useState<HudSnapshot>({
    phase: 'READY',
    score: 0,
    coins: 0,
    distance: 0,
    multiplier: 1,
    hoverboardCharges: 1,
    monsterWarning: false,
    jetpack: 0,
    magnet: 0,
    sneakers: 0,
    multTimer: 0,
    hoverboard: 0,
  });
  const [summary, setSummary] = useState<RunnerSummary | null>(null);
  const [serverResult, setServerResult] = useState<PlayRunFinishDto | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submitScore = useCallback(
    async (runSummary: RunnerSummary) => {
      setSubmitting(true);
      try {
        const rid = runIdRef.current ?? crypto.randomUUID();
        const res = await playApi.finishRun({
          runId: rid,
          gameKey: 'NEON_RAIL_RUSH',
          score: runSummary.score,
          coins: runSummary.coins,
          distance: runSummary.distance,
          maxMultiplier: runSummary.maxMultiplier,
          durationMs: runSummary.durationMs,
          ...(user?.username ? { username: user.username } : {}),
          ...(user?.name ? { displayName: user.name } : {}),
          ...(user?.avatarSmallUrl !== undefined ? { avatarUrl: user.avatarSmallUrl } : {}),
        });
        setServerResult(res);
        onRunFinished?.();
      } catch {
        // Keep local summary visible even if offline
      } finally {
        setSubmitting(false);
      }
    },
    [onRunFinished, user?.avatarSmallUrl, user?.name, user?.username],
  );

  const startNewRun = useCallback(() => {
    const fresh = createInitialRunnerState();
    fresh.phase = 'RUNNING';
    stateRef.current = fresh;
    setSummary(null);
    setServerResult(null);
    runIdRef.current = null;
    playAudio.sfxJump();
    void playApi.startRun('NEON_RAIL_RUSH').then((r) => { runIdRef.current = r.runId; }).catch(() => undefined);
  }, []);

  const togglePause = useCallback(() => {
    const st = stateRef.current;
    if (st.phase === 'RUNNING') st.phase = 'PAUSED';
    else if (st.phase === 'PAUSED') st.phase = 'RUNNING';
    setHud((prev) => ({ ...prev, phase: st.phase }));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = stateRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        steerLane(st, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        steerLane(st, 1);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        e.preventDefault();
        if (st.phase === 'READY') startNewRun();
        else triggerJump(st, { onJump: () => playAudio.sfxJump() });
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        triggerRoll(st, { onRoll: () => playAudio.sfxRoll() });
      } else if (e.key === 'Shift' || e.key === 'e' || e.key === 'E') {
        activateHoverboard(st, { onPowerup: () => playAudio.sfxPowerup() });
      } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        if (st.phase === 'RUNNING' || st.phase === 'PAUSED') togglePause();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [startNewRun, togglePause]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudTick = 0;

    const frame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const st = stateRef.current;

      if (st.phase === 'RUNNING') {
        stepRunner(st, dt, {
          onCoin: () => playAudio.sfxCoin(),
          onPowerup: () => playAudio.sfxPowerup(),
          onShieldSave: () => playAudio.sfxShieldSave(),
          onStumble: () => playAudio.sfxCrash(),
          onGameOver: (runSum) => {
            playAudio.sfxCrash();
            setSummary(runSum);
            void submitScore(runSum);
          },
        });
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const tw = Math.max(320, Math.round(rect.width * dpr));
        const th = Math.max(320, Math.round(rect.height * dpr));
        if (canvas.width !== tw || canvas.height !== th) {
          canvas.width = tw;
          canvas.height = th;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          renderRunnerFrame(ctx, rect.width, rect.height, st, now);
        }
      }

      hudTick += 1;
      if (hudTick % 4 === 0 || st.phase !== 'RUNNING') {
        const activeMult = st.baseMultiplier * (st.powerups.multiplier > 0 ? 2 : 1);
        setHud({
          phase: st.phase,
          score: Math.floor(st.score),
          coins: st.coins,
          distance: Math.floor(st.distance),
          multiplier: activeMult,
          hoverboardCharges: st.hoverboardCharges,
          monsterWarning: st.monsterWarning,
          jetpack: Math.ceil(st.powerups.jetpack),
          magnet: Math.ceil(st.powerups.magnet),
          sneakers: Math.ceil(st.powerups.sneakers),
          multTimer: Math.ceil(st.powerups.multiplier),
          hoverboard: Math.ceil(st.powerups.hoverboard),
        });
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [submitScore]);

  return (
    <div className={s.stageWrap}>
      <canvas
        ref={canvasRef}
        className={s.canvas}
        aria-label="Neon Rail Rush 3D endless runner game canvas"
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (!t) return;
          const now = Date.now();
          if (now - lastTapRef.current < 280) {
            activateHoverboard(stateRef.current, { onPowerup: () => playAudio.sfxPowerup() });
          }
          lastTapRef.current = now;
          touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          const start = touchStartRef.current;
          const end = e.changedTouches[0];
          touchStartRef.current = null;
          if (!start || !end) return;
          const dx = end.clientX - start.x;
          const dy = end.clientY - start.y;
          if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
          if (Math.abs(dx) > Math.abs(dy)) steerLane(stateRef.current, dx > 0 ? 1 : -1);
          else if (dy < 0) triggerJump(stateRef.current, { onJump: () => playAudio.sfxJump() });
          else triggerRoll(stateRef.current, { onRoll: () => playAudio.sfxRoll() });
        }}
      />

      {/* Top HUD */}
      <div className={s.hudTop}>
        <div className={s.hudLeft}>
          <div className={s.scorePill}>
            <span className={s.multBadge}>×{hud.multiplier}</span>
            <strong>{hud.score.toLocaleString()}</strong>
          </div>
          <div className={s.coinPill}>
            <Coins size={14} style={{ color: '#facc15' }} aria-hidden="true" />
            <span>{hud.coins}</span>
          </div>
        </div>
        <div className={s.hudRight}>
          {hud.phase === 'RUNNING' && (
            <button
              type="button"
              className={s.shieldBtn}
              disabled={hud.hoverboardCharges <= 0 || hud.hoverboard > 0}
              onClick={() => activateHoverboard(stateRef.current, { onPowerup: () => playAudio.sfxPowerup() })}
              title="Activate Hoverboard Shield (Shift)"
            >
              <Shield size={14} aria-hidden="true" />
              <span>{hud.hoverboard > 0 ? `${hud.hoverboard}s` : `Board (${hud.hoverboardCharges})`}</span>
            </button>
          )}
          {(hud.phase === 'RUNNING' || hud.phase === 'PAUSED') && (
            <button type="button" className={s.pauseBtn} onClick={togglePause} aria-label={hud.phase === 'PAUSED' ? 'Resume run' : 'Pause run'}>
              {hud.phase === 'PAUSED' ? <Play size={15} /> : <Pause size={15} />}
            </button>
          )}
        </div>
      </div>

      {/* Active Powerups & Monster Alert */}
      <div className={s.powerupRow}>
        {hud.jetpack > 0 && <span className={s.pwrChip}>🚀 Jetpack {hud.jetpack}s</span>}
        {hud.magnet > 0 && <span className={s.pwrChip}>🧲 Magnet {hud.magnet}s</span>}
        {hud.sneakers > 0 && <span className={s.pwrChip}>⚡ Sneakers {hud.sneakers}s</span>}
        {hud.multTimer > 0 && <span className={s.pwrChip}>2× Boost {hud.multTimer}s</span>}
        {hud.monsterWarning && hud.phase === 'RUNNING' && (
          <span className={s.dangerChip}>
            <Flame size={13} aria-hidden="true" /> Monster right behind you!
          </span>
        )}
      </div>

      {/* Start Overlay */}
      {hud.phase === 'READY' && (
        <div className={s.overlay}>
          <div className={s.modalCard}>
            <span className={s.kicker}>3D ENDLESS RAIL RUNNER</span>
            <h2 className={s.cardTitle}>Neon Rail Rush</h2>
            <p className={s.cardDesc}>
              Dodge oncoming trains, grab coins &amp; jetpacks, climb ramps, and outrun the Track Monster!
            </p>
            <div className={s.controlsHint}>
              <span>← → / A D: Switch Lanes</span>
              <span>↑ / Space: Jump</span>
              <span>↓ / S: Roll</span>
              <span>Shift: Hoverboard</span>
            </div>
            <Button type="button" size="lg" onClick={startNewRun}>
              <Play size={16} aria-hidden="true" /> Start Run
            </Button>
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {hud.phase === 'PAUSED' && (
        <div className={s.overlay}>
          <div className={s.modalCard}>
            <h2 className={s.cardTitle}>Run Paused</h2>
            <div className={s.actionRow}>
              <Button type="button" onClick={togglePause}><Play size={15} /> Resume</Button>
              <Button type="button" variant="secondary" onClick={startNewRun}><RotateCcw size={15} /> Restart</Button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Summary */}
      {hud.phase === 'OVER' && summary && (
        <div className={s.overlay}>
          <div className={s.modalCard}>
            <span className={s.overKicker}>{summary.cause}</span>
            <h2 className={s.cardTitle}>Run Complete</h2>
            {serverResult?.isNewBest && (
              <span className={s.bestBadge}><Award size={13} /> NEW WEEKLY BEST!</span>
            )}
            <div className={s.statsGrid}>
              <div className={s.statBox}>
                <span>Total Score</span>
                <strong>{summary.score.toLocaleString()}</strong>
              </div>
              <div className={s.statBox}>
                <span>Coins</span>
                <strong>{summary.coins.toLocaleString()}</strong>
              </div>
              <div className={s.statBox}>
                <span>Distance</span>
                <strong>{summary.distance.toLocaleString()}m</strong>
              </div>
              <div className={s.statBox}>
                <span>Weekly Rank</span>
                <strong>
                  {submitting
                    ? 'Saving…'
                    : serverResult
                      ? `#${serverResult.weeklyRank} · ${serverResult.tier}`
                      : `×${summary.maxMultiplier} max`}
                </strong>
              </div>
            </div>
            <div className={s.actionRow}>
              <Button type="button" onClick={startNewRun}><RotateCcw size={15} /> Play Again</Button>
              <Button type="button" variant="secondary" onClick={onOpenLeaderboard}><Trophy size={15} /> Weekly Rankings</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
