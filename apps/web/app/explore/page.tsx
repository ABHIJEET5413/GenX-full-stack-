'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Hash, Search, Users } from 'lucide-react';
import { Button, EmptyState, Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { ExploreMosaicGrid, ExploreMosaicSkeleton } from '../../components/explore/explore-mosaic-grid';
import { ExploreNearbyPanel } from '../../components/explore-nearby-panel';
import { PostModalView } from '../../components/post-modal/post-modal-view';
import { formatApiError } from '../../lib/error-messages';
import { loadDismissedExploreIds, saveDismissedExploreIds } from '../../lib/recent-searches';
import {
  socialApi,
  type ExploreTrendingItem,
  type ExploreTrendingType,
  type ExploreTrendingWindow,
  type TrendingHashtag,
} from '../../lib/social-api';
import styles from './explore.module.css';

const PAGE_SIZE = 20;

export default function ExplorePage() {
  const { tr } = useLocale();
  const { authStatus } = useAuth();
  const { addToast } = useToast();

  const [mediaFilter, setMediaFilter] = useState<ExploreTrendingType>('all');
  const [timeWindow, setTimeWindow] = useState<ExploreTrendingWindow>('week');
  const [items, setItems] = useState<ExploreTrendingItem[]>([]);
  const [trendingTags, setTrendingTags] = useState<TrendingHashtag[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [lastDismissed, setLastDismissed] = useState<ExploreTrendingItem | null>(null);
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorText, setErrorText] = useState('');

  const requestSeqRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDismissedIds(loadDismissedExploreIds());
  }, []);

  const loadTrending = useCallback(
    async (cursor?: string, append = false) => {
      if (authStatus === 'loading') return;
      if (authStatus === 'unauthenticated') {
        setLoading(false);
        setLoadingMore(false);
        return;
      }

      const reqId = ++requestSeqRef.current;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setErrorText('');

      try {
        const page = await socialApi.exploreTrending(mediaFilter, timeWindow, cursor, PAGE_SIZE);
        if (requestSeqRef.current !== reqId) return;
        setItems((prev) => {
          if (!append) return page.items;
          const seen = new Set(prev.map((x) => x.id));
          return [...prev, ...page.items.filter((x) => !seen.has(x.id))];
        });
        setNextCursor(page.nextCursor);
      } catch (error) {
        if (requestSeqRef.current !== reqId) return;
        if (!append) setItems([]);
        setErrorText(formatApiError(error) || tr('explore.errorLoad'));
      } finally {
        if (requestSeqRef.current === reqId) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [authStatus, mediaFilter, timeWindow, tr],
  );

  useEffect(() => {
    if (authStatus === 'loading') return;
    if (authStatus === 'unauthenticated') {
      setLoading(false);
      return;
    }
    void loadTrending(undefined, false);
  }, [authStatus, loadTrending]);

  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    socialApi
      .trendingHashtags()
      .then((res) => setTrendingTags((res.items ?? []).slice(0, 10)))
      .catch(() => setTrendingTags([]));
  }, [authStatus]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !nextCursor || loading || loadingMore) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadTrending(nextCursor, true);
        }
      },
      { rootMargin: '240px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [nextCursor, loading, loadingMore, loadTrending]);

  const dismissedSet = useMemo(() => new Set(dismissedIds), [dismissedIds]);
  const visibleItems = useMemo(
    () => items.filter((item) => !dismissedSet.has(item.id)),
    [items, dismissedSet],
  );

  const activeIdx = activePostId ? visibleItems.findIndex((item) => item.id === activePostId) : -1;

  const handleNotInterested = (item: ExploreTrendingItem) => {
    const updated = Array.from(new Set([item.id, ...dismissedIds]));
    setDismissedIds(updated);
    saveDismissedExploreIds(updated);
    setLastDismissed(item);
    if (activePostId === item.id) setActivePostId(null);
    addToast('info', tr('explore.notInterestedToast'));
  };

  const handleUndoDismiss = () => {
    if (!lastDismissed) return;
    const updated = dismissedIds.filter((id) => id !== lastDismissed.id);
    setDismissedIds(updated);
    saveDismissedExploreIds(updated);
    setLastDismissed(null);
  };

  const typeChips: Array<{ id: ExploreTrendingType; label: string }> = [
    { id: 'all', label: tr('explore.filterAll') },
    { id: 'photos', label: tr('explore.filterPhotos') },
    { id: 'videos', label: tr('explore.filterVideos') },
  ];

  const windowChips: Array<{ id: ExploreTrendingWindow; label: string }> = [
    { id: 'day', label: tr('explore.windowToday') },
    { id: 'week', label: tr('explore.windowWeek') },
  ];

  return (
    <AppShell>
      <div className={styles.layout}>
        <header className={styles.headerCol}>
          <div className={styles.headerTop}>
            <h1 className={styles.title}>{tr('explore.title')}</h1>
            <div className={styles.headerLinks}>
              <Link href="/explore/people" className={styles.peopleLink}>
                <Users size={15} strokeWidth={1.9} aria-hidden="true" />
                <span>{tr('explore.suggestedPeopleLink')}</span>
              </Link>
              <Link href="/search" className={styles.peopleLink}>
                <Search size={15} strokeWidth={1.9} aria-hidden="true" />
                <span>{tr('search.button')}</span>
              </Link>
            </div>
          </div>

          <div className={styles.controls}>
            <div className={styles.chips} role="group" aria-label={tr('explore.title')}>
              {typeChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={mediaFilter === chip.id}
                  className={`${styles.chip} ${mediaFilter === chip.id ? styles.chipActive : ''}`}
                  onClick={() => setMediaFilter(chip.id)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <div className={styles.chips} role="group" aria-label={tr('explore.windowWeek')}>
              {windowChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={timeWindow === chip.id}
                  className={`${styles.chip} ${timeWindow === chip.id ? styles.chipActive : ''}`}
                  onClick={() => setTimeWindow(chip.id)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {trendingTags.length > 0 && (
            <nav className={styles.tagsBar} aria-label={tr('explore.trendingTagsHeading')}>
              {trendingTags.map((entry) => (
                <Link
                  key={entry.tag}
                  href={`/explore/tags/${encodeURIComponent(entry.tag)}`}
                  className={styles.tagPill}
                >
                  <Hash size={13} strokeWidth={2} aria-hidden="true" />
                  <span>{entry.tag}</span>
                  {entry.score > 0 && <span className={styles.tagPillCount}>{Math.round(entry.score)}</span>}
                </Link>
              ))}
            </nav>
          )}
        </header>

        <aside className={styles.asideCol}>
          <div className={styles.asideCard}>
            <div className={styles.asideCardHeader}>
              <h2 className={styles.asideCardTitle}>{tr('explore.suggestedPeopleTitle')}</h2>
              <Link href="/explore/people" className={styles.asideSeeAll}>
                {tr('home.seeAll')}
              </Link>
            </div>
            <p className={styles.asideSub}>{tr('explore.suggestedPeopleSubtitle')}</p>
          </div>
          <ExploreNearbyPanel />
        </aside>

        <main className={styles.gridCol}>
          {lastDismissed && (
            <div className={styles.undoBanner} role="status">
              <span>{tr('explore.notInterestedToast')}</span>
              <Button size="sm" variant="ghost" onClick={handleUndoDismiss}>
                {tr('explore.undo')}
              </Button>
            </div>
          )}

          {authStatus === 'unauthenticated' && !loading ? (
            <EmptyState
              icon={<Compass size={26} strokeWidth={1.6} />}
              title={tr('explore.title')}
              description={tr('explore.signInPrompt')}
              secondaryAction={
                <Link href="/login">
                  <Button variant="primary" size="sm">{tr('auth.signIn')}</Button>
                </Link>
              }
            />
          ) : loading ? (
            <ExploreMosaicSkeleton count={10} mosaic />
          ) : errorText && visibleItems.length === 0 ? (
            <div className={styles.stateCard} role="alert">
              <p className={styles.stateText}>{errorText}</p>
              <Button size="sm" variant="secondary" onClick={() => void loadTrending(undefined, false)}>
                {tr('explore.retry')}
              </Button>
            </div>
          ) : visibleItems.length === 0 ? (
            <EmptyState
              icon={<Compass size={26} strokeWidth={1.6} />}
              title={tr('explore.emptyTitle')}
            />
          ) : (
            <>
              <ExploreMosaicGrid
                items={visibleItems}
                mosaic
                onOpenPost={(postId) => setActivePostId(postId)}
                onNotInterested={handleNotInterested}
              />

              {errorText && (
                <div className={styles.stateCard} role="alert">
                  <p className={styles.stateText}>{errorText}</p>
                  <Button size="sm" variant="secondary" onClick={() => void loadTrending(nextCursor, true)}>
                    {tr('explore.retry')}
                  </Button>
                </div>
              )}

              {nextCursor && (
                <div className={styles.loadMoreRow}>
                  {loadingMore ? (
                    <Spinner size="sm" />
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => void loadTrending(nextCursor, true)}>
                      {tr('explore.loadMore')}
                    </Button>
                  )}
                </div>
              )}
              <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />
            </>
          )}
        </main>
      </div>

      {activePostId && (
        <PostModalView
          postId={activePostId}
          isModal
          showMobileMedia
          onClose={() => setActivePostId(null)}
          {...(activeIdx > 0
            ? {
                onPrevPost: () => {
                  const prev = visibleItems[activeIdx - 1];
                  if (prev) setActivePostId(prev.id);
                },
              }
            : {})}
          {...(activeIdx >= 0 && activeIdx + 1 < visibleItems.length
            ? {
                onNextPost: () => {
                  const next = visibleItems[activeIdx + 1];
                  if (next) setActivePostId(next.id);
                },
              }
            : {})}
        />
      )}
    </AppShell>
  );
}
