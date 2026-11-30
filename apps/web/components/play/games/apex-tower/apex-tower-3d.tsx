'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Trophy } from 'lucide-react';
import { Button } from '@genx/ui-kit';
import { useAuth } from '../../../app-providers';
import {
  playApi,
  type PlayLeaderboardResponse,
  type PlayRunFinishDto,
  type PlayRunStartDto,
} from '../../../../lib/play-api';
import { playAudio, type PlayAudioSettings } from '../../../../lib/play-audio';
import { finalizePlayRun, loadLocalWeeklyBest } from '../../../../lib/play-run-tracker';
import { GameStageShell, type GameControlHint, type GameStagePhase } from '../../game-stage-shell';
import { ApexTowerScene } from './apex-tower-scene';
import { TowerAudioEngine } from './tower-audio';
import {
  TowerGameOverOverlay,
  TowerHudOverlay,
  TowerLeaderboardModal,
  TowerStartOverlay,
  type CalloutBadge,
} from './tower-overlays';
import type { TowerFailReason } from './tower-types';
import s from './apex-tower-3d.module.css';

const CONTROLS: GameControlHint[] = [
  { keys: 'Tap / Click / Space', action: 'Release hanging block from crane' },
  { keys: 'Center Drops', action: 'Stabilize tower sway & earn streak chimes' },
  { keys: 'Esc', action: 'Pause or resume run' },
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
  const audioRef = useRef<TowerAudioEngine | null>(null);
  const phaseRef = useRef<GameStagePhase>('READY');
  const startTsRef = useRef(0);
  const runStartPromiseRef = useRef<Promise<PlayRunStartDto | null> | null>(null);
  const bestScoreRef = useRef(loadLocalWeeklyBest('APEX_TOWER_3D', user?.id, initialBest));
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const calloutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [phase, setPhase] = useState<GameStagePhase>('READY');
  const [countdownNum, setCountdownNum] = useState(0);
  const [fps, setFps] = useState(60);
  const [blocksPlaced, setBlocksPlaced] = useState(0);
  const [instability, setInstability] = useState(0);
  const [leanSign, setLeanSign] = useState(0);
  const [failReason, setFailReason] = useState<TowerFailReason | null>(null);
  const [callout, setCallout] = useState<CalloutBadge | null>(null);
  const [personalBest, setPersonalBest] = useState(() => bestScoreRef.current);
  const [isNewBest, setIsNewBest] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [serverSummary, setServerSummary] = useState<PlayRunFinishDto | null>(null);
  const [leaderboard, setLeaderboard] = useState<PlayLeaderboardResponse | null>(null);
  const [lbLoading, setLbLoading] = useState(false);
  const [lbOpen, setLbOpen] = useState(false);

  const isMuted = !settings.sfxEnabled && !settings.musicEnabled;

  useEffect(() => {
    const merged = loadLocalWeeklyBest('APEX_TOWER_3D', user?.id, Math.max(bestScoreRef.current, initialBest));
    bestScoreRef.current = merged;
    setPersonalBest(merged);
  }, [initialBest, user?.id]);

  useEffect(() => {
    audioRef.current?.configure({ muted: !settings.sfxEnabled, volume: settings.sfxVolume, hapticsEnabled: settings.sfxEnabled });
    sceneRef.current?.setQuality(settings.quality === 'AUTO' ? 'HIGH' : settings.quality);
  }, [settings.quality, settings.sfxEnabled, settings.sfxVolume]);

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

  const showCallout = useCallback((text: string, tone: CalloutBadge['tone']) => {
    if (calloutTimerRef.current) clearTimeout(calloutTimerRef.current);
    setCallout({ text, tone });
    calloutTimerRef.current = setTimeout(() => setCallout(null), 900);
  }, []);

  const refreshLeaderboard = useCallback(async () => {
    setLbLoading(true);
    try {
      const res = await playApi.leaderboard('APEX_TOWER_3D', undefined, 20);
      setLeaderboard(res);
      if (res.myStanding && res.myStanding.bestScore > bestScoreRef.current) {
        bestScoreRef.current = res.myStanding.bestScore;
        setPersonalBest(res.myStanding.bestScore);
      }
    } catch {
      // Keep last known leaderboard on transient offline error
    } finally {
      setLbLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshLeaderboard();
  }, [refreshLeaderboard]);

  const handleRunEnd = useCallback(
    async (info: { blocksPlaced: number; maxStreak: number; perfectCount: number; reason: TowerFailReason }) => {
      syncPhase('OVER');
      setBlocksPlaced(info.blocksPlaced);
      setFailReason(info.reason);
      audioRef.current?.playGameOver();

      const durationMs = Math.max(800, Math.round(performance.now() - startTsRef.current));
      const outcome = await finalizePlayRun({
        gameKey: 'APEX_TOWER_3D',
        userId: user?.id,
        previousBest: bestScoreRef.current,
        startPromise: runStartPromiseRef.current,
        score: info.blocksPlaced,
        coins: info.perfectCount,
        distance: info.blocksPlaced,
        maxMultiplier: Math.max(1, info.maxStreak),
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
      void refreshLeaderboard();
    },
    [onRunFinished, refreshLeaderboard, syncPhase, user?.avatarSmallUrl, user?.id, user?.name, user?.username],
  );

  const handleRunEndRef = useRef(handleRunEnd);
  handleRunEndRef.current = handleRunEnd;

  const startRun = useCallback(() => {
    clearCountdown();
    setLbOpen(false);
    sceneRef.current?.reset(true);
    setBlocksPlaced(0);
    setInstability(0);
    setLeanSign(0);
    setFailReason(null);
    setCallout(null);
    setIsNewBest(false);
    setSaveError(null);
    setServerSummary(null);
    startTsRef.current = performance.now();
    syncPhase('PLAYING');
    audioRef.current?.playRelease();
    runStartPromiseRef.current = playApi.startRun('APEX_TOWER_3D').catch(() => null);
  }, [clearCountdown, syncPhase]);

  const handleDrop = useCallback(() => {
    if (phaseRef.current !== 'PLAYING' || lbOpen) return;
    sceneRef.current?.releaseBlock();
  }, [lbOpen]);

  const handlePause = useCallback(() => {
    clearCountdown();
    if (phaseRef.current === 'PLAYING') syncPhase('PAUSED');
  }, [clearCountdown, syncPhase]);

  const handleResume = useCallback(() => {
    clearCountdown();
    if (phaseRef.current !== 'PAUSED') return;
    setLbOpen(false);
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
    }, 600);
  }, [clearCountdown, syncPhase]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    onChangeSettings({ ...settings, musicEnabled: !nextMuted, sfxEnabled: !nextMuted });
  }, [isMuted, onChangeSettings, settings]);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    const audio = new TowerAudioEngine();
    audio.configure({
      muted: !settings.sfxEnabled,
      volume: settings.sfxVolume,
      hapticsEnabled: settings.sfxEnabled,
    });
    audioRef.current = audio;

    const scene = new ApexTowerScene(host, {
      onRelease: () => audio.playRelease(),
      onLand: (info) => {
        audio.playLand(info.quality, info.streak);
        setBlocksPlaced(info.floor);
        setInstability(info.instability);
        if (info.quality === 'PERFECT') {
          showCallout(info.streak > 1 ? `PERFECT ×${info.streak}!` : 'PERFECT!', 'GOLD');
        } else if (info.quality === 'SAVED') {
          showCallout('BALANCE SAVED!', 'SAVED');
        } else if (info.quality === 'RISKY' || info.instability >= 0.65) {
          showCallout('WOBBLING!', 'WARN');
        }
      },
      onWobbleCreak: (intensity) => audio.playCreak(intensity),
      onCollapseStart: (info) => {
        audio.playCollapseStart();
        setFailReason(info.reason);
        showCallout(info.reason === 'COLLAPSED' ? 'TIMBER!' : 'SLIPPED!', 'WARN');
      },
      onDebrisImpact: (strength) => audio.playDebrisImpact(strength),
      onRunEnd: (info) => void handleRunEndRef.current(info),
    });
    sceneRef.current = scene;

    const onResize = () => scene.resize();
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastTs = performance.now();
    let frames = 0;
    let fpsAcc = 0;
    let hudAcc = 0;

    const loop = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      const shouldSim = phaseRef.current === 'PLAYING' || phaseRef.current === 'READY';
      scene.render(dt, shouldSim);

      frames += 1;
      fpsAcc += dt;
      hudAcc += dt;
      if (hudAcc >= 0.1 && phaseRef.current === 'PLAYING') {
        hudAcc = 0;
        const snap = scene.getHudSnapshot();
        setInstability(snap.instability);
        setLeanSign(snap.leanSign);
      }
      if (fpsAcc >= 0.5) {
        const curFps = Math.min(120, Math.round(frames / fpsAcc));
        setFps(curFps);
        frames = 0;
        fpsAcc = 0;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      clearCountdown();
      if (calloutTimerRef.current) clearTimeout(calloutTimerRef.current);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      scene.dispose();
      audio.dispose();
      sceneRef.current = null;
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearCountdown, showCallout]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') && phaseRef.current === 'PLAYING' && !lbOpen) {
        e.preventDefault();
        handleDrop();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleDrop, lbOpen]);

  return (
    <GameStageShell
      title="Apex Tower 3D"
      subtitle="3D Crane Tower Stacker"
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
      extraPauseButton={
        <Button type="button" variant="secondary" onClick={() => setLbOpen(true)}>
          <Trophy size={14} aria-hidden="true" /> Leaderboard
        </Button>
      }
      hudOverlay={
        phase === 'PLAYING' ? (
          <TowerHudOverlay
            blocksPlaced={blocksPlaced}
            personalBest={personalBest}
            instability={instability}
            leanSign={leanSign}
            callout={callout}
          />
        ) : null
      }
      readyOverlay={
        <TowerStartOverlay
          personalBest={personalBest}
          myRank={leaderboard?.myStanding?.rank ?? null}
          muted={isMuted}
          onToggleMute={toggleMute}
          onStart={startRun}
          onOpenLeaderboard={() => {
            setLbOpen(true);
            void refreshLeaderboard();
          }}
          onExit={onExit}
        />
      }
      gameOverOverlay={
        <TowerGameOverOverlay
          blocksPlaced={blocksPlaced}
          personalBest={personalBest}
          isNewBest={isNewBest}
          failReason={failReason}
          serverSummary={serverSummary}
          saveError={saveError}
          leaderboard={leaderboard}
          leaderboardLoading={lbLoading}
          currentUserId={user?.id}
          onRestart={startRun}
          onOpenLeaderboard={() => {
            setLbOpen(true);
            void refreshLeaderboard();
          }}
          onExit={onExit}
        />
      }
    >
      <div className={s.stageCanvas} onPointerDown={handleDrop}>
        <div ref={mountRef} className={s.webglHost} />
      </div>

      {lbOpen && (
        <TowerLeaderboardModal
          leaderboard={leaderboard}
          loading={lbLoading}
          personalBest={personalBest}
          currentUserId={user?.id}
          onRefresh={() => void refreshLeaderboard()}
          onClose={() => setLbOpen(false)}
        />
      )}
    </GameStageShell>
  );
}

export default ApexTower3D;
