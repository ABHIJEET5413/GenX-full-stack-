'use client';

import { useCallback, useEffect, useState } from 'react';
import { Clock, Coins, Crown, RefreshCw, Trophy } from 'lucide-react';
import { Avatar, Button, EmptyState, Skeleton } from '@genx/ui-kit';
import { playApi, type PlayLeaderboardDto } from '../../lib/play-api';
import s from './play-world.module.css';

function formatResetCountdown(iso: string): string {
  const diff = Math.max(0, Date.parse(iso) - Date.now());
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  return `${d}d ${h}h ${m}m`;
}

export function PlayLeaderboardPanel({ refreshKey }: { refreshKey: number }) {
  const [gameKey, setGameKey] = useState<'OVERALL' | 'NEON_RAIL_RUSH'>('OVERALL');
  const [data, setData] = useState<PlayLeaderboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(async (scope: 'OVERALL' | 'NEON_RAIL_RUSH', cursor?: string) => {
    if (cursor) setLoadingMore(true);
    else setLoading(true);
    try {
      const res = await playApi.leaderboard(scope, cursor, 20);
      setData((prev) =>
        cursor && prev
          ? { ...res, items: [...prev.items, ...res.items] }
          : res,
      );
    } catch {
      if (!cursor) setData(null);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void load(gameKey);
  }, [gameKey, refreshKey, load]);

  const topThree = data?.items.slice(0, 3) ?? [];

  return (
    <section className={s.leaderboardWrap} aria-label="Weekly online games leaderboard">
      <div className={s.lbHeader}>
        <div>
          <h2 className={s.sectionTitle}>Weekly Rankings</h2>
          <p className={s.sectionSub}>
            {data ? `Season ${data.weekKey} · Resets every Monday` : 'Compete across all Online Games every week'}
          </p>
        </div>
        <div className={s.lbMeta}>
          {data?.nextResetAt && (
            <span className={s.resetPill}>
              <Clock size={13} aria-hidden="true" />
              Resets in {formatResetCountdown(data.nextResetAt)}
            </span>
          )}
          <button type="button" className={s.iconPill} onClick={() => void load(gameKey)} aria-label="Refresh leaderboard">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      <div className={s.pillBar} role="tablist" aria-label="Leaderboard scope">
        <button
          type="button"
          role="tab"
          aria-selected={gameKey === 'OVERALL'}
          className={`${s.pillBtn} ${gameKey === 'OVERALL' ? s.pillBtnActive : ''}`}
          onClick={() => setGameKey('OVERALL')}
        >
          Overall Score
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={gameKey === 'NEON_RAIL_RUSH'}
          className={`${s.pillBtn} ${gameKey === 'NEON_RAIL_RUSH' ? s.pillBtnActive : ''}`}
          onClick={() => setGameKey('NEON_RAIL_RUSH')}
        >
          Neon Rail Rush
        </button>
      </div>

      {loading && (
        <div className={s.lbSkeletons}>
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} height={48} radius={14} />)}
        </div>
      )}

      {!loading && (!data || data.items.length === 0) && (
        <EmptyState
          icon={<Trophy size={26} />}
          title="No weekly scores yet"
          description="Finish a run in Neon Rail Rush to claim #1 on this week's leaderboard!"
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
              <strong className={s.podiumScore}>{entry.bestScore.toLocaleString()}</strong>
            </div>
          ))}
        </div>
      )}

      {!loading && data && data.items.length > 0 && (
        <ul className={s.lbList}>
          {data.items.map((row) => (
            <li key={row.userId} className={s.lbRow}>
              <span className={s.lbRankNum}>#{row.rank}</span>
              <Avatar size="sm" name={row.displayName} {...(row.avatarUrl ? { src: row.avatarUrl } : {})} />
              <div className={s.lbUser}>
                <strong>@{row.username}</strong>
                <span>{row.runsCount} runs · <Coins size={11} style={{ verticalAlign: '-1px' }} /> {row.totalCoins}</span>
              </div>
              <span className={s.tierBadge}>{row.tier}</span>
              <strong className={s.lbScore}>{row.bestScore.toLocaleString()}</strong>
            </li>
          ))}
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
