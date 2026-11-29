'use client';

import Link from 'next/link';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, CheckCircle2 } from 'lucide-react';
import { Button, EmptyState, PostCardSkeleton, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError, isOfflineError } from '../lib/error-messages';
import { consumeHomeScrollRestore, saveHomeScrollPosition } from '../lib/nav-history';
import { socialApi } from '../lib/social-api';
import type { CollectionRecord, FeedPost, SearchUserResult } from '../lib/social-types';
import { useAuth, useLocale } from './app-providers';
import { AppShell } from './app-shell';
import { HomeRightRail } from './home/home-right-rail';
import { HomeVibeBanner } from './home/home-vibe-banner';
import { InlineSuggestionsCard } from './home/inline-suggestions-card';
import { PostCard } from './post-card';
import { CONTENT_PUBLISHED_EVENT } from './post-composer';
import { StoryTray } from './story-tray';
import styles from './live-feed.module.css';

type FeedStatus = 'loading' | 'ready' | 'empty' | 'error' | 'offline';
type FeedMode = 'FOR_YOU' | 'FOLLOWING';

export function LiveFeed() {
  const { tr } = useLocale();
  const { user, authStatus } = useAuth();
  const { addToast } = useToast();
  const isAnonymous = user?.accountType === 'ANONYMOUS';

  const [feedMode, setFeedMode] = useState<FeedMode>('FOR_YOU');
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const [loadingMore, setLoadingMore] = useState(false);
  const [collections, setCollections] = useState<CollectionRecord[]>([]);
  const [suggestions, setSuggestions] = useState<SearchUserResult[]>([]);
  const [hasNewPosts, setHasNewPosts] = useState(false);
  const [status, setStatus] = useState<FeedStatus>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const feedShellRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const fetchFeedPage = useCallback(
    async (mode: FeedMode, cursor?: string) => {
      if (mode === 'FOLLOWING') {
        return socialApi.feed(cursor, 10);
      }
      const explored = await socialApi.explore(undefined, cursor, 10).catch(() => null);
      if (explored && explored.items.length > 0) return explored;
      return socialApi.feed(cursor, 10);
    },
    [],
  );

  const loadInitial = useCallback(
    async (mode: FeedMode): Promise<void> => {
      if (authStatus !== 'authenticated') return;
      setStatus('loading');
      setErrorMessage('');
      setHasNewPosts(false);
      try {
        const [page, colPage, userSearch] = await Promise.all([
          fetchFeedPage(mode),
          isAnonymous
            ? Promise.resolve({ items: [] as CollectionRecord[] })
            : socialApi.listCollections().catch(() => ({ items: [] as CollectionRecord[] })),
          socialApi.search('', 'USERS', undefined, 8).catch(() => null),
        ]);
        setPosts(page.items);
        setNextCursor(page.nextCursor);
        setCollections(colPage.items);
        if (userSearch?.users) {
          setSuggestions(
            userSearch.users.filter((u) => u.id !== user?.id && !u.isFollowing && u.followStatus !== 'FOLLOWING'),
          );
        }
        setStatus(page.items.length ? 'ready' : 'empty');
      } catch (error) {
        setStatus(isOfflineError(error) ? 'offline' : 'error');
        setErrorMessage(formatApiError(error));
      }
    },
    [authStatus, isAnonymous, fetchFeedPage, user?.id],
  );

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMore || status !== 'ready') return;
    setLoadingMore(true);
    try {
      const page = await fetchFeedPage(feedMode, nextCursor);
      setPosts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...page.items.filter((p) => !seen.has(p.id))];
      });
      setNextCursor(page.nextCursor);
    } catch {
      // Preserve loaded feed rows when pagination fetch fails
    } finally {
      setLoadingMore(false);
    }
  }, [nextCursor, loadingMore, status, feedMode, fetchFeedPage]);

  useEffect(() => {
    void loadInitial(feedMode);
  }, [loadInitial, feedMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let raf = 0;
    const onScroll = () => {
      if (window.location.pathname !== '/' || raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        if (window.location.pathname === '/') saveHomeScrollPosition(window.scrollY);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (status !== 'ready' || typeof window === 'undefined') return;
    const targetY = consumeHomeScrollRestore();
    if (targetY === null) return;
    let stopped = false;
    const stop = () => { stopped = true; };
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchstart', stop, { passive: true, once: true });
    window.addEventListener('keydown', stop, { passive: true, once: true });

    const syncScroll = () => {
      if (!stopped) window.scrollTo(0, targetY);
    };
    const raf = window.requestAnimationFrame(syncScroll);
    const ro = typeof ResizeObserver !== 'undefined' && feedShellRef.current ? new ResizeObserver(syncScroll) : null;
    if (ro && feedShellRef.current) ro.observe(feedShellRef.current);
    const cutoff = window.setTimeout(() => {
      stopped = true;
      ro?.disconnect();
    }, 1400);
    return () => {
      stopped = true;
      ro?.disconnect();
      window.cancelAnimationFrame(raf);
      window.clearTimeout(cutoff);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
  }, [status]);

  useEffect(() => {
    const onPublished = (event: Event) => {
      const detail = (event as CustomEvent<{ kind?: string; scheduled?: boolean }>).detail;
      if (detail?.kind === 'POST' && !detail.scheduled) {
        if (typeof window !== 'undefined' && window.scrollY > 360) setHasNewPosts(true);
        else void loadInitial(feedMode);
      }
    };
    window.addEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
    return () => window.removeEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
  }, [loadInitial, feedMode]);

  useEffect(() => {
    if (status !== 'ready' || posts.length === 0) return;
    const interval = window.setInterval(async () => {
      try {
        const latest = await fetchFeedPage(feedMode);
        const firstNewId = latest.items[0]?.id;
        if (firstNewId && !posts.some((p) => p.id === firstNewId)) {
          setHasNewPosts(true);
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [status, posts, feedMode, fetchFeedPage]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !nextCursor || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore();
      },
      { rootMargin: '240px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [nextCursor, loadMore]);

  const handleAction = async (operation: () => Promise<void>, successMessage?: string): Promise<boolean> => {
    try {
      await operation();
      if (successMessage) addToast('success', successMessage);
      return true;
    } catch (error) {
      addToast('error', formatApiError(error));
      return false;
    }
  };

  const handleCreateCollection = async (name: string): Promise<CollectionRecord | null> => {
    try {
      const created = await socialApi.createCollection(name, true);
      setCollections((prev) => [created, ...prev]);
      addToast('success', `Collection "${created.name}" created.`);
      return created;
    } catch (error) {
      addToast('error', formatApiError(error));
      return null;
    }
  };

  const handlePostRemoved = (postId: string) => {
    setPosts((prev) => {
      const next = prev.filter((p) => p.id !== postId);
      if (next.length === 0) setStatus('empty');
      return next;
    });
  };

  return (
    <AppShell>
      <div className={styles.homeLayout}>
        <div ref={feedShellRef} className={styles.feedShell}>
          {hasNewPosts && (
            <button
              type="button"
              className={styles.newPostsPill}
              onClick={() => {
                if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
                void loadInitial(feedMode);
              }}
            >
              <ArrowUp size={14} strokeWidth={2.2} />
              <span>{tr('home.newPostsPill')}</span>
            </button>
          )}

          <HomeVibeBanner isAnonymous={isAnonymous} />

          <div className={styles.modeTabsRow} role="tablist" aria-label={tr('feed.heading')}>
            <button
              type="button"
              role="tab"
              aria-selected={feedMode === 'FOR_YOU'}
              className={`${styles.modeTab} ${feedMode === 'FOR_YOU' ? styles.modeTabActive : ''}`}
              onClick={() => setFeedMode('FOR_YOU')}
            >
              {tr('home.forYou')}
            </button>
            {!isAnonymous && (
              <button
                type="button"
                role="tab"
                aria-selected={feedMode === 'FOLLOWING'}
                className={`${styles.modeTab} ${feedMode === 'FOLLOWING' ? styles.modeTabActive : ''}`}
                onClick={() => setFeedMode('FOLLOWING')}
              >
                {tr('home.following')}
              </button>
            )}
          </div>

          {!isAnonymous ? (
            <StoryTray />
          ) : (
            <div className={styles.guestNotice}>
              <span>🔒 {tr('guest.lockedPrompt')}</span>
              <Link href="/complete-account" style={{ textDecoration: 'none' }}>
                <Button size="sm">{tr('guest.completeButton')}</Button>
              </Link>
            </div>
          )}

          <section
            className={styles.feedList}
            aria-label={tr('feed.heading')}
            aria-live="polite"
            aria-busy={status === 'loading'}
          >
            {status === 'loading' && (
              <>
                <PostCardSkeleton />
                <PostCardSkeleton />
              </>
            )}

            {(status === 'error' || status === 'offline') && (
              <EmptyState
                variant={status === 'offline' ? 'offline' : 'error'}
                title={status === 'offline' ? tr('feed.offline') : errorMessage}
                actionLabel={tr('feed.retry')}
                onAction={() => void loadInitial(feedMode)}
                secondaryAction={
                  errorMessage.includes('Sign in') ? (
                    <Link href="/login">
                      <Button size="sm" variant="secondary">
                        {tr('auth.signIn')}
                      </Button>
                    </Link>
                  ) : undefined
                }
              />
            )}

            {status === 'empty' && (
              <>
                <EmptyState
                  variant="empty"
                  title={tr('feed.empty')}
                  actionLabel={tr('feed.refresh')}
                  onAction={() => void loadInitial(feedMode)}
                />
                <InlineSuggestionsCard suggestions={suggestions} isAnonymous={isAnonymous} />
              </>
            )}

            {status === 'ready' &&
              posts.map((post, idx) => (
                <Fragment key={post.id}>
                  <PostCard
                    post={post}
                    collections={collections}
                    onCreateCollection={handleCreateCollection}
                    onAction={handleAction}
                    onDeleted={handlePostRemoved}
                  />
                  {idx === 2 && suggestions.length > 0 && (
                    <InlineSuggestionsCard suggestions={suggestions} isAnonymous={isAnonymous} />
                  )}
                </Fragment>
              ))}
          </section>

          <div ref={sentinelRef} className={styles.scrollFooter}>
            {loadingMore && <Spinner size="sm" />}
          </div>

          {status === 'ready' && !nextCursor && posts.length > 0 && (
            <div className={styles.caughtUpCard} data-testid="caught-up-marker">
              <CheckCircle2 size={28} style={{ color: 'var(--accent)' }} />
              <p className={styles.caughtUpTitle}>{tr('home.allCaughtUpTitle')}</p>
              <p className={styles.caughtUpDesc}>{tr('home.allCaughtUpDesc')}</p>
            </div>
          )}
        </div>

        <HomeRightRail suggestions={suggestions} isAnonymous={isAnonymous} />
      </div>
    </AppShell>
  );
}
