'use client';

import { Globe, Plus, Tv } from 'lucide-react';
import { WATCH_ROOM_TAGS } from '../../lib/watch-commands';
import type { WatchLobbySort, WatchPartySummaryDto } from '../../lib/watch-api';
import { useLocale } from '../app-providers';
import { WatchLobbyCard } from './watch-lobby-card';
import s from './watch-lobby.module.css';

export function WatchLobbyPublicSection({
  publicItems,
  publicCursor,
  loading,
  hasLoadedOnce,
  loadingMore,
  isAnonymous,
  tagFilter,
  langFilter,
  sortBy,
  publicSearch,
  onTagChange,
  onLangChange,
  onSortChange,
  onSearchChange,
  onLoadMore,
  onOpenCreate,
  onOpenRoom,
}: {
  publicItems: WatchPartySummaryDto[];
  publicCursor?: string | undefined;
  loading: boolean;
  hasLoadedOnce: boolean;
  loadingMore: boolean;
  isAnonymous: boolean;
  tagFilter: string;
  langFilter: string;
  sortBy: WatchLobbySort;
  publicSearch: string;
  onTagChange: (tag: string) => void;
  onLangChange: (lang: string) => void;
  onSortChange: (sort: WatchLobbySort) => void;
  onSearchChange: (q: string) => void;
  onLoadMore: () => void;
  onOpenCreate: () => void;
  onOpenRoom: (partyId: string) => void;
}) {
  const { tr } = useLocale();

  return (
    <section className={s.section} aria-label={tr('watch.publicSection')} data-testid="watch-section-public">
      <div className={s.sectionHead}>
        <h2 className={s.sectionTitle}>
          <Globe size={18} color="#34d399" aria-hidden="true" />
          {tr('watch.publicSection')}
          <span className={s.countChip}>{publicItems.length}</span>
        </h2>
        <div className={s.filterSelects}>
          <input
            type="search"
            className={s.miniSearch}
            value={publicSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={tr('watch.filterRoomsPlaceholder')}
            aria-label={tr('watch.filterRoomsPlaceholder')}
            data-testid="watch-public-search"
          />
          <select className={s.selectInput} value={langFilter} onChange={(e) => onLangChange(e.target.value)} aria-label={tr('watch.languageLabel')} data-testid="watch-public-lang">
            <option value="ALL">{tr('watch.allLanguages')}</option>
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="es">Español</option>
            <option value="ja">日本語</option>
            <option value="ko">한국어</option>
          </select>
          <select className={s.selectInput} value={sortBy} onChange={(e) => onSortChange(e.target.value as WatchLobbySort)} aria-label="Sort public rooms" data-testid="watch-public-sort">
            <option value="ACTIVE">{tr('watch.sortMostActive')}</option>
            <option value="NEWEST">{tr('watch.sortJustStarted')}</option>
            <option value="RECENT">{tr('watch.sortRecent')}</option>
          </select>
        </div>
      </div>

      <div className={s.tagScroller} role="tablist" aria-label="Filter by vibe">
        <button type="button" className={`${s.filterChip} ${tagFilter === 'ALL' ? s.filterChipActive : ''}`} onClick={() => onTagChange('ALL')} data-testid="watch-tag-ALL">
          {tr('explore.filterAll')}
        </button>
        {WATCH_ROOM_TAGS.map((tag) => (
          <button key={tag} type="button" className={`${s.filterChip} ${tagFilter === tag ? s.filterChipActive : ''}`} onClick={() => onTagChange(tag)} data-testid={`watch-tag-${tag}`}>
            #{tag}
          </button>
        ))}
      </div>

      {loading && !hasLoadedOnce ? (
        <div className={s.cardsGrid}>
          <div className={s.skeletonCard} />
          <div className={s.skeletonCard} />
          <div className={s.skeletonCard} />
        </div>
      ) : publicItems.length === 0 ? (
        <div className={s.emptyPanel} data-testid="watch-public-empty">
          <Tv size={32} strokeWidth={1.6} aria-hidden="true" />
          <strong>{tr('watch.publicEmptyTitle')}</strong>
          <span style={{ fontSize: '0.84rem', color: 'rgba(226,232,240,0.72)' }}>{tr('watch.publicEmptyDesc')}</span>
          {!isAnonymous && (
            <button type="button" className={s.startBtn} style={{ height: 38, padding: '0 16px', fontSize: '0.84rem' }} onClick={onOpenCreate}>
              <Plus size={15} /> {tr('watch.startRoom')}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className={s.cardsGrid}>
            {publicItems.map((room) => (
              <WatchLobbyCard key={room.id} room={room} variant="public" onJoin={(r) => onOpenRoom(r.id)} />
            ))}
          </div>
          {publicCursor && (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                className={s.ghostBtn}
                disabled={loadingMore}
                onClick={onLoadMore}
                data-testid="watch-public-load-more"
              >
                {loadingMore ? 'Loading…' : tr('explore.loadMore')}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
