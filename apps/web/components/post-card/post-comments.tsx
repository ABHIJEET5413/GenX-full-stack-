'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Smile } from 'lucide-react';
import { formatFeedBottomTimestamp, isRawIdLike } from '../../lib/feed-format';
import type { HydratedComment } from '../../lib/feed-hydration';
import { useLocale } from '../app-providers';
import styles from './post-card.module.css';

const QUICK_EMOJIS = ['❤️', '🙌', '🔥', '👏', '😂', '😍', '✨', '💯'] as const;

interface PostCommentsProps {
  postId: string;
  createdAt: string;
  commentCount: number;
  previewComments: HydratedComment[];
  canComment: boolean;
  submitting: boolean;
  onSubmitComment: (body: string) => Promise<boolean>;
}

export function PostComments({
  postId,
  createdAt,
  commentCount,
  previewComments,
  canComment,
  submitting,
  onSubmitComment,
}: PostCommentsProps) {
  const { tr } = useLocale();
  const [text, setText] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (!emojiOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setEmojiOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEmojiOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [emojiOpen]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || submitting) return;
    const ok = await onSubmitComment(trimmed);
    if (ok) {
      setText('');
      setEmojiOpen(false);
    }
  };

  const viewAllText =
    commentCount === 1
      ? tr('feed.viewOneComment')
      : commentCount > 1
        ? tr('feed.viewAllComments', { count: commentCount.toLocaleString('en-US') })
        : '';

  const bottomTimestamp = formatFeedBottomTimestamp(createdAt);

  return (
    <>
      {(commentCount > 0 || previewComments.length > 0) && (
        <div className={styles.commentsBlock}>
          {commentCount > 0 && (
            <Link href={`/p/${encodeURIComponent(postId)}`} scroll={false} className={styles.viewAllLink}>
              {viewAllText}
            </Link>
          )}
          {previewComments.slice(0, 2).map((c) => {
            const name = !isRawIdLike(c.resolvedUsername) ? c.resolvedUsername : 'GenX user';
            return (
              <div key={c.id} className={styles.inlineComment}>
                <Link href={`/u/${encodeURIComponent(name)}`} className={styles.inlineCommentUser}>
                  {name}
                </Link>
                <span>{c.body}</span>
              </div>
            );
          })}
        </div>
      )}

      {bottomTimestamp && (
        <Link href={`/p/${encodeURIComponent(postId)}`} scroll={false} className={styles.bottomTime}>
          <time dateTime={createdAt}>{bottomTimestamp}</time>
        </Link>
      )}

      {canComment && (
        <form ref={formRef} className={styles.commentForm} onSubmit={(e) => void handleSubmit(e)}>
          <button
            type="button"
            className={styles.emojiBtn}
            aria-label={tr('feed.addEmoji')}
            aria-expanded={emojiOpen}
            onClick={() => setEmojiOpen((v) => !v)}
          >
            <Smile size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>

          {emojiOpen && (
            <div className={styles.emojiPopover} role="dialog" aria-label={tr('feed.addEmoji')}>
              {QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  className={styles.emojiPick}
                  onClick={() => {
                    setText((prev) => `${prev}${emoji}`);
                    setEmojiOpen(false);
                    inputRef.current?.focus();
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          <input
            ref={inputRef}
            className={styles.commentInput}
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={2200}
            aria-label={tr('feed.addCommentPlaceholder')}
            placeholder={tr('feed.addCommentPlaceholder')}
          />

          {text.trim().length > 0 && (
            <button
              type="submit"
              className={styles.postCommentBtn}
              disabled={submitting}
            >
              {tr('feed.postShort')}
            </button>
          )}
        </form>
      )}
    </>
  );
}
