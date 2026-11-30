'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Coins, Heart, Play, RotateCcw, Sparkles, Trophy, Zap } from 'lucide-react';
import { Button } from '@genx/ui-kit';
import { useAuth } from '../../../app-providers';
import { playApi, type PlayRunFinishDto, type PlayRunStartDto } from '../../../../lib/play-api';
import { playAudio, type PlayAudioSettings } from '../../../../lib/play-audio';
import { finalizePlayRun, loadLocalWeeklyBest } from '../../../../lib/play-run-tracker';
import { GameStageShell, type GameControlHint, type GameStagePhase } from '../../game-stage-shell';
import s from '../../runner/runner.module.css';
import { createVoidState, stepVoidState, triggerNovaBomb, type VoidState } from './void-strikers-engine';
import { drawVoidScene } from './void-strikers-renderer';

const CONTROLS: GameControlHint[] = [
  { keys: 'Mouse / Touch Drag', action: 'Pilot Starfighter smoothly' },
  { keys: 'WASD / Arrows', action: 'Keyboard flight control' },
  { keys: 'Shift / Space', action: 'Trigger Nova Shockwave Bomb' },
  { keys: 'Esc', action: 'Pause / resume battle' },
];

export function VoidStrikers({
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<VoidState | null>(null);
  const phaseRef = useRef<GameStagePhase>('READY');
  const keysRef = useRef({ left: false, right: false, up: false, down: false });
  const runStartPromiseRef = useRef<Promise<PlayRunStartDto | null> | null>(null);
  const bestScoreRef = useRef(loadLocalWeeklyBest('VOID_STRIKERS', user?.id, initialBest));
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    bestScoreRef.current = loadLocalWeeklyBest('VOID_STRIKERS', user?.id, Math.max(bestScoreRef.current, initialBest));
  }, [initialBest, user?.id]);

  const [phase, setPhase] = useState<GameStagePhase>('READY');
  const [countdownNum, setCountdownNum] = useState(0);
  const [fps, setFps] = useState(60);
  const [hud, setHud] = useState({ score: 0, coins: 0, wave: 1, hp: 4, nova: 1, weapon: 1, kills: 0 });
  const [personalBest, setPersonalBest] = useState(() => bestScoreRef.current);
  const [isNewBest, setIsNewBest] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [serverSummary, setServerSummary] = useState<PlayRunFinishDto | null>(null);
  const submitScoreRef = useRef<(st: VoidState) => Promise<void>>(async () => undefined);

  const syncPhase = useCallback((p: GameStagePhase) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  const clearCountdown = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  const submitScore = useCallback(
    async (st: VoidState) => {
      syncPhase('OVER');
      playAudio.sfxCrash();
      const outcome = await finalizePlayRun({
        gameKey: 'VOID_STRIKERS',
        userId: user?.id,
        previousBest: bestScoreRef.current,
        startPromise: runStartPromiseRef.current,
        score: Math.floor(st.score),
        coins: st.coins,
        distance: st.wave,
        maxMultiplier: st.weaponLvl,
        durationMs: Math.max(800, Math.round(st.elapsedMs)),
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
      if (outcome.summary) onRunFinished?.();
    },
    [onRunFinished, syncPhase, user?.avatarSmallUrl, user?.id, user?.name, user?.username],
  );
  submitScoreRef.current = submitScore;

  const startRun = useCallback(() => {
    clearCountdown();
    const w = canvasRef.current?.clientWidth || window.innerWidth;
    const h = canvasRef.current?.clientHeight || window.innerHeight;
    stateRef.current = createVoidState(w, h);
    setServerSummary(null);
    setIsNewBest(false);
    setSaveError(null);
    syncPhase('PLAYING');
    playAudio.sfxPowerup();
    runStartPromiseRef.current = playApi.startRun('VOID_STRIKERS').catch(() => null);
  }, [clearCountdown, syncPhase]);

  const handlePause = useCallback(() => {
    clearCountdown();
    if (phaseRef.current === 'PLAYING') syncPhase('PAUSED');
  }, [clearCountdown, syncPhase]);

  const handleResume = useCallback(() => {
    clearCountdown();
    if (phaseRef.current !== 'PAUSED') return;
    syncPhase('COUNTDOWN');
    let n = 3;
    setCountdownNum(n);
    playAudio.sfxCountdown(false);
    countdownRef.current = setInterval(() => {
      n -= 1;
      if (n > 0) { setCountdownNum(n); playAudio.sfxCountdown(false); }
      else { clearCountdown(); setCountdownNum(0); playAudio.sfxCountdown(true); syncPhase('PLAYING'); }
    }, 650);
  }, [clearCountdown, syncPhase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!stateRef.current) stateRef.current = createVoidState(w, h);
      else { stateRef.current.w = w; stateRef.current.h = h; }
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTs = performance.now();
    let hudAcc = 0;
    let frames = 0;
    let fpsAcc = 0;

    const loop = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      const st = stateRef.current;
      if (st) {
        if (phaseRef.current === 'PLAYING') {
          stepVoidState(st, dt, keysRef.current, {
            onLaser: () => playAudio.sfxLaser(),
            onExplosion: () => playAudio.sfxExplosion(),
            onPickup: () => playAudio.sfxCoin(st.weaponLvl),
            onHit: () => playAudio.sfxStumble(),
            onGameOver: () => void submitScoreRef.current(st),
          });
        }
        drawVoidScene(ctx, st);
        hudAcc += dt;
        if (hudAcc >= 0.1) {
          hudAcc = 0;
          setHud({ score: Math.floor(st.score), coins: st.coins, wave: st.wave, hp: st.hp, nova: st.novaCharges, weapon: st.weaponLvl, kills: st.kills });
        }
      }
      frames += 1;
      fpsAcc += dt;
      if (fpsAcc >= 0.5) {
        setFps(Math.min(120, Math.round(frames / fpsAcc)));
        frames = 0;
        fpsAcc = 0;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      clearCountdown();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [clearCountdown]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysRef.current.up = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysRef.current.down = true;
      if ((e.key === 'Shift' || e.key === ' ') && phaseRef.current === 'PLAYING' && stateRef.current) {
        e.preventDefault();
        triggerNovaBomb(stateRef.current, { onExplosion: () => playAudio.sfxExplosion() });
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysRef.current.up = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysRef.current.down = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (phaseRef.current !== 'PLAYING' || !stateRef.current) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    stateRef.current.targetX = e.clientX - rect.left;
    stateRef.current.targetY = e.clientY - rect.top;
  };

  return (
    <GameStageShell
      title="Void Strikers"
      subtitle="Neon Starfighter Wave Survival"
      phase={phase}
      countdownNum={countdownNum}
      fps={fps}
      controlsHint={CONTROLS}
      settings={settings}
      onChangeSettings={onChangeSettings}
      onPause={handlePause}
      onResume={handleResume}
      onRestart={startRun}
      onExit={onExit}
      hudOverlay={
        phase === 'PLAYING' ? (
          <div className={s.hudLayer}>
            <div className={s.hudTopRow}>
              <div className={s.scoreCluster}>
                <div className={s.scorePlate}>
                  <span className={s.multBadge}>WAVE {hud.wave}</span>
                  <span className={s.scoreValue}>{hud.score.toLocaleString()}</span>
                </div>
                <div className={s.subMetrics}>
                  <span className={s.metricPill} style={{ color: '#fb7185' }}><Heart size={13} /> {hud.hp}/4</span>
                  <span className={`${s.metricPill} ${s.coinPill}`}><Coins size={13} /> {hud.coins}</span>
                  <span className={s.metricPill}>Weapon Lv.{hud.weapon}</span>
                </div>
              </div>
            </div>
            <div className={s.hudBottomRow}>
              <button
                type="button"
                className={s.boardBtn}
                disabled={hud.nova <= 0}
                onClick={() => stateRef.current && triggerNovaBomb(stateRef.current, { onExplosion: () => playAudio.sfxExplosion() })}
              >
                <Zap size={15} /> Nova Bomb ({hud.nova}) · Shift
              </button>
            </div>
          </div>
        ) : null
      }
      readyOverlay={
        <div className={s.overlayCenter}>
          <div className={s.titleCard}>
            <span className={s.eyebrow}>Neon Arcade Shooter · Boss Waves</span>
            <h1 className={s.heroTitle}>Void Strikers</h1>
            <p className={s.heroSub}>
              Steer with mouse, touch, or WASD. Auto-fire plasma cannons, collect Weapon Upgrades &amp; Shields, and obliterate Dreadnought bosses!
            </p>
            <div className={s.actionRow}>
              <Button type="button" size="lg" onClick={startRun}><Play size={16} /> Launch Sortie</Button>
              <Button type="button" variant="secondary" onClick={onExit}>Back to Hub</Button>
            </div>
          </div>
        </div>
      }
      gameOverOverlay={
        <div className={s.overlayCenter} role="dialog" aria-modal="true" aria-label="Void Strikers results">
          <div className={s.titleCard}>
            <span className={s.eyebrow} style={{ color: '#fb7185' }}>Ship Destroyed</span>
            <h2 className={s.heroTitle}>Wave {hud.wave} Reached</h2>
            {isNewBest && <span className={s.newBestBadge}><Sparkles size={14} /> NEW WEEKLY BEST!</span>}
            <div className={s.statsGrid}>
              <div className={s.statTile}><span className={s.statLabel}>Score</span><span className={s.statNum}>{hud.score.toLocaleString()}</span></div>
              <div className={s.statTile}><span className={s.statLabel}>Hostiles Down</span><span className={s.statNum}>{hud.kills}</span></div>
              <div className={s.statTile}><span className={s.statLabel}>Coins</span><span className={s.statNum} style={{ color: '#fde047' }}>{hud.coins}</span></div>
              <div className={s.statTile}><span className={s.statLabel}>Personal Best</span><span className={s.statNum} style={{ color: '#38bdf8' }}>{Math.max(personalBest, serverSummary?.personalBest ?? 0, hud.score).toLocaleString()}</span></div>
            </div>
            {serverSummary && (
              <div className={s.metricPill} style={{ justifySelf: 'center' }}><Trophy size={14} /> Weekly Rank #{serverSummary.weeklyRank} · {serverSummary.tier}</div>
            )}
            {saveError && <span style={{ fontSize: '0.76rem', color: '#fca5a5' }}>{saveError}</span>}
            <div className={s.actionRow}>
              <Button type="button" size="lg" onClick={startRun}><RotateCcw size={15} /> Fly Again</Button>
              <Button type="button" variant="secondary" onClick={onExit}>Exit to Hub</Button>
            </div>
          </div>
        </div>
      }
    >
      <canvas ref={canvasRef} className={s.webglMount} onPointerMove={handlePointerMove} onPointerDown={handlePointerMove} />
    </GameStageShell>
  );
}

export default VoidStrikers;
