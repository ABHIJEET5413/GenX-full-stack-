'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Coins, Layers, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { Button } from '@genx/ui-kit';
import { useAuth } from '../../../app-providers';
import { playApi, type PlayRunFinishDto, type PlayRunStartDto } from '../../../../lib/play-api';
import { playAudio, type PlayAudioSettings } from '../../../../lib/play-audio';
import { finalizePlayRun, loadLocalWeeklyBest } from '../../../../lib/play-run-tracker';
import { GameStageShell, type GameControlHint, type GameStagePhase } from '../../game-stage-shell';
import s from '../../runner/runner.module.css';
import { ApexTowerScene } from './apex-tower-scene';

const CONTROLS: GameControlHint[] = [
  { keys: 'Space / Click / Tap', action: 'Drop moving slab onto tower' },
  { keys: 'Perfect Alignment', action: 'Build combo multiplier & widen block' },
  { keys: 'Esc', action: 'Pause / resume game' },
];

export function ApexTower3D({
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
  const sceneRef = useRef<ApexTowerScene | null>(null);
  const phaseRef = useRef<GameStagePhase>('READY');
  const startTsRef = useRef(0);
  const runStartPromiseRef = useRef<Promise<PlayRunStartDto | null> | null>(null);
  const bestScoreRef = useRef(loadLocalWeeklyBest('APEX_TOWER_3D', user?.id, initialBest));
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    bestScoreRef.current = loadLocalWeeklyBest('APEX_TOWER_3D', user?.id, Math.max(bestScoreRef.current, initialBest));
  }, [initialBest, user?.id]);

  const [phase, setPhase] = useState<GameStagePhase>('READY');
  const [countdownNum, setCountdownNum] = useState(0);
  const [fps, setFps] = useState(60);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [floors, setFloors] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(1);
  const [personalBest, setPersonalBest] = useState(() => bestScoreRef.current);
  const [isNewBest, setIsNewBest] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [perfectFlash, setPerfectFlash] = useState<string | null>(null);
  const [serverSummary, setServerSummary] = useState<PlayRunFinishDto | null>(null);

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

  const finishTowerRun = useCallback(
    async (finalScore: number, finalCoins: number, finalFloors: number, bestStreak: number) => {
      syncPhase('OVER');
      playAudio.sfxCrash();
      const durationMs = Math.max(800, Math.round(performance.now() - startTsRef.current));
      const outcome = await finalizePlayRun({
        gameKey: 'APEX_TOWER_3D',
        userId: user?.id,
        previousBest: bestScoreRef.current,
        startPromise: runStartPromiseRef.current,
        score: finalScore,
        coins: finalCoins,
        distance: finalFloors,
        maxMultiplier: Math.max(1, bestStreak),
        durationMs,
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

  const startRun = useCallback(() => {
    clearCountdown();
    sceneRef.current?.reset(true);
    setScore(0);
    setCoins(0);
    setFloors(0);
    setStreak(0);
    setMaxStreak(1);
    setIsNewBest(false);
    setSaveError(null);
    setServerSummary(null);
    startTsRef.current = performance.now();
    syncPhase('PLAYING');
    playAudio.sfxPowerup();
    runStartPromiseRef.current = playApi.startRun('APEX_TOWER_3D').catch(() => null);
  }, [clearCountdown, syncPhase]);

  const handleDrop = useCallback(() => {
    if (phaseRef.current !== 'PLAYING' || !sceneRef.current) return;
    const res = sceneRef.current.drop();
    if (res.missed) {
      void finishTowerRun(score, coins, floors, maxStreak);
      return;
    }
    const nextScore = score + res.scoreDelta;
    const nextCoins = coins + res.coinsDelta;
    const nextMax = Math.max(maxStreak, res.streak + 1);
    setScore(nextScore);
    setCoins(nextCoins);
    setFloors(res.level);
    setStreak(res.streak);
    setMaxStreak(nextMax);
    playAudio.sfxStackDrop(res.perfect ? res.streak + 2 : 0);
    if (res.perfect) {
      setPerfectFlash(`PERFECT ×${res.streak}!`);
      setTimeout(() => setPerfectFlash(null), 650);
    }
  }, [coins, finishTowerRun, floors, maxStreak, score]);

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
      if (n > 0) {
        setCountdownNum(n);
        playAudio.sfxCountdown(false);
      } else {
        clearCountdown();
        setCountdownNum(0);
        playAudio.sfxCountdown(true);
        syncPhase('PLAYING');
      }
    }, 650);
  }, [clearCountdown, syncPhase]);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    const scene = new ApexTowerScene(host);
    sceneRef.current = scene;
    const onResize = () => scene.resize();
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastTs = performance.now();
    let frameCount = 0;
    let fpsAcc = 0;
    const loop = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      scene.render(dt, phaseRef.current === 'PLAYING');
      frameCount += 1;
      fpsAcc += dt;
      if (fpsAcc >= 0.5) {
        setFps(Math.min(120, Math.round(frameCount / fpsAcc)));
        frameCount = 0;
        fpsAcc = 0;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => {
      clearCountdown();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      scene.dispose();
      sceneRef.current = null;
    };
  }, [clearCountdown]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') {
        if (phaseRef.current === 'PLAYING') {
          e.preventDefault();
          handleDrop();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleDrop]);

  return (
    <GameStageShell
      title="Apex Tower 3D"
      subtitle="3D Precision Skyscraper Stacker"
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
                  <span className={s.multBadge}>×{Math.max(1, streak + 1)}</span>
                  <span className={s.scoreValue}>{score.toLocaleString()}</span>
                </div>
                <div className={s.subMetrics}>
                  <span className={s.metricPill}><Layers size={14} /> Floor {floors}</span>
                  <span className={`${s.metricPill} ${s.coinPill}`}><Coins size={14} /> {coins}</span>
                </div>
              </div>
            </div>
            {perfectFlash && <div className={s.tutorialPill}>{perfectFlash}</div>}
          </div>
        ) : null
      }
      readyOverlay={
        <div className={s.overlayCenter}>
          <div className={s.titleCard}>
            <span className={s.eyebrow}>3D Skill Stacker · Quick Session</span>
            <h1 className={s.heroTitle}>Apex Tower 3D</h1>
            <p className={s.heroSub}>
              Click, tap, or press Space to drop gliding monolith slabs onto the tower. Chain Perfect alignments for massive combos and width boosts!
            </p>
            <div className={s.actionRow}>
              <Button type="button" size="lg" onClick={startRun}><Play size={16} /> Start Stacking</Button>
              <Button type="button" variant="secondary" onClick={onExit}>Back to Hub</Button>
            </div>
          </div>
        </div>
      }
      gameOverOverlay={
        <div className={s.overlayCenter} role="dialog" aria-modal="true" aria-label="Apex Tower results">
          <div className={s.titleCard}>
            <span className={s.eyebrow} style={{ color: '#fbbf24' }}>Tower Complete</span>
            <h2 className={s.heroTitle}>{floors} Floors Tall!</h2>
            {isNewBest && (
              <span className={s.newBestBadge}><Sparkles size={14} /> NEW WEEKLY BEST!</span>
            )}
            <div className={s.statsGrid}>
              <div className={s.statTile}><span className={s.statLabel}>Score</span><span className={s.statNum}>{score.toLocaleString()}</span></div>
              <div className={s.statTile}><span className={s.statLabel}>Coins</span><span className={s.statNum} style={{ color: '#fde047' }}>{coins}</span></div>
              <div className={s.statTile}><span className={s.statLabel}>Max Combo</span><span className={s.statNum}>×{maxStreak}</span></div>
              <div className={s.statTile}><span className={s.statLabel}>Personal Best</span><span className={s.statNum} style={{ color: '#38bdf8' }}>{Math.max(personalBest, serverSummary?.personalBest ?? 0, score).toLocaleString()}</span></div>
            </div>
            {serverSummary && (
              <div className={s.metricPill} style={{ justifySelf: 'center' }}>
                <Trophy size={14} /> Weekly Rank #{serverSummary.weeklyRank} · {serverSummary.tier}
              </div>
            )}
            {saveError && <span style={{ fontSize: '0.76rem', color: '#fca5a5' }}>{saveError}</span>}
            <div className={s.actionRow}>
              <Button type="button" size="lg" onClick={startRun}><RotateCcw size={15} /> Stack Again</Button>
              <Button type="button" variant="secondary" onClick={onExit}>Exit to Hub</Button>
            </div>
          </div>
        </div>
      }
    >
      <div className={s.runnerStage} onPointerDown={handleDrop}>
        <div ref={mountRef} className={s.webglMount} />
      </div>
    </GameStageShell>
  );
}

export default ApexTower3D;
