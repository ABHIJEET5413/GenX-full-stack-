'use client';

import { Coins, Flame, Play, RotateCcw, Shield, Sparkles, Trophy, Zap } from 'lucide-react';
import { Button } from '@genx/ui-kit';
import type { PlayRunFinishDto } from '../../../lib/play-api';
import { THEME_LABELS, type ActivePowerups, type RunnerResult, type RunnerThemeId } from './runner-types';
import s from './runner.module.css';

export interface RunnerHudSnapshot {
  score: number;
  coins: number;
  distance: number;
  multiplier: number;
  speedRatio: number;
  monsterWarning: boolean;
  hoverboardCharges: number;
  powerups: ActivePowerups;
  theme: RunnerThemeId;
}

export function RunnerHudOverlay({
  hud,
  themeBanner,
  tutorialStep,
  onUseHoverboard,
}: {
  hud: RunnerHudSnapshot;
  themeBanner: string | null;
  tutorialStep: string | null;
  onUseHoverboard: () => void;
}) {
  const activePowerupList = [
    { key: 'jetpack', label: 'Jetpack', left: hud.powerups.jetpack, max: 8 },
    { key: 'magnet', label: 'Coin Magnet', left: hud.powerups.magnet, max: 12 },
    { key: 'sneakers', label: 'Super Jump', left: hud.powerups.sneakers, max: 11 },
    { key: 'multiplier', label: '2× Score', left: hud.powerups.multiplier, max: 12 },
    { key: 'hoverboard', label: 'Hoverboard', left: hud.powerups.hoverboard, max: 12 },
  ].filter((p) => p.left > 0.05);

  return (
    <>
      <div
        className={s.speedLines}
        style={{ opacity: hud.powerups.jetpack > 0 ? 0.92 : hud.speedRatio > 0.35 ? (hud.speedRatio - 0.35) * 0.95 : 0 }}
      />
      {hud.monsterWarning && <div className={s.dangerVignette} />}
      {hud.powerups.jetpack > 0 && <div className={s.jetpackVignette} />}

      {themeBanner && (
        <div className={s.themeBanner} role="status">
          <strong style={{ fontSize: '0.84rem', color: '#38bdf8' }}>{themeBanner}</strong>
        </div>
      )}

      {tutorialStep && <div className={s.tutorialPill}>{tutorialStep}</div>}

      <div className={s.hudLayer}>
        <div className={s.hudTopRow}>
          <div className={s.scoreCluster}>
            <div className={s.scorePlate}>
              <span className={s.multBadge}>×{hud.multiplier}</span>
              <span className={s.scoreValue}>{hud.score.toLocaleString()}</span>
            </div>
            <div className={s.subMetrics}>
              <span className={`${s.metricPill} ${s.coinPill}`}>
                <Coins size={14} aria-hidden="true" /> {hud.coins}
              </span>
              <span className={s.metricPill}>{hud.distance} m</span>
              <span className={s.metricPill}>{THEME_LABELS[hud.theme].name}</span>
              {hud.monsterWarning && (
                <span className={`${s.metricPill} ${s.monsterPill}`}>
                  <Flame size={14} aria-hidden="true" /> Shadow Beast right behind you!
                </span>
              )}
            </div>
          </div>

          <div className={s.powerupRack}>
            {activePowerupList.map((p) => (
              <div key={p.key} className={s.powerupCard}>
                <div className={s.powerupHeader}>
                  <span>{p.label}</span>
                  <span>{p.left.toFixed(1)}s</span>
                </div>
                <div className={s.powerupBarTrack}>
                  <div className={s.powerupBarFill} style={{ width: `${Math.min(100, (p.left / p.max) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={s.hudBottomRow}>
          <button
            type="button"
            className={s.boardBtn}
            disabled={hud.hoverboardCharges <= 0 || hud.powerups.hoverboard > 0}
            onClick={onUseHoverboard}
          >
            <Shield size={15} aria-hidden="true" />
            <span>Hoverboard ({hud.hoverboardCharges}) · Shift</span>
          </button>
        </div>
      </div>
    </>
  );
}

export function RunnerReadyOverlay({ onStart, onExit }: { onStart: () => void; onExit: () => void }) {
  return (
    <div className={s.overlayCenter}>
      <div className={s.titleCard}>
        <span className={s.eyebrow}>3D Endless Rail Runner · Flagship</span>
        <h1 className={s.heroTitle}>Neon Rail Rush</h1>
        <p className={s.heroSub}>
          Outrun the Shadow Beast across 3 dynamic worlds — climb ramps onto train rooftops, grab jetpacks &amp; magnets, and climb the Weekly Rankings.
        </p>
        <div className={s.controlsRow}>
          <span className={s.keyChip}>← → / A D Switch</span>
          <span className={s.keyChip}>↑ / Space Jump</span>
          <span className={s.keyChip}>↓ / S Roll</span>
          <span className={s.keyChip}>Shift Hoverboard</span>
        </div>
        <div className={s.actionRow}>
          <Button type="button" size="lg" onClick={onStart}>
            <Play size={16} aria-hidden="true" /> Start Run
          </Button>
          <Button type="button" variant="secondary" onClick={onExit}>
            Back to Hub
          </Button>
        </div>
      </div>
    </div>
  );
}

export function RunnerGameOverOverlay({
  result,
  personalBest,
  isNewBest,
  serverSummary,
  submitting,
  saveError,
  onRestart,
  onExit,
}: {
  result: RunnerResult;
  personalBest: number;
  isNewBest: boolean;
  serverSummary: PlayRunFinishDto | null;
  submitting: boolean;
  saveError: string | null;
  onRestart: () => void;
  onExit: () => void;
}) {
  return (
    <div className={s.overlayCenter} role="dialog" aria-modal="true" aria-label="Neon Rail Rush results">
      <div className={s.titleCard}>
        <span className={s.eyebrow} style={{ color: '#fb7185' }}>Run Complete</span>
        <h2 className={s.heroTitle}>{result.cause}</h2>
        {isNewBest && (
          <span className={s.newBestBadge}>
            <Sparkles size={14} aria-hidden="true" /> NEW WEEKLY PERSONAL BEST!
          </span>
        )}
        <div className={s.statsGrid}>
          <div className={s.statTile}>
            <span className={s.statLabel}>Score</span>
            <span className={s.statNum}>{result.score.toLocaleString()}</span>
          </div>
          <div className={s.statTile}>
            <span className={s.statLabel}>Coins</span>
            <span className={s.statNum} style={{ color: '#fde047' }}>{result.coins}</span>
          </div>
          <div className={s.statTile}>
            <span className={s.statLabel}>Distance</span>
            <span className={s.statNum}>{result.distance} m</span>
          </div>
          <div className={s.statTile}>
            <span className={s.statLabel}>Personal Best</span>
            <span className={s.statNum} style={{ color: '#38bdf8' }}>
              {Math.max(personalBest, serverSummary?.personalBest ?? 0, result.score).toLocaleString()}
            </span>
          </div>
        </div>
        {serverSummary && (
          <div className={s.metricPill} style={{ justifySelf: 'center', borderColor: 'rgba(56,189,248,0.45)' }}>
            <Trophy size={14} aria-hidden="true" />
            <span>Weekly Rank #{serverSummary.weeklyRank} · {serverSummary.tier}</span>
          </div>
        )}
        {submitting && (
          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            <Zap size={12} style={{ display: 'inline' }} /> Saving score to Weekly Rankings…
          </span>
        )}
        {!submitting && saveError && (
          <span style={{ fontSize: '0.76rem', color: '#fca5a5' }}>{saveError}</span>
        )}
        <div className={s.actionRow}>
          <Button type="button" size="lg" onClick={onRestart}>
            <RotateCcw size={15} aria-hidden="true" /> Play Again
          </Button>
          <Button type="button" variant="secondary" onClick={onExit}>
            Exit to Hub
          </Button>
        </div>
      </div>
    </div>
  );
}
