'use client';

import Link from 'next/link';
import { BadgeCheck, MoreHorizontal } from 'lucide-react';
import {
  formatFeedRelativeTime,
  formatFeedTooltipDate,
  type NormalizedFeedAuthor,
} from '../../lib/feed-format';
import { useLocale } from '../app-providers';
import styles from './post-card.module.css';

interface PostHeaderProps {
  postId: string;
  location: string | null;
  createdAt: string;
  author: NormalizedFeedAuthor;
  pinned?: boolean;
  archived?: boolean;
  showMenu?: boolean;
  menuOpen?: boolean;
  onOpenMenu: () => void;
}

export function PostHeader({
  postId,
  location,
  createdAt,
  author,
  pinned = false,
  archived = false,
  showMenu = true,
  menuOpen = false,
  onOpenMenu,
}: PostHeaderProps) {
  const { tr } = useLocale();
  const relTime = formatFeedRelativeTime(createdAt);
  const fullDate = formatFeedTooltipDate(createdAt);

  const avatarImg = author.avatarUrl ? (
    <img
      src={author.avatarUrl}
      alt={author.username}
      width={36}
      height={36}
      className={styles.avatarCircle}
      loading="lazy"
      decoding="async"
    />
  ) : (
    <span className={styles.avatarFallback} aria-hidden="true">
      {author.initial}
    </span>
  );

  const wrappedAvatar = author.activeStoryId ? (
    <Link
      href={`/stories/${encodeURIComponent(author.activeStoryId)}`}
      className={styles.avatarRing}
      aria-label={`${author.username} story`}
    >
      <span className={styles.avatarInnerRing}>{avatarImg}</span>
    </Link>
  ) : author.handleHref ? (
    <Link href={author.handleHref} className={styles.avatarLink} aria-label={author.username}>
      {avatarImg}
    </Link>
  ) : (
    <span className={styles.avatarLink}>{avatarImg}</span>
  );

  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        {wrappedAvatar}
        <div className={styles.headerMeta}>
          <div className={styles.headerTopLine}>
            {author.handleHref ? (
              <Link href={author.handleHref} className={styles.usernameLink}>
                {author.username}
              </Link>
            ) : (
              <span className={styles.usernameStatic}>{author.username}</span>
            )}
            {author.verifiedBadge && (
              <BadgeCheck
                size={14}
                strokeWidth={2}
                className={styles.verifiedIcon}
                aria-label="Verified"
              />
            )}
            {relTime && (
              <>
                <span className={styles.dotSep} aria-hidden="true">
                  ·
                </span>
                <Link
                  href={`/p/${encodeURIComponent(postId)}`}
                  scroll={false}
                  className={styles.relTimeLink}
                  title={fullDate}
                >
                  <time dateTime={createdAt}>{relTime}</time>
                </Link>
              </>
            )}
          </div>
          {location && (
            <Link
              href={`/explore/locations/${encodeURIComponent(location)}`}
              className={styles.locationLine}
            >
              {location}
            </Link>
          )}
        </div>
      </div>

      <div className={styles.headerRight}>
        {pinned && <span className={styles.statusPill}>{tr('feed.pinnedBadge')}</span>}
        {archived && <span className={styles.statusPill}>{tr('feed.archivedBadge')}</span>}
        {showMenu && (
          <button
            type="button"
            className={styles.moreBtn}
            aria-label={tr('feed.moreOptions')}
            aria-expanded={menuOpen}
            onClick={onOpenMenu}
          >
            <MoreHorizontal size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>
    </header>
  );
}
