'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { Bookmark, Heart, MessageCircle, Send } from 'lucide-react';
import { useLocale } from '../app-providers';
import styles from './post-card.module.css';

interface PostActionsProps {
  postId: string;
  liked: boolean;
  saved: boolean;
  likeBusy?: boolean;
  onToggleLike: () => void;
  onToggleSave: () => void;
  onShare: () => void;
  onOpenCollections: () => void;
}

export function PostActions({
  postId,
  liked,
  saved,
  likeBusy = false,
  onToggleLike,
  onToggleSave,
  onShare,
  onOpenCollections,
}: PostActionsProps) {
  const { tr } = useLocale();
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressedRef = useRef(false);

  const clearLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  return (
    <div className={styles.actionsRow}>
      <div className={styles.actionsLeft}>
        <button
          type="button"
          className={`${styles.actionBtn} ${liked ? styles.heartLiked : ''}`}
          aria-pressed={liked}
          aria-label={liked ? tr('feed.unlike') : tr('feed.like')}
          disabled={likeBusy}
          onClick={onToggleLike}
        >
          <Heart
            size={24}
            strokeWidth={1.75}
            fill={liked ? '#ff3040' : 'none'}
            stroke={liked ? '#ff3040' : 'currentColor'}
            aria-hidden="true"
          />
        </button>

        <Link
          href={`/p/${encodeURIComponent(postId)}`}
          scroll={false}
          className={styles.actionBtn}
          aria-label={tr('feed.comment')}
        >
          <MessageCircle size={24} strokeWidth={1.75} aria-hidden="true" />
        </Link>

        <button
          type="button"
          className={styles.actionBtn}
          aria-label={tr('feed.share')}
          onClick={onShare}
        >
          <Send size={24} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        className={`${styles.actionBtn} ${styles.actionBtnBookmark} ${saved ? styles.bookmarkSaved : ''}`}
        aria-pressed={saved}
        aria-label={saved ? tr('feed.unsave') : tr('feed.save')}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          longPressedRef.current = false;
          clearLongPress();
          longPressTimerRef.current = setTimeout(() => {
            longPressedRef.current = true;
            onOpenCollections();
          }, 480);
        }}
        onPointerUp={clearLongPress}
        onPointerLeave={clearLongPress}
        onPointerCancel={clearLongPress}
        onContextMenu={(e) => {
          e.preventDefault();
          clearLongPress();
          onOpenCollections();
        }}
        onClick={() => {
          if (longPressedRef.current) {
            longPressedRef.current = false;
            return;
          }
          onToggleSave();
        }}
      >
        <Bookmark
          size={24}
          strokeWidth={1.75}
          fill={saved ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
