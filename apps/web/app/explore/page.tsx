'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Spinner } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { ExploreNearbyPanel } from '../../components/explore-nearby-panel';
import { formatApiError } from '../../lib/error-messages';
import {
  socialApi,
  type ExploreTrendingItem,
  type ExploreTrendingType,
  type ExploreTrendingWindow,
} from '../../lib/social-api';
import styles from './explore.module.css';

const PAGE_SIZE = 18;
const SKELETON_COUNT = 9;

export default function ExplorePage() {
  const { tr } = useLocale();
  const { authStatus } = useAuth();

  const [mediaFilter, setMediaFilter] = useState<ExploreTrendingType>('all');
  const [timeWindow, setTimeWindow] = useState<ExploreTrendingWindow>('week');
  const [items, setItems] = useState<ExploreTrendingItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorText, setErrorText] = useState('');

  const requestSeqRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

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
          <h1 className={styles.title}>{tr('explore.title')}</h1>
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
        </header>

        <aside className={styles.asideCol}>
          <ExploreNearbyPanel />
        </aside>

        <main className={styles.gridCol}>
          {authStatus === 'unauthenticated' && !loading ? (
            <div className={styles.stateCard}>
              <p className={styles.stateText}>{tr('explore.signInPrompt')}</p>
              <Link href="/login">
                <Button variant="primary" size="sm">
                  {tr('auth.signIn')}
                </Button>
              </Link>
            </div>
          ) : loading ? (
            <div className={styles.grid} aria-busy="true">
              {Array.from({ length: SKELETON_COUNT }, (_, idx) => (
                <div key={idx} className={styles.skeleton} aria-hidden="true" />
              ))}
            </div>
          ) : errorText && items.length === 0 ? (
            <div className={styles.stateCard} role="alert">
              <p className={styles.stateText}>{errorText}</p>
              <Button size="sm" variant="secondary" onClick={() => void loadTrending(undefined, false)}>
                {tr('explore.retry')}
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.stateCard}>
              <p className={styles.stateText}>{tr('explore.emptyTitle')}</p>
            </div>
          ) : (
            <>
              <div className={styles.grid}>
                {items.map((item) => (
                  <Link
                    key={item.id}
                    href={`/p/${encodeURIComponent(item.id)}`}
                    scroll={false}
                    className={styles.tile}
                    aria-label={item.caption ?? tr('explore.mediaTextPost')}
                  >
                    {item.thumbnailUrl && item.mediaType === 'VIDEO' ? (
                      <video
                        src={item.thumbnailUrl}
                        muted
                        playsInline
                        preload="metadata"
                        className={styles.media}
                      />
                    ) : item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.media[0]?.altText ?? item.caption ?? tr('explore.title')}
                        loading="lazy"
                        width={400}
                        height={400}
                        className={styles.media}
                      />
                    ) : (
                      <div className={styles.textFallback}>
                        <span>{item.caption ?? tr('explore.mediaTextPost')}</span>
                      </div>
                    )}

                    {(item.mediaType === 'VIDEO' || item.isMulti) && (
                      <span
                        className={styles.typeBadge}
                        aria-label={
                          item.mediaType === 'VIDEO'
                            ? tr('explore.mediaVideoAlt')
                            : tr('explore.mediaMultiBadge')
                        }
                      >
                        {item.mediaType === 'VIDEO' ? (
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <rect x="3" y="7" width="13" height="13" rx="2" />
                            <path d="M8 3h11a2 2 0 0 1 2 2v11" />
                          </svg>
                        )}
                      </span>
                    )}

                    <div className={styles.hoverOverlay} aria-hidden="true">
                      <span className={styles.statPair}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                        {item.likeCount}
                      </span>
                      <span className={styles.statPair}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" />
                        </svg>
                        {item.commentCount}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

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
    </AppShell>
  );
}
