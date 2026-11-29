'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Hash, MapPin } from 'lucide-react';
import { Button, EmptyState, Spinner } from '@genx/ui-kit';
import { useAuth, useLocale } from '../app-providers';
import { formatApiError } from '../../lib/error-messages';
import {
  socialApi,
  type ExploreTrendingItem,
  type FeedPost,
  type SearchPostResult,
} from '../../lib/social-api';
import { PostModalView } from '../post-modal/post-modal-view';
import { ExploreMosaicGrid, ExploreMosaicSkeleton } from './explore-mosaic-grid';
import styles from './explore-subpages.module.css';

interface ExploreCollectionViewProps {
  mode: 'hashtag' | 'location';
  value: string;
}

type CollectionTab = 'TOP' | 'RECENT';

function feedPostToTile(post: FeedPost): ExploreTrendingItem {
  const first = post.media[0];
  const isVideo = first?.contentType?.startsWith('video/') ?? false;
  return {
    id: post.id,
    caption: post.caption ?? null,
    createdAt: post.createdAt,
    mediaType: first ? (isVideo ? 'VIDEO' : 'IMAGE') : 'TEXT',
    thumbnailUrl: first?.url ?? null,
    isMulti: post.media.length > 1,
    likeCount: post.likeCount ?? 0,
    commentCount: post.commentCount ?? 0,
    saveCount: 0,
    score: (post.likeCount ?? 0) + (post.commentCount ?? 0) * 2,
    media: post.media,
    ...(post.authorId ? { authorId: post.authorId } : {}),
  };
}

function searchPostToTile(post: SearchPostResult): ExploreTrendingItem {
  const isVideo = post.thumbnailType?.startsWith('video/') ?? false;
  return {
    id: post.id,
    caption: post.caption ?? null,
    createdAt: post.createdAt,
    mediaType: post.thumbnailUrl ? (isVideo ? 'VIDEO' : 'IMAGE') : 'TEXT',
    thumbnailUrl: post.thumbnailUrl,
    isMulti: false,
    likeCount: 0,
    commentCount: 0,
    saveCount: 0,
    score: 0,
    media: post.thumbnailUrl
      ? [{ url: post.thumbnailUrl, contentType: post.thumbnailType ?? 'image/jpeg', altText: post.caption }]
      : [],
    ...(post.author.id ? { authorId: post.author.id } : {}),
  };
}

export function ExploreCollectionView({ mode, value }: ExploreCollectionViewProps) {
  const { authStatus } = useAuth();
  const { tr } = useLocale();

  const [tab, setTab] = useState<CollectionTab>('TOP');
  const [items, setItems] = useState<ExploreTrendingItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [activePostId, setActivePostId] = useState<string | null>(null);

  const normalizedTag = value.replace(/^#/, '').trim();
  const displayTitle = mode === 'hashtag' ? `#${normalizedTag}` : value;

  const loadPosts = useCallback(
    async (cursor?: string, append = false) => {
      if (authStatus === 'loading') return;
      if (authStatus === 'unauthenticated') {
        setLoading(false);
        return;
      }
      if (append) setLoadingMore(true);
      else setLoading(true);
      setErrorText('');

      try {
        if (mode === 'hashtag') {
          const page = await socialApi.postsByHashtag(normalizedTag, cursor, 24);
          const mapped = (page.items ?? []).map(feedPostToTile);
          setItems((prev) => {
            if (!append) return mapped;
            const seen = new Set(prev.map((x) => x.id));
            return [...prev, ...mapped.filter((x) => !seen.has(x.id))];
          });
          setNextCursor(page.nextCursor);
        } else {
          const page = await socialApi.search(value, 'POSTS', cursor, 24);
          const mapped = (page.posts ?? []).map(searchPostToTile);
          setItems((prev) => {
            if (!append) return mapped;
            const seen = new Set(prev.map((x) => x.id));
            return [...prev, ...mapped.filter((x) => !seen.has(x.id))];
          });
          setNextCursor(page.nextCursor ?? undefined);
        }
      } catch (err) {
        if (!append) setItems([]);
        setErrorText(formatApiError(err) || tr('explore.errorLoad'));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [authStatus, mode, normalizedTag, value, tr],
  );

  useEffect(() => {
    void loadPosts(undefined, false);
  }, [loadPosts]);

  const sortedItems = useMemo(() => {
    const copy = [...items];
    if (tab === 'TOP') {
      copy.sort((a, b) => b.score - a.score || Date.parse(b.createdAt) - Date.parse(a.createdAt));
    } else {
      copy.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }
    return copy;
  }, [items, tab]);

  const activeIdx = activePostId ? sortedItems.findIndex((x) => x.id === activePostId) : -1;

  return (
    <div className={styles.container}>
      <Link href="/explore" className={styles.backLink}>
        <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
        <span>{tr('explore.backToExplore')}</span>
      </Link>

      <header className={styles.hero}>
        <span className={styles.emblem} aria-hidden="true">
          {mode === 'hashtag' ? <Hash size={26} strokeWidth={1.8} /> : <MapPin size={26} strokeWidth={1.8} />}
        </span>
        <div className={styles.heroMeta}>
          <h1 className={styles.heroTitle}>{displayTitle}</h1>
          <p className={styles.heroSub}>
            {mode === 'hashtag'
              ? tr('explore.hashtagPostsCount').replace('{count}', String(items.length))
              : tr('explore.locationSubtitle')}
          </p>
        </div>
      </header>

      <div className={styles.tabs} role="tablist" aria-label={displayTitle}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'TOP'}
          className={`${styles.tabBtn} ${tab === 'TOP' ? styles.tabBtnActive : ''}`}
          onClick={() => setTab('TOP')}
        >
          {tr('explore.tabTop')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'RECENT'}
          className={`${styles.tabBtn} ${tab === 'RECENT' ? styles.tabBtnActive : ''}`}
          onClick={() => setTab('RECENT')}
        >
          {tr('explore.tabRecent')}
        </button>
      </div>

      {authStatus === 'unauthenticated' && !loading ? (
        <EmptyState
          title={displayTitle}
          description={tr('explore.signInPrompt')}
          secondaryAction={<Link href="/login"><Button size="sm">{tr('auth.signIn')}</Button></Link>}
        />
      ) : loading ? (
        <ExploreMosaicSkeleton count={9} mosaic={false} />
      ) : errorText && sortedItems.length === 0 ? (
        <EmptyState
          variant="error"
          title={displayTitle}
          description={errorText}
          actionLabel={tr('explore.retry')}
          onAction={() => void loadPosts(undefined, false)}
        />
      ) : sortedItems.length === 0 ? (
        <EmptyState
          icon={mode === 'hashtag' ? <Hash size={26} strokeWidth={1.6} /> : <MapPin size={26} strokeWidth={1.6} />}
          title={displayTitle}
          description={mode === 'hashtag' ? tr('explore.noTagPosts') : tr('explore.noLocationPosts')}
        />
      ) : (
        <>
          <ExploreMosaicGrid
            items={sortedItems}
            mosaic={false}
            onOpenPost={(postId) => setActivePostId(postId)}
          />
          {nextCursor && (
            <div className={styles.loadMoreRow}>
              {loadingMore ? (
                <Spinner size="sm" />
              ) : (
                <Button size="sm" variant="secondary" onClick={() => void loadPosts(nextCursor, true)}>
                  {tr('explore.loadMore')}
                </Button>
              )}
            </div>
          )}
        </>
      )}

      {activePostId && (
        <PostModalView
          postId={activePostId}
          isModal
          showMobileMedia
          onClose={() => setActivePostId(null)}
          {...(activeIdx > 0
            ? {
                onPrevPost: () => {
                  const prev = sortedItems[activeIdx - 1];
                  if (prev) setActivePostId(prev.id);
                },
              }
            : {})}
          {...(activeIdx >= 0 && activeIdx + 1 < sortedItems.length
            ? {
                onNextPost: () => {
                  const next = sortedItems[activeIdx + 1];
                  if (next) setActivePostId(next.id);
                },
              }
            : {})}
        />
      )}
    </div>
  );
}
