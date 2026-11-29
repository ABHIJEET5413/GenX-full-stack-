'use client';

import Link from 'next/link';
import type { RefObject } from 'react';
import {
  Bookmark,
  Camera,
  Clapperboard,
  Grid3x3,
  Heart,
  Layers,
  Lock,
  MessageCircle,
  Pin,
  UserSquare2,
} from 'lucide-react';
import { Button } from '@genx/ui-kit';
import type { ProfileGridPostItem, ProfileV2View } from '../lib/social-api';
import { useLocale } from './app-providers';
import styles from './profile-view.module.css';

export type ProfileTabKind = 'posts' | 'reels' | 'saved' | 'tagged';

export function ProfileGridSection({
  profile,
  tab,
  items,
  loadingGrid,
  loadingMore,
  gridError,
  sentinelRef,
  onRetry,
  onSelectPost,
  onOpenUpload,
}: {
  profile: ProfileV2View;
  tab: ProfileTabKind;
  items: ProfileGridPostItem[];
  loadingGrid: boolean;
  loadingMore: boolean;
  gridError: string;
  sentinelRef: RefObject<HTMLDivElement | null>;
  onRetry: () => void;
  onSelectPost: (post: ProfileGridPostItem) => void;
  onOpenUpload: (mode: 'POST' | 'REEL') => void;
}) {
  const { tr } = useLocale();

  if (!profile.canViewPosts) {
    return (
      <div className={styles.stateCard}>
        <div className={styles.circleBadge} aria-hidden="true">
          <Lock size={24} strokeWidth={1.75} />
        </div>
        <strong>{tr('profileV2.privateTitle')}</strong>
        <span style={{ color: 'var(--muted)' }}>{tr('profileV2.privateDesc')}</span>
      </div>
    );
  }

  const EmptyIcon = tab === 'saved' ? Bookmark : tab === 'reels' ? Clapperboard : tab === 'tagged' ? UserSquare2 : Camera;

  return (
    <>
      <nav className={styles.tabs} aria-label="Profile sections">
        <Link href={`/u/${profile.username}`} className={`${styles.tabLink} ${tab === 'posts' ? styles.tabActive : ''}`}>
          <Grid3x3 size={14} strokeWidth={2} aria-hidden="true" />
          <span>{tr('profileV2.tabPosts')}</span>
        </Link>
        <Link href={`/u/${profile.username}/reels`} className={`${styles.tabLink} ${tab === 'reels' ? styles.tabActive : ''}`}>
          <Clapperboard size={14} strokeWidth={2} aria-hidden="true" />
          <span>{tr('profileV2.tabReels')}</span>
        </Link>
        {profile.isOwnProfile && (
          <Link href={`/u/${profile.username}/saved`} className={`${styles.tabLink} ${tab === 'saved' ? styles.tabActive : ''}`}>
            <Bookmark size={14} strokeWidth={2} aria-hidden="true" />
            <span>{tr('profileV2.tabSaved')}</span>
          </Link>
        )}
        <Link href={`/u/${profile.username}/tagged`} className={`${styles.tabLink} ${tab === 'tagged' ? styles.tabActive : ''}`}>
          <UserSquare2 size={14} strokeWidth={2} aria-hidden="true" />
          <span>{tr('profileV2.tabTagged')}</span>
        </Link>
      </nav>

      {loadingGrid ? (
        <div className={styles.grid}>
          {Array.from({ length: 9 }).map((_, idx) => (
            <div key={idx} className={styles.skeletonTile} />
          ))}
        </div>
      ) : gridError ? (
        <div className={styles.stateCard}>
          <p>{gridError}</p>
          <Button type="button" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className={styles.stateCard}>
          <div className={styles.circleBadge} aria-hidden="true">
            <EmptyIcon size={24} strokeWidth={1.65} />
          </div>
          {tab === 'tagged' ? (
            <>
              <h2 style={{ margin: 0 }}>{tr('profileV2.emptyTaggedTitle')}</h2>
              <p style={{ margin: 0, color: 'var(--muted)' }}>{tr('profileV2.emptyTaggedDesc')}</p>
            </>
          ) : profile.isOwnProfile ? (
            <>
              <h2 style={{ margin: 0 }}>
                {tab === 'saved'
                  ? tr('profileV2.emptyOwnSavedTitle')
                  : tab === 'reels'
                    ? tr('profileV2.emptyOwnReelsTitle')
                    : tr('profileV2.emptyOwnPostsTitle')}
              </h2>
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                {tab === 'saved'
                  ? tr('profileV2.emptyOwnSavedDesc')
                  : tab === 'reels'
                    ? tr('profileV2.emptyOwnReelsDesc')
                    : tr('profileV2.emptyOwnPostsDesc')}
              </p>
              {tab !== 'saved' && (
                <Button type="button" size="sm" onClick={() => onOpenUpload(tab === 'reels' ? 'REEL' : 'POST')}>
                  {tab === 'reels' ? tr('profileV2.emptyOwnReelsCta') : tr('profileV2.emptyOwnPostsCta')}
                </Button>
              )}
            </>
          ) : (
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              {tab === 'reels' ? tr('profileV2.emptyOtherReels') : tr('profileV2.emptyOtherPosts')}
            </p>
          )}
        </div>
      ) : (
        <>
          <div className={styles.grid}>
            {items.map((post) => {
              const first = post.media[0];
              return (
                <button
                  key={post.id}
                  type="button"
                  className={styles.tile}
                  onClick={() => onSelectPost(post)}
                  aria-label={post.caption || (post.kind === 'REEL' ? 'Open reel' : 'Open post')}
                >
                  {first?.url ? (
                    first.contentType.startsWith('video/') || post.kind === 'REEL' ? (
                      <video src={first.url} className={styles.tileMedia} muted playsInline />
                    ) : (
                      <img
                        src={first.url}
                        alt={first.altText ?? post.caption ?? 'Post'}
                        loading="lazy"
                        className={styles.tileMedia}
                      />
                    )
                  ) : null}
                  {(post.pinnedAt || post.isCarousel || post.kind === 'REEL') && (
                    <span className={styles.tileBadge} aria-hidden="true">
                      {post.pinnedAt ? (
                        <Pin size={14} strokeWidth={2.2} />
                      ) : post.kind === 'REEL' ? (
                        <Clapperboard size={14} strokeWidth={2.2} />
                      ) : (
                        <Layers size={14} strokeWidth={2.2} />
                      )}
                    </span>
                  )}
                  <span className={styles.tileHover}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Heart size={15} fill="currentColor" strokeWidth={1.8} /> {post.likeCount}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <MessageCircle size={15} fill="currentColor" strokeWidth={1.8} /> {post.commentCount}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {loadingMore && (
            <div className={styles.grid} style={{ marginTop: 10 }}>
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className={styles.skeletonTile} />
              ))}
            </div>
          )}
          <div ref={sentinelRef} />
        </>
      )}
    </>
  );
}
