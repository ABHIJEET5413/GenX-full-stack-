'use client';

import Link from 'next/link';
import type { RefObject } from 'react';
import { Button } from '@genx/ui-kit';
import type { ProfileGridPostItem, ProfileV2View } from '../lib/social-api';
import { useLocale } from './app-providers';
import styles from './profile-view.module.css';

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
  tab: 'posts' | 'reels' | 'saved';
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
        <div className={styles.circleBadge} aria-hidden="true">🔒</div>
        <strong>{tr('profileV2.privateTitle')}</strong>
        <span style={{ color: 'var(--muted)' }}>{tr('profileV2.privateDesc')}</span>
      </div>
    );
  }

  return (
    <>
      <nav className={styles.tabs} aria-label="Profile sections">
        <Link href={`/u/${profile.username}`} className={`${styles.tabLink} ${tab === 'posts' ? styles.tabActive : ''}`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
          </svg>
          <span>{tr('profileV2.tabPosts')}</span>
        </Link>
        <Link href={`/u/${profile.username}/reels`} className={`${styles.tabLink} ${tab === 'reels' ? styles.tabActive : ''}`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
          <span>{tr('profileV2.tabReels')}</span>
        </Link>
        {profile.isOwnProfile && (
          <Link href={`/u/${profile.username}/saved`} className={`${styles.tabLink} ${tab === 'saved' ? styles.tabActive : ''}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
            <span>{tr('profileV2.tabSaved')}</span>
          </Link>
        )}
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
            {tab === 'saved' ? '🔖' : tab === 'reels' ? '▶' : '📷'}
          </div>
          {profile.isOwnProfile ? (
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
                      <img src={first.url} alt={first.altText ?? post.caption ?? 'Post'} loading="lazy" className={styles.tileMedia} />
                    )
                  ) : null}
                  {(post.isCarousel || post.kind === 'REEL') && (
                    <span className={styles.tileBadge} aria-hidden="true">
                      {post.kind === 'REEL' ? '▶' : '⧉'}
                    </span>
                  )}
                  <span className={styles.tileHover}>
                    <span>♥ {post.likeCount}</span>
                    <span>💬 {post.commentCount}</span>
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
