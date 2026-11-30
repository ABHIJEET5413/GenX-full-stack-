'use client';

import {
  AlertTriangle,
  Award,
  Layers,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Avatar, Button } from '@genx/ui-kit';
import type { PlayLeaderboardResponse, PlayRunFinishDto } from '../../../../lib/play-api';
import type { TowerFailReason } from './tower-types';
import s from './apex-tower-3d.module.css';

export interface CalloutBadge {
  text: string;
  tone: 'GOLD' | 'SAVED' | 'WARN';
}

export function TowerHudOverlay({
  blocksPlaced,
  personalBest,
  instability,
  leanSign,
  callout,
}: {
  blocksPlaced: number;
  personalBest: number;
  instability: number;
  leanSign: number;
  callout: CalloutBadge | null;
}) {
  const isDanger = instability >= 0.65;
  const bubblePct = Math.max(8, Math.min(92, 50 + leanSign * Math.min(1, instability) * 42));

  return (
    <div className={s.hudLayer}>
      <div className={s.hudTopCenter}>
        <div className={s.scoreBadge} aria-live="polite">
          <span className={s.scoreNumber}>{blocksPlaced}</span>
          <span className={s.scoreLabel}>{blocksPlaced === 1 ? 'Block' : 'Blocks'}</span>
        </div>

        <div className={s.hudMetaRow}>
          <span className={s.metaPill}>
            <Trophy size={12} aria-hidden="true" /> Best {Math.max(personalBest, blocksPlaced)}
          </span>
          {blocksPlaced > 0 && (
            <div className={`${s.balanceMeter} ${isDanger ? s.balanceDanger : ''}`} aria-label="Tower stability">
              {isDanger && <AlertTriangle size={12} color="#fca5a5" aria-hidden="true" />}
              <div className={s.balanceTrack}>
                <span className={s.balanceCenterTick} />
                <span className={s.balanceBubble} style={{ left: `${bubblePct}%` }} />
              </div>
              <span className={s.balanceTag}>{isDanger ? 'Unstable!' : instability >= 0.38 ? 'Leaning' : 'Steady'}</span>
            </div>
          )}
        </div>

        {callout && (
          <div
            className={`${s.calloutPop} ${
              callout.tone === 'WARN' ? s.calloutWarn : callout.tone === 'SAVED' ? s.calloutSaved : ''
            }`}
          >
            {callout.text}
          </div>
        )}
      </div>

      {blocksPlaced < 2 && <div className={s.tapHint}>Tap, Click, or Press Space to Drop Block</div>}
    </div>
  );
}

export function TowerStartOverlay({
  personalBest,
  myRank,
  muted,
  onToggleMute,
  onStart,
  onOpenLeaderboard,
  onExit,
}: {
  personalBest: number;
  myRank: number | null;
  muted: boolean;
  onToggleMute: () => void;
  onStart: () => void;
  onOpenLeaderboard: () => void;
  onExit: () => void;
}) {
  return (
    <div className={s.overlayBackdrop} role="dialog" aria-modal="true" aria-label="Apex Tower 3D start screen">
      <div className={s.panelCard}>
        <span className={s.eyebrow}>3D Crane Tower Stacker</span>
        <h1 className={s.title}>Apex Tower 3D</h1>
        <p className={s.subtitle}>
          Release swaying building blocks from the overhead crane. Every placed block scores <strong>1 point</strong> —
          keep your center of gravity balanced or watch the tower topple!
        </p>

        <div className={s.hudMetaRow}>
          <span className={s.metaPill}>
            <Layers size={13} aria-hidden="true" /> Personal Best: {personalBest} {personalBest === 1 ? 'block' : 'blocks'}
          </span>
          {myRank !== null && (
            <span className={s.metaPill}>
              <Award size={13} aria-hidden="true" /> Rank #{myRank}
            </span>
          )}
        </div>

        <div className={s.actionsRow}>
          <Button type="button" size="lg" onClick={onStart}>
            <Play size={16} aria-hidden="true" /> Start Building
          </Button>
          <Button type="button" variant="secondary" onClick={onOpenLeaderboard}>
            <Trophy size={15} aria-hidden="true" /> Leaderboard
          </Button>
        </div>

        <div className={s.actionsRow}>
          <button type="button" className={s.iconBtn} onClick={onToggleMute}>
            {muted ? <VolumeX size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
            {muted ? 'Sound Muted' : 'Sound On'}
          </button>
          <button type="button" className={s.iconBtn} onClick={onExit}>
            Back to Hub
          </button>
        </div>
      </div>
    </div>
  );
}

function formatFailTitle(reason: TowerFailReason | null): string {
  if (reason === 'MISSED') return 'Missed the Tower!';
  if (reason === 'EDGE_SLIP') return 'Slipped Off the Edge!';
  return 'Tower Collapsed!';
}

export function TowerGameOverOverlay({
  blocksPlaced,
  personalBest,
  isNewBest,
  failReason,
  serverSummary,
  saveError,
  leaderboard,
  leaderboardLoading,
  currentUserId,
  onRestart,
  onOpenLeaderboard,
  onExit,
}: {
  blocksPlaced: number;
  personalBest: number;
  isNewBest: boolean;
  failReason: TowerFailReason | null;
  serverSummary: PlayRunFinishDto | null;
  saveError: string | null;
  leaderboard: PlayLeaderboardResponse | null;
  leaderboardLoading: boolean;
  currentUserId?: string | undefined;
  onRestart: () => void;
  onOpenLeaderboard: () => void;
  onExit: () => void;
}) {
  const best = Math.max(personalBest, serverSummary?.personalBest ?? 0, blocksPlaced);
  const rank = serverSummary?.weeklyRank ?? leaderboard?.myStanding?.rank ?? null;
  const topRows = leaderboard?.items.slice(0, 5) ?? [];

  return (
    <div className={s.overlayBackdrop} role="dialog" aria-modal="true" aria-label="Apex Tower game over">
      <div className={s.panelCard}>
        <span className={s.eyebrow} style={{ color: '#fbbf24' }}>
          Run Over
        </span>
        <h2 className={s.title}>{formatFailTitle(failReason)}</h2>

        {isNewBest && blocksPlaced > 0 && (
          <span className={s.newBestPill}>
            <Sparkles size={13} aria-hidden="true" /> NEW PERSONAL BEST!
          </span>
        )}

        <div className={s.statsRow}>
          <div className={s.statTile}>
            <span className={s.statLabel}>Blocks</span>
            <span className={s.statValue}>{blocksPlaced}</span>
          </div>
          <div className={s.statTile}>
            <span className={s.statLabel}>Best</span>
            <span className={s.statValue} style={{ color: '#fde68a' }}>
              {best}
            </span>
          </div>
          <div className={s.statTile}>
            <span className={s.statLabel}>Rank</span>
            <span className={s.statValue} style={{ color: '#38bdf8' }}>
              {rank !== null ? `#${rank}` : '—'}
            </span>
          </div>
        </div>

        <div className={s.lbSection}>
          <div className={s.lbHeader}>
            <span>Top Builders</span>
            <button type="button" className={s.iconBtn} onClick={onOpenLeaderboard}>
              <Trophy size={12} aria-hidden="true" /> Full Board
            </button>
          </div>
          {leaderboardLoading && topRows.length === 0 ? (
            <p className={s.lbEmpty}>Updating rankings…</p>
          ) : topRows.length === 0 ? (
            <p className={s.lbEmpty}>Place blocks to claim #1 on the leaderboard!</p>
          ) : (
            <ul className={s.lbList}>
              {topRows.map((row) => {
                const isMe = row.userId === currentUserId;
                return (
                  <li key={row.userId} className={`${s.lbRow} ${isMe ? s.lbRowMe : ''}`}>
                    <span className={s.lbRank}>#{row.rank}</span>
                    <Avatar size="xs" name={row.displayName} {...(row.avatarUrl ? { src: row.avatarUrl } : {})} />
                    <span className={s.lbName}>
                      @{row.username}
                      {isMe ? ' (You)' : ''}
                    </span>
                    <span className={s.lbBlocks}>
                      {row.bestScore} {row.bestScore === 1 ? 'blk' : 'blks'}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {saveError && <span style={{ fontSize: '0.74rem', color: '#fca5a5' }}>{saveError}</span>}

        <div className={s.actionsRow}>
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

export function TowerLeaderboardModal({
  leaderboard,
  loading,
  personalBest,
  currentUserId,
  onRefresh,
  onClose,
}: {
  leaderboard: PlayLeaderboardResponse | null;
  loading: boolean;
  personalBest: number;
  currentUserId?: string | undefined;
  onRefresh: () => void;
  onClose: () => void;
}) {
  const rows = leaderboard?.items ?? [];
  const myStanding = leaderboard?.myStanding ?? null;

  return (
    <div className={s.overlayBackdrop} style={{ zIndex: 40 }} role="dialog" aria-modal="true" aria-label="Apex Tower leaderboard">
      <div className={s.panelCard}>
        <div className={s.lbHeader}>
          <span>Apex Tower Leaderboard</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className={s.iconBtn} onClick={onRefresh} aria-label="Refresh leaderboard">
              <RefreshCw size={13} aria-hidden="true" />
            </button>
            <button type="button" className={s.iconBtn} onClick={onClose} aria-label="Close leaderboard">
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className={s.statsRow}>
          <div className={s.statTile}>
            <span className={s.statLabel}>Your Best</span>
            <span className={s.statValue} style={{ color: '#fde68a' }}>
              {Math.max(personalBest, myStanding?.bestScore ?? 0)}
            </span>
          </div>
          <div className={s.statTile}>
            <span className={s.statLabel}>Your Rank</span>
            <span className={s.statValue} style={{ color: '#38bdf8' }}>
              {myStanding ? `#${myStanding.rank}` : '—'}
            </span>
          </div>
          <div className={s.statTile}>
            <span className={s.statLabel}>Scoring</span>
            <span className={s.statValue} style={{ fontSize: '0.92rem', alignSelf: 'center' }}>
              1 pt / blk
            </span>
          </div>
        </div>

        <div className={s.lbSection}>
          {loading && rows.length === 0 ? (
            <p className={s.lbEmpty}>Loading leaderboard…</p>
          ) : rows.length === 0 ? (
            <p className={s.lbEmpty}>No towers recorded yet this week. Stack the first block to take #1!</p>
          ) : (
            <ul className={`${s.lbList} ${s.lbListFull}`}>
              {rows.map((row) => {
                const isMe = row.userId === currentUserId;
                return (
                  <li key={row.userId} className={`${s.lbRow} ${isMe ? s.lbRowMe : ''}`}>
                    <span className={s.lbRank}>#{row.rank}</span>
                    <Avatar size="xs" name={row.displayName} {...(row.avatarUrl ? { src: row.avatarUrl } : {})} />
                    <span className={s.lbName}>
                      @{row.username}
                      {isMe ? ' (You)' : ''}
                    </span>
                    <span className={s.lbBlocks}>
                      {row.bestScore} {row.bestScore === 1 ? 'block' : 'blocks'}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={s.actionsRow}>
          <Button type="button" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
