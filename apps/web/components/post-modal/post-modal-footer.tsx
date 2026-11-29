'use client';

import { FormEvent, useEffect, useRef, useState, type RefObject } from 'react';
import { Bookmark, Heart, MessageCircle, Send, Smile } from 'lucide-react';
import { formatFeedBottomTimestamp, formatLikeCount } from '../../lib/feed-format';
import { useLocale } from '../app-providers';
import s from './post-modal.module.css';

const QUICK_EMOJIS = ['❤️', '🙌', '🔥', '👏', '😂', '😍', '✨', '💯'] as const;

interface PostModalFooterProps {
  createdAt: string;
  liked: boolean;
  likeCount: number;
  saved: boolean;
  hideLikeCount?: boolean;
  commentsDisabled?: boolean;
  isOwnPost?: boolean;
  body: string;
  submitting: boolean;
  replyTarget: { commentId: string; username: string } | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onChangeBody: (next: string) => void;
  onCancelReply: () => void;
  onToggleLike: () => void;
  onToggleSave: () => void;
  onOpenShare: () => void;
  onSubmit: (e: FormEvent) => void;
  onEmojiModalStateChange?: (open: boolean) => void;
}

export function PostModalFooter({
  createdAt,
  liked,
  likeCount,
  saved,
  hideLikeCount = false,
  commentsDisabled = false,
  isOwnPost = false,
  body,
  submitting,
  replyTarget,
  inputRef,
  onChangeBody,
  onCancelReply,
  onToggleLike,
  onToggleSave,
  onOpenShare,
  onSubmit,
  onEmojiModalStateChange,
}: PostModalFooterProps) {
  const { tr } = useLocale();
  const [emojiOpen, setEmojiOpen] = useState(false);
  const composerRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    onEmojiModalStateChange?.(emojiOpen);
  }, [emojiOpen, onEmojiModalStateChange]);

  useEffect(() => {
    if (!emojiOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (composerRef.current && !composerRef.current.contains(e.target as Node)) {
        setEmojiOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [emojiOpen]);

  return (
    <footer className={s.footer}>
      <div className={s.actionsRow}>
        <div className={s.actionsLeft}>
          <button
            type="button"
            className={s.actionBtn}
            aria-label={liked ? tr('feed.unlike') : tr('feed.like')}
            aria-pressed={liked}
            onClick={onToggleLike}
          >
            <Heart
              size={24}
              strokeWidth={1.75}
              fill={liked ? '#ff3040' : 'none'}
              stroke={liked ? '#ff3040' : 'currentColor'}
            />
          </button>
          <button
            type="button"
            className={s.actionBtn}
            aria-label={tr('feed.comment')}
            onClick={() => inputRef.current?.focus()}
          >
            <MessageCircle size={24} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className={s.actionBtn}
            aria-label={tr('feed.share')}
            onClick={onOpenShare}
          >
            <Send size={24} strokeWidth={1.75} />
          </button>
        </div>
        <button
          type="button"
          className={s.actionBtn}
          aria-label={saved ? tr('feed.unsave') : tr('feed.save')}
          aria-pressed={saved}
          onClick={onToggleSave}
        >
          <Bookmark size={24} strokeWidth={1.75} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className={s.likesLine}>
        {hideLikeCount && !isOwnPost ? (
          <span className={s.likesMuted}>{tr('feed.likedByOthers')}</span>
        ) : likeCount > 0 ? (
          <span>{formatLikeCount(likeCount)}</span>
        ) : (
          <span className={s.likesMuted}>{tr('feed.beFirstToLike')}</span>
        )}
      </div>
      <time dateTime={createdAt} className={s.dateLine}>
        {formatFeedBottomTimestamp(createdAt)}
      </time>

      {commentsDisabled ? (
        <div className={s.replyBanner} data-testid="comments-disabled-notice">
          <span className={s.likesMuted}>{tr('feed.commentsDisabledNotice')}</span>
        </div>
      ) : (
        <>
          {replyTarget && (
            <div className={s.replyBanner}>
              <span>{tr('feed.replyingTo', { username: replyTarget.username })}</span>
              <button type="button" className={s.metaActionBtn} onClick={onCancelReply} aria-label="Cancel reply">
                ✕
              </button>
            </div>
          )}

          <form ref={composerRef} className={s.composer} onSubmit={onSubmit}>
            <button
              type="button"
              className={s.iconBtn}
              aria-label={tr('feed.addEmoji')}
              onClick={() => setEmojiOpen((v) => !v)}
            >
              <Smile size={20} strokeWidth={1.75} />
            </button>
            {emojiOpen && (
              <div className={s.emojiPopover} role="dialog" aria-label={tr('feed.addEmoji')}>
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    className={s.emojiPick}
                    onClick={() => {
                      onChangeBody(`${body}${em}`);
                      setEmojiOpen(false);
                      inputRef.current?.focus();
                    }}
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}
            <input
              ref={inputRef}
              className={s.composerInput}
              value={body}
              onChange={(e) => onChangeBody(e.target.value)}
              maxLength={2200}
              placeholder={tr('feed.addCommentPlaceholder')}
              aria-label={tr('feed.addCommentPlaceholder')}
            />
            <button type="submit" className={s.postBtn} disabled={!body.trim() || submitting}>
              {tr('feed.postShort')}
            </button>
          </form>
        </>
      )}
    </footer>
  );
}
