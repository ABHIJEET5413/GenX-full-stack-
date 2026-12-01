'use client';

import { useMemo, useState } from 'react';
import { Play, Search, Sparkles, Trophy } from 'lucide-react';
import { Button, EmptyState } from '@genx/ui-kit';
import type { OnlineGameKey, PlayBackendStatus, PlayHubGameStatDto } from '../../../lib/play-api';
import { PlayLeaderboardPanel } from '../play-leaderboard-panel';
import { GameCardArtwork } from './game-card-art';
import { ONLINE_GAMES_CATALOG, type GameCategory } from './games-catalog';
import s from './games-hub.module.css';

const CATEGORIES: Array<{ id: GameCategory; label: string }> = [
  { id: 'ALL', label: 'All Games' },
  { id: '3D', label: '3D Worlds' },
  { id: 'ACTION', label: 'Action' },
  { id: 'ARCADE', label: 'Arcade' },
  { id: 'SKILL', label: 'Quick Skill' },
];

export function OnlineGamesHub({
  countsByGame,
  myStatsByGame,
  lbRefresh,
  backendStatus = 'ready',
  wakeElapsedSec = 0,
  onRetryWake,
  onLaunchGame,
}: {
  countsByGame: Record<string, number>;
  myStatsByGame: Record<string, PlayHubGameStatDto>;
  lbRefresh: number;
  backendStatus?: PlayBackendStatus;
  wakeElapsedSec?: number;
  onRetryWake?: () => void;
  onLaunchGame: (gameKey: OnlineGameKey) => void;
}) {
  const [category, setCategory] = useState<GameCategory>('ALL');
  const [query, setQuery] = useState('');

  const flagship = ONLINE_GAMES_CATALOG[0]!;
  const flagshipPlaying = countsByGame[flagship.key] ?? 0;
  const flagshipStat = myStatsByGame[flagship.key];

  const filteredGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ONLINE_GAMES_CATALOG.filter((g) => {
      if (category !== 'ALL' && !g.categories.includes(category)) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.genre.toLowerCase().includes(q) ||
        g.pitch.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className={s.hubLayout}>
      <div className={s.hubMain}>
        {/* Flagship Hero Showcase */}
        <section className={s.heroCard} aria-label="Featured flagship game">
          <div className={s.heroCopy}>
            <div className={s.heroBadgeRow}>
              <span className={s.flagshipPill}>
                <Sparkles size={12} aria-hidden="true" /> Flagship 3D
              </span>
              <span className={s.liveCountPill}>
                <span className={s.liveDot} aria-hidden="true" />
                {flagshipPlaying} playing now
              </span>
            </div>
            <h1 className={s.heroTitle}>{flagship.title}</h1>
            <p className={s.heroPitch}>{flagship.pitch}</p>
            <div className={s.heroMetaRow}>
              <span className={s.statChip}>
                <Trophy size={13} aria-hidden="true" /> Best:{' '}
                {flagshipStat && flagshipStat.bestScore > 0 ? flagshipStat.bestScore.toLocaleString() : 'No run yet'}
              </span>
              {flagshipStat?.rank && <span className={s.statChip}>Rank #{flagshipStat.rank}</span>}
              <span className={s.statChip}>{flagship.sessionTime}</span>
            </div>
            <div className={s.heroMetaRow} style={{ paddingTop: 4 }}>
              <Button type="button" size="lg" onClick={() => onLaunchGame(flagship.key)}>
                <Play size={16} aria-hidden="true" /> Play Neon Rail Rush
              </Button>
            </div>
          </div>
          <div className={s.heroArtWrap}>
            <GameCardArtwork gameKey={flagship.key} />
          </div>
        </section>

        {/* Filter & Search Toolbar */}
        <div className={s.filterBar}>
          <div className={s.categoryRow} role="tablist" aria-label="Filter games by category">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={category === c.id}
                className={`${s.catBtn} ${category === c.id ? s.catBtnActive : ''}`}
                onClick={() => setCategory(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className={s.searchWrap}>
            <Search size={14} className={s.searchIcon} aria-hidden="true" />
            <input
              type="search"
              className={s.searchInput}
              placeholder="Search games or genres…"
              aria-label="Search online games"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Playable Games Library Grid */}
        {filteredGames.length === 0 ? (
          <EmptyState
            title="No matching games"
            description="Try clearing your search or switching back to All Games."
            secondaryAction={<Button type="button" size="sm" onClick={() => { setCategory('ALL'); setQuery(''); }}>Show All Games</Button>}
          />
        ) : (
          <section className={s.cardsGrid} aria-label="Online games library">
            {filteredGames.map((g) => {
              const playingNow = countsByGame[g.key] ?? 0;
              const stat = myStatsByGame[g.key];
              return (
                <article key={g.key} className={s.gameCard} data-game-card={g.key}>
                  <div className={s.cardThumb}>
                    <GameCardArtwork gameKey={g.key} />
                    <div className={s.thumbTopRow}>
                      <span className={s.genreTag}>{g.genre}</span>
                      <span className={s.liveCountPill}>
                        <span className={s.liveDot} aria-hidden="true" />
                        {playingNow} playing
                      </span>
                    </div>
                  </div>

                  <div className={s.cardBody}>
                    <div className={s.cardTitleRow}>
                      <h2 className={s.cardTitle}>{g.title}</h2>
                      <span className={s.cardSession}>{g.sessionTime}</span>
                    </div>
                    <p className={s.cardPitch}>{g.pitch}</p>
                    <div className={s.tagRow}>
                      {g.tags.map((t) => (
                        <span key={t} className={s.tagChip}>{t}</span>
                      ))}
                    </div>
                    <div className={s.cardFooter}>
                      <div className={s.bestMeta}>
                        <span className={s.bestLabel}>Your Weekly Best</span>
                        <span className={s.bestVal}>
                          {stat && stat.bestScore > 0
                            ? `${stat.bestScore.toLocaleString()}${stat.rank ? ` · #${stat.rank}` : ''}`
                            : 'Unranked'}
                        </span>
                      </div>
                      <Button type="button" size="sm" onClick={() => onLaunchGame(g.key)}>
                        <Play size={14} aria-hidden="true" /> Play
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>

      <PlayLeaderboardPanel
        refreshKey={lbRefresh}
        backendStatus={backendStatus}
        wakeElapsedSec={wakeElapsedSec}
        {...(onRetryWake ? { onRetryWake } : {})}
      />
    </div>
  );
}
