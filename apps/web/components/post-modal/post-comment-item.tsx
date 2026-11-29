'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BadgeCheck, Heart, MoreHorizontal } from 'lucide-react';
import {
  formatFeedRelativeTime,
  formatFeedTooltipDate,
  isRawIdLike,
  parseCaptionSegments,
} from '../../lib/feed-format';
import type { CommentRecord } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import s from './post-modal.module.css';

interface PostCommentItemProps {
  comment: CommentRecord;
  postAuthorId: string;
  viewerId: string | undefined;
  highlightId?: string | null | undefined;
  isReply?: boolean;
  repliesExpanded?: boolean;
  repliesLoading?: boolean;
  repliesCursor?: string | undefined;
  onReply: (rootCommentId: string, username: string) => void;
  onToggleLike: (comment: CommentRecord) => void;
  onDelete: (comment: CommentRecord) => void;
  onRetry?: ((comment: CommentRecord) => void) | undefined;
  onExpandReplies?: ((commentId: string) => void) | undefined;
  onCollapseReplies?: ((commentId: string) => void) | undefined;
  onLoadMoreReplies?: ((commentId: string) => void) | undefined;
}

export function PostCommentItem({
  comment,
  postAuthorId,
  viewerId,
  highlightId,
  isReply = false,
  repliesExpanded = false,
  repliesLoading = false,
  repliesCursor,
  onReply,
  onToggleLike,
  onDelete,
  onRetry,
  onExpandReplies,
  onCollapseReplies,
  onLoadMoreReplies,
}: PostCommentItemProps) {
  const { tr } = useLocale();
  const [expandedText, setExpandedText] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const rawUser = comment.author?.username ?? comment.authorUsername ?? '';
  const username = rawUser && !isRawIdLike(rawUser) ? rawUser : 'user';
  const displayName = comment.author?.name ?? comment.authorName ?? username;
  const avatarUrl = comment.author?.avatarUrl ?? null;
  const verified = Boolean(comment.author?.verified || comment.author?.verifiedBadge);
  const initial = (username[0] || displayName[0] || 'G').toUpperCase();
  const profileHref = username !== 'user' ? `/u/${encodeURIComponent(username)}` : null;

  const isLong = comment.body.length > 180 || comment.body.split(/\r?\n/).length > 3;
  const liked = Boolean(comment.likedByMe ?? comment.isLikedByMe);
  const likeCount = comment.likeCount ?? 0;
  const replyCount = comment.replyCount ?? comment.replies?.length ?? 0;
  const canDelete = Boolean(
    viewerId &&
      !comment.pending &&
      !comment.failed &&
      (comment.authorId === viewerId || postAuthorId === viewerId),
  );
  const rootId = comment.parentId ?? comment.parentCommentId ?? comment.id;
  const highlighted = highlightId === comment.id;

  return (
    <div className={isReply ? s.replyBlock : s.commentBlock}>
      <div
        id={`comment-${comment.id}`}
        className={`${s.commentRow} ${comment.pending ? s.commentPending : ''} ${highlighted ? s.commentHighlight : ''}`}
      >
        {profileHref ? (
          <Link href={profileHref} className={s.commentAvatarLink} aria-label={username}>
            {avatarUrl ? (
              <img src={avatarUrl} alt={username} width={32} height={32} className={s.commentAvatarImg} loading="lazy" />
            ) : (
              <span className={s.commentAvatarFallback}>{initial}</span>
            )}
          </Link>
        ) : (
          <span className={s.commentAvatarLink}>
            <span className={s.commentAvatarFallback}>{initial}</span>
          </span>
        )}

        <div className={s.commentBodyCol}>
          <div className={`${s.commentText} ${isLong && !expandedText ? s.commentClamp : ''}`}>
            {profileHref ? (
              <Link href={profileHref} className={s.commentUsername}>
                {username}
              </Link>
            ) : (
              <span className={s.commentUsername}>{username}</span>
            )}
            {verified && <BadgeCheck size={13} strokeWidth={2} className={s.verifiedInline} aria-label="Verified" />}
            <span>
              {parseCaptionSegments(comment.body).map((seg, i) =>
                seg.type === 'text' ? (
                  <span key={i}>{seg.value}</span>
                ) : (
                  <Link key={i} href={seg.target} className={s.tokenLink}>
                    {seg.value}
                  </Link>
                ),
              )}
            </span>
          </div>

          {isLong && (
            <button type="button" className={s.textMoreBtn} onClick={() => setExpandedText((v) => !v)}>
              {expandedText ? tr('feed.lessText') : tr('feed.moreText')}
            </button>
          )}

          <div className={s.commentMetaRow}>
            <time dateTime={comment.createdAt} title={formatFeedTooltipDate(comment.createdAt)}>
              {formatFeedRelativeTime(comment.createdAt)}
            </time>

            {likeCount > 0 && (
              <span className={s.metaCount}>
                {likeCount === 1 ? tr('feed.oneLike') : tr('feed.nLikes', { count: likeCount.toLocaleString('en-US') })}
              </span>
            )}

            {!comment.pending && !comment.failed && (
              <button
                type="button"
                className={s.metaActionBtn}
                onClick={() => onReply(rootId, username)}
              >
                {tr('feed.reply')}
              </button>
            )}

            {comment.failed && onRetry && (
              <button type="button" className={s.retryCommentBtn} onClick={() => onRetry(comment)}>
                {tr('feed.commentRetry')}
              </button>
            )}

            {canDelete && !confirmDelete && (
              <button
                type="button"
                className={s.commentMoreBtn}
                aria-label={tr('feed.deleteComment')}
                title={tr('feed.deleteComment')}
                onClick={() => setConfirmDelete(true)}
              >
                <MoreHorizontal size={15} strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}

            {confirmDelete && (
              <span className={s.deleteConfirmRow}>
                <button
                  type="button"
                  className={s.deleteConfirmBtn}
                  onClick={() => {
                    setConfirmDelete(false);
                    onDelete(comment);
                  }}
                >
                  {tr('feed.deletePost')}
                </button>
                <button type="button" className={s.metaActionBtn} onClick={() => setConfirmDelete(false)}>
                  {tr('feed.cancel')}
                </button>
              </span>
            )}
          </div>
        </div>

        {!comment.pending && !comment.failed && (
          <button
            type="button"
            className={`${s.commentLikeBtn} ${liked ? s.commentLiked : ''}`}
            aria-label={liked ? tr('feed.unlike') : tr('feed.like')}
            aria-pressed={liked}
            onClick={() => onToggleLike(comment)}
          >
            <Heart
              size={14}
              strokeWidth={1.85}
              fill={liked ? '#ff3040' : 'none'}
              stroke={liked ? '#ff3040' : 'currentColor'}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {!isReply && replyCount > 0 && (
        <div className={s.repliesSection}>
          {!repliesExpanded ? (
            <button
              type="button"
              className={s.repliesToggleBtn}
              disabled={repliesLoading}
              onClick={() => onExpandReplies?.(comment.id)}
            >
              <span className={s.replyLine} aria-hidden="true" />
              {repliesLoading ? '…' : tr('feed.viewReplies', { count: replyCount })}
            </button>
          ) : (
            <>
              <div className={s.repliesList}>
                {(comment.replies ?? []).map((rep) => (
                  <PostCommentItem
                    key={rep.id}
                    comment={rep}
                    postAuthorId={postAuthorId}
                    viewerId={viewerId}
                    highlightId={highlightId}
                    isReply
                    onReply={onReply}
                    onToggleLike={onToggleLike}
                    onDelete={onDelete}
                    {...(onRetry ? { onRetry } : {})}
                  />
                ))}
              </div>
              <div className={s.repliesControls}>
                {repliesCursor && onLoadMoreReplies && (
                  <button
                    type="button"
                    className={s.repliesToggleBtn}
                    disabled={repliesLoading}
                    onClick={() => onLoadMoreReplies(comment.id)}
                  >
                    <span className={s.replyLine} aria-hidden="true" />
                    {repliesLoading ? '…' : tr('feed.viewMoreReplies')}
                  </button>
                )}
                <button
                  type="button"
                  className={s.repliesToggleBtn}
                  onClick={() => onCollapseReplies?.(comment.id)}
                >
                  <span className={s.replyLine} aria-hidden="true" />
                  {tr('feed.hideReplies')}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
