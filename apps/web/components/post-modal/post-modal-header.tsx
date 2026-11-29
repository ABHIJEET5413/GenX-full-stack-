'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { BadgeCheck, MoreHorizontal, X } from 'lucide-react';
import type { NormalizedFeedAuthor } from '../../lib/feed-format';
import { emitPostSync } from '../../lib/post-sync-bus';
import { useLocale } from '../app-providers';
import { FollowButton } from '../follow-button';
import s from './post-modal.module.css';

interface PostModalHeaderProps {
  isModal: boolean;
  isAnonymous: boolean;
  isOwnPost: boolean;
  authorId: string | undefined;
  author: NormalizedFeedAuthor;
  location: string | null | undefined;
  followStatus: 'NONE' | 'PENDING' | 'FOLLOWING';
  targetIsPrivate: boolean;
  onFollowChange: (nextStatus: 'NONE' | 'PENDING' | 'FOLLOWING') => void;
  onOpenMenu: () => void;
  onClose: () => void;
}

export function PostModalHeader({
  isModal,
  isAnonymous,
  isOwnPost,
  authorId,
  author,
  location,
  followStatus,
  targetIsPrivate,
  onFollowChange,
  onOpenMenu,
  onClose,
}: PostModalHeaderProps) {
  const { tr } = useLocale();
  const dragStartYRef = useRef<number | null>(null);

  return (
    <>
      {isModal && (
        <div
          className={s.sheetHeader}
          onPointerDown={(e) => {
            dragStartYRef.current = e.clientY;
          }}
          onPointerUp={(e) => {
            if (dragStartYRef.current !== null && e.clientY - dragStartYRef.current > 85) {
              onClose();
            }
            dragStartYRef.current = null;
          }}
        >
          <span className={s.dragHandle} aria-hidden="true" />
          <div className={s.sheetTitleBar}>
            <span style={{ width: 32 }} aria-hidden="true" />
            <h2>{tr('feed.commentsTitle')}</h2>
            <button type="button" className={s.iconBtn} aria-label="Close" onClick={onClose}>
              <X size={20} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}

      <header className={s.sideHeader}>
        <div className={s.sideAuthorLeft}>
          {author.avatarUrl ? (
            <img src={author.avatarUrl} alt={author.username} width={32} height={32} className={s.headerAvatar} />
          ) : (
            <span className={s.headerAvatarFallback}>{author.initial}</span>
          )}
          <div style={{ minWidth: 0 }}>
            <div className={s.headerMeta}>
              {author.handleHref ? (
                <Link href={author.handleHref} className={s.headerUsername}>{author.username}</Link>
              ) : (
                <span className={s.headerUsername}>{author.username}</span>
              )}
              {author.verifiedBadge && <BadgeCheck size={14} strokeWidth={2} className={s.verifiedInline} aria-label="Verified" />}
              {!isAnonymous && !isOwnPost && authorId && (
                <FollowButton
                  targetUserId={authorId}
                  targetUsername={author.username}
                  initialState={followStatus}
                  targetIsPrivate={targetIsPrivate}
                  size="sm"
                  onStateChange={(next) => {
                    onFollowChange(next.followStatus);
                    emitPostSync({ type: 'follow', authorId, followStatus: next.followStatus });
                  }}
                />
              )}
            </div>
            {location && <span className={s.headerLocation}>{location}</span>}
          </div>
        </div>

        {!isAnonymous && (
          <button type="button" className={s.iconBtn} aria-label={tr('feed.moreOptions')} onClick={onOpenMenu}>
            <MoreHorizontal size={20} strokeWidth={1.75} />
          </button>
        )}
      </header>
    </>
  );
}
