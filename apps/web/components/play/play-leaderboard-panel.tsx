'use client';

import { useCallback, useEffect, useState } from 'react';
import { Clock, Coins, Crown, RefreshCw, Trophy } from 'lucide-react';
import { Avatar, Button, EmptyState, Skeleton, Spinner } from '@genx/ui-kit';
import { useAuth } from '../app-providers';
import { playApi, type PlayBackendStatus, type PlayLeaderboardKey, type PlayLeaderboardResponse } from '../../lib/play-api';
import s from './play-world.module.css';

const LEADERBOARD_SCOPES: Array<{ key: PlayLeaderboardKey; label: string }> = [
  { key: 'OVERALL', label: 'Overall' },
  { key: 'NEON_RAIL_RUSH', label: 'Rail Rush' },
  { key: 'APEX_TOWER_3D', label: 'Apex Tower' },
  { key: 'VOID_STRIKERS', label: 'Void Strikers' },
  { key: 'PRISM_BREAKER', label: 'Prism Breaker' },
];

function formatResetCountdown(iso: string): string {
  const diff = Math.max(0, Date.parse(iso) - Date.now());
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  return `${d}d ${h}h ${m}m`;
}

export function PlayLeaderboardPanel({
  refreshKey,
  backendStatus = 'ready',
  wakeElapsedSec = 0,
  onRetryWake,
}: {
  refreshKey: number;
  backendStatus?: PlayBackendStatus;
  wakeElapsedSec?: number;
  onRetryWake?: () => void;
}) {
  const { user } = useAuth();
  const [gameKey, setGameKey] = useState<PlayLeaderboardKey>('OVERALL');
  const [data, setData] = useState<PlayLeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = useCallback(async (scope: PlayLeaderboardKey, cursor?: string) => {
    if (cursor) setLoadingMore(true);
    else {
      setLoading(true);
      setLoadFailed(false);
    }
    try {
      const res = await playApi.leaderboard(scope, cursor, 20);
      setData((prev) => (cursor && prev ? { ...res, items: [...prev.items, ...res.items] } : res));
      setLoadFailed(false);
    } catch {
      if (!cursor) {
        setData(null);
        setLoadFailed(true);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (backendStatus === 'checking' || backendStatus === 'waking') {
      setLoading(true);
      setLoadFailed(false);
      return;
    }
    if (backendStatus === 'offline') {
      setLoading(false);
      setLoadFailed(true);
      return;
    }
    void load(gameKey);
  }, [gameKey, refreshKey, backendStatus, load]);

  const topThree = data?.items.slice(0, 3) ?? [];

  return (
    <section className={s.leaderboardWrap} aria-label="Weekly online games leaderboard">
      <div className={s.lbHeader}>
        <div>
          <h2 className={s.sectionTitle}>Weekly Rankings</h2>
          <p className={s.sectionSub}>
            {data ? `Season ${data.weekKey} · Resets every Monday` : 'Overall score across all 4 Online Games'}
          </p>
        </div>
        <div className={s.lbMeta}>
          {data?.nextResetAt && (
            <span className={s.resetPill}>
              <Clock size={13} aria-hidden="true" />
              Resets in {formatResetCountdown(data.nextResetAt)}
            </span>
          )}
          <button
            type="button"
            className={s.iconPill}
            onClick={() => {
              if (backendStatus !== 'ready' && onRetryWake) onRetryWake();
              else void load(gameKey);
            }}
            aria-label="Refresh leaderboard"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      <div className={s.pillBar} role="tablist" aria-label="Leaderboard scope">
        {LEADERBOARD_SCOPES.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={gameKey === tab.key}
            className={`${s.pillBtn} ${gameKey === tab.key ? s.pillBtnActive : ''}`}
            onClick={() => setGameKey(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {(loading || backendStatus === 'checking' || backendStatus === 'waking') && (
        <div className={s.lbSkeletons}>
          {backendStatus === 'waking' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 12, background: 'rgba(139, 92, 246, 0.14)', border: '1px solid rgba(139, 92, 246, 0.35)', fontSize: '0.82rem', color: '#e9d5ff' }}>
              <Spinner size="sm" />
              <span>Starting Rankings server… ({wakeElapsedSec}s) — loads automatically</span>
            </div>
          )}
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} height={48} radius={14} />)}
        </div>
      )}

      {!loading && backendStatus !== 'waking' && backendStatus !== 'checking' && loadFailed && (
        <EmptyState
          icon={<Trophy size={26} />}
          title="Rankings server is waking up"
          description="Tap Wake & Retry to load live Weekly Rankings."
          secondaryAction={
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (onRetryWake) onRetryWake();
                else void load(gameKey);
              }}
            >
              Wake & Retry
            </Button>
          }
        />
      )}

      {!loading && backendStatus === 'ready' && !loadFailed && data && data.items.length === 0 && (
        <EmptyState
          icon={<Trophy size={26} />}
          title="No weekly scores yet"
          description="Play any game in the library to claim #1 on this week's leaderboard!"
        />
      )}

      {!loading && topThree.length > 0 && (
        <div className={s.podiumGrid}>
          {topThree.map((entry, idx) => (
            <div key={entry.userId} className={`${s.podiumCard} ${idx === 0 ? s.podiumGold : ''}`}>
              <span className={s.podiumRank}>
                <Crown size={14} aria-hidden="true" /> #{entry.rank}
              </span>
              <Avatar size="md" name={entry.displayName} {...(entry.avatarUrl ? { src: entry.avatarUrl } : {})} />
              <strong className={s.podiumName}>@{entry.username}</strong>
              <span className={s.tierBadge}>{entry.tier}</span>
              <strong className={s.podiumScore}>
                {entry.bestScore.toLocaleString()}
                {gameKey === 'APEX_TOWER_3D' ? (entry.bestScore === 1 ? ' blk' : ' blks') : ''}
              </strong>
            </div>
          ))}
        </div>
      )}

      {!loading && data && data.items.length > 0 && (
        <ul className={s.lbList}>
          {data.items.map((row) => {
            const isMe = row.userId === user?.id;
            return (
              <li
                key={row.userId}
                className={s.lbRow}
                style={isMe ? { borderColor: 'rgba(56, 189, 248, 0.65)', background: 'rgba(56, 189, 248, 0.1)' } : undefined}
              >
                <span className={s.lbRankNum}>#{row.rank}</span>
                <Avatar size="sm" name={row.displayName} {...(row.avatarUrl ? { src: row.avatarUrl } : {})} />
                <div className={s.lbUser}>
                  <strong>@{row.username}{isMe ? ' (You)' : ''}</strong>
                  <span>{row.runsCount} runs · <Coins size={11} style={{ verticalAlign: '-1px' }} /> {row.totalCoins}</span>
                </div>
                <span className={s.tierBadge}>{row.tier}</span>
                <strong className={s.lbScore}>
                  {row.bestScore.toLocaleString()}
                  {gameKey === 'APEX_TOWER_3D' ? (row.bestScore === 1 ? ' blk' : ' blks') : ''}
                </strong>
              </li>
            );
          })}
        </ul>
      )}

      {data?.nextCursor && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button type="button" size="sm" variant="secondary" loading={loadingMore} onClick={() => void load(gameKey, data.nextCursor)}>
            Load more players
          </Button>
        </div>
      )}

      {data?.myStanding && (
        <div className={s.myRankBar}>
          <span>Your Weekly Rank</span>
          <strong>#{data.myStanding.rank} · {data.myStanding.tier}</strong>
          <strong>{data.myStanding.bestScore.toLocaleString()} pts</strong>
        </div>
      )}

      {data && data.lastWeekChampions.length > 0 && (
        <div className={s.championsBox}>
          <span className={s.championsLabel}>Last Week&apos;s Champions</span>
          <div className={s.championsRow}>
            {data.lastWeekChampions.map((c) => (
              <span key={c.userId} className={s.champChip}>
                #{c.rank} @{c.username} ({c.bestScore.toLocaleString()})
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
