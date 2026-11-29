'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError, isOfflineError } from '../lib/error-messages';
import { consumeHomeScrollRestore, saveHomeScrollPosition } from '../lib/nav-history';
import { socialApi } from '../lib/social-api';
import type { CollectionRecord, FeedPost } from '../lib/social-types';
import { useAuth, useLocale } from './app-providers';
import { AppShell } from './app-shell';
import { PostCard } from './post-card';
import { CONTENT_PUBLISHED_EVENT } from './post-composer';
import { StoryTray } from './story-tray';
import styles from './live-feed.module.css';

type FeedStatus = 'loading' | 'ready' | 'empty' | 'error' | 'offline';

export function LiveFeed() {
  const { tr } = useLocale();
  const { user, authStatus } = useAuth();
  const { addToast } = useToast();
  const isAnonymous = user?.accountType === 'ANONYMOUS';

  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const [loadingMore, setLoadingMore] = useState(false);
  const [collections, setCollections] = useState<CollectionRecord[]>([]);
  const [status, setStatus] = useState<FeedStatus>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const feedShellRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadInitial = useCallback(async (): Promise<void> => {
    if (authStatus !== 'authenticated') return;
    setStatus('loading');
    setErrorMessage('');
    try {
      const [page, colPage] = await Promise.all([
        socialApi.feed(undefined, 10),
        isAnonymous
          ? Promise.resolve({ items: [] as CollectionRecord[] })
          : socialApi.listCollections().catch(() => ({ items: [] as CollectionRecord[] })),
      ]);
      setPosts(page.items);
      setNextCursor(page.nextCursor);
      setCollections(colPage.items);
      setStatus(page.items.length ? 'ready' : 'empty');
    } catch (error) {
      setStatus(isOfflineError(error) ? 'offline' : 'error');
      setErrorMessage(formatApiError(error));
    }
  }, [authStatus, isAnonymous]);

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMore || status !== 'ready') return;
    setLoadingMore(true);
    try {
      const page = await socialApi.feed(nextCursor, 10);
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
  }, [nextCursor, loadingMore, status]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let raf = 0;
    const onScroll = () => {
      if (window.location.pathname !== '/') return;
      if (raf) return;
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
      if (stopped) return;
      window.scrollTo(0, targetY);
    };

    const raf = window.requestAnimationFrame(syncScroll);
    const ro =
      typeof ResizeObserver !== 'undefined' && feedShellRef.current
        ? new ResizeObserver(syncScroll)
        : null;
    if (ro && feedShellRef.current) ro.observe(feedShellRef.current);
    const t1 = window.setTimeout(syncScroll, 250);
    const t2 = window.setTimeout(syncScroll, 650);
    const cutoff = window.setTimeout(() => {
      stopped = true;
      ro?.disconnect();
    }, 1500);

    return () => {
      stopped = true;
      ro?.disconnect();
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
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
        void loadInitial();
      }
    };
    window.addEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
    return () => window.removeEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
  }, [loadInitial]);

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

  const handleAction = async (
    operation: () => Promise<void>,
    successMessage?: string,
  ): Promise<boolean> => {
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
      <div ref={feedShellRef} className={styles.feedShell}>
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
          {status === 'loading' &&
            [0, 1].map((idx) => (
              <div key={idx} className={styles.skeletonPost} role="status" aria-label={tr('feed.loadingFeed')}>
                <div className={styles.skeletonHeader}>
                  <div className={styles.skeletonAvatar} />
                  <div className={styles.skeletonTextShort} />
                </div>
                <div className={styles.skeletonMedia} />
                <div className={styles.skeletonLine} />
              </div>
            ))}

          {(status === 'error' || status === 'offline') && (
            <div className={styles.stateBox} role="alert">
              <p style={{ margin: 0 }}>{status === 'offline' ? tr('feed.offline') : errorMessage}</p>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <button type="button" className={styles.retryBtn} onClick={() => void loadInitial()}>
                  {tr('feed.retry')}
                </button>
                {errorMessage.includes('Sign in') && (
                  <Link href="/login" className={styles.signInLink}>
                    {tr('auth.signIn')}
                  </Link>
                )}
              </div>
            </div>
          )}

          {status === 'empty' && (
            <div className={styles.stateBox}>
              <p style={{ margin: 0 }}>{tr('feed.empty')}</p>
            </div>
          )}

          {status === 'ready' &&
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                collections={collections}
                onCreateCollection={handleCreateCollection}
                onAction={handleAction}
                onDeleted={handlePostRemoved}
              />
            ))}
        </section>

        {status === 'ready' && nextCursor && (
          <div ref={sentinelRef} className={styles.scrollFooter}>
            {loadingMore && <Spinner size="sm" />}
          </div>
        )}
      </div>
    </AppShell>
  );
}
