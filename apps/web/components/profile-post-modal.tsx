'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { Button, Modal, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError, shortUserId } from '../lib/error-messages';
import { socialApi, type CommentRecord, type ProfileGridPostItem } from '../lib/social-api';
import { useLocale } from './app-providers';
import styles from './profile-post-modal.module.css';

export function ProfilePostModal({
  post,
  isOwnPost,
  onClose,
  onSavedChange,
  onArchived,
  onDeleted,
}: {
  post: ProfileGridPostItem | null;
  isOwnPost: boolean;
  onClose: () => void;
  onSavedChange?: (postId: string, saved: boolean) => void;
  onArchived?: (postId: string) => void;
  onDeleted?: (postId: string) => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [slide, setSlide] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [saved, setSaved] = useState(false);
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!post) return;
    setSlide(0);
    setLiked(post.isLikedByMe);
    setLikesCount(post.likeCount);
    setSaved(post.isSavedByMe);
    setConfirmDelete(false);
    setCommentBody('');
    setLoadingComments(true);
    void socialApi
      .getComments(post.id, undefined, undefined, 20)
      .then((res) => setComments(res.items))
      .catch(() => setComments([]))
      .finally(() => setLoadingComments(false));
  }, [post]);

  if (!post) return null;

  const mediaList = post.media ?? [];
  const activeMedia = mediaList[slide] ?? mediaList[0];
  const isVideo = activeMedia?.contentType?.startsWith('video/') || post.kind === 'REEL';

  const toggleLike = async () => {
    const next = !liked;
    setLiked(next);
    setLikesCount((c) => Math.max(0, c + (next ? 1 : -1)));
    try {
      if (next) await socialApi.like(post.id);
      else await socialApi.unlike(post.id);
    } catch (err) {
      setLiked(!next);
      setLikesCount((c) => Math.max(0, c + (next ? -1 : 1)));
      addToast('error', formatApiError(err));
    }
  };

  const toggleSave = async () => {
    const next = !saved;
    setSaved(next);
    onSavedChange?.(post.id, next);
    try {
      if (next) {
        await socialApi.savePost(post.id);
        addToast('success', tr('profileV2.savedToast'));
      } else {
        await socialApi.unsavePost(post.id);
        addToast('success', tr('profileV2.unsavedToast'));
      }
    } catch (err) {
      setSaved(!next);
      onSavedChange?.(post.id, !next);
      addToast('error', formatApiError(err));
    }
  };

  const handleArchive = async () => {
    setBusy(true);
    try {
      await socialApi.archive(post.id);
      addToast('success', tr('profileV2.archivedToast'));
      onArchived?.(post.id);
      onClose();
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await socialApi.deletePost(post.id);
      addToast('success', tr('profileV2.deletedToast'));
      onDeleted?.(post.id);
      onClose();
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCommentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = commentBody.trim();
    if (!trimmed) return;
    try {
      const created = await socialApi.comment(post.id, trimmed);
      setComments((prev) => [created, ...prev]);
      setCommentBody('');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <Modal open={Boolean(post)} onClose={onClose} title={post.kind === 'REEL' ? 'Reel' : 'Post'} size="lg">
      <div className={styles.viewerGrid}>
        <div className={styles.mediaPane}>
          {activeMedia?.url ? (
            isVideo ? (
              <video src={activeMedia.url} controls playsInline className={styles.mediaAsset} />
            ) : (
              <img src={activeMedia.url} alt={activeMedia.altText ?? post.caption ?? 'Post media'} className={styles.mediaAsset} />
            )
          ) : null}
          {mediaList.length > 1 && (
            <>
              <button
                type="button"
                className={`${styles.navBtn} ${styles.navPrev}`}
                aria-label="Previous slide"
                onClick={() => setSlide((s) => (s - 1 + mediaList.length) % mediaList.length)}
              >
                ‹
              </button>
              <button
                type="button"
                className={`${styles.navBtn} ${styles.navNext}`}
                aria-label="Next slide"
                onClick={() => setSlide((s) => (s + 1) % mediaList.length)}
              >
                ›
              </button>
            </>
          )}
        </div>

        <div className={styles.detailsPane}>
          {post.caption && <p className={styles.caption}>{post.caption}</p>}
          <span className={styles.metaText}>
            {likesCount} likes · {comments.length || post.commentCount} comments · {new Date(post.createdAt).toLocaleDateString()}
          </span>

          <div className={styles.actionRow}>
            <Button type="button" size="sm" variant={liked ? 'primary' : 'secondary'} onClick={() => void toggleLike()}>
              {liked ? '♥' : '♡'} {likesCount}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={saved ? 'primary' : 'secondary'}
              aria-pressed={saved}
              onClick={() => void toggleSave()}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              {saved ? tr('profileV2.unsaveAction') : tr('profileV2.saveAction')}
            </Button>
            <Link href={`/post/${post.id}`} onClick={onClose} style={{ fontSize: '0.84rem', color: 'var(--accent)' }}>
              Open thread →
            </Link>
            {isOwnPost && (
              <>
                <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => void handleArchive()}>
                  {tr('profileV2.archiveAction')}
                </Button>
                <Button type="button" size="sm" variant="danger" disabled={busy} onClick={() => setConfirmDelete(true)}>
                  {tr('profileV2.deleteAction')}
                </Button>
              </>
            )}
          </div>

          {confirmDelete && (
            <div className={styles.actionRow}>
              <span className={styles.metaText}>{tr('profileV2.deletePostConfirm')}</span>
              <Button type="button" size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                {tr('profileV2.cancel')}
              </Button>
              <Button type="button" size="sm" variant="danger" loading={busy} onClick={() => void handleDelete()}>
                {tr('profileV2.deleteAction')}
              </Button>
            </div>
          )}

          <div className={styles.commentsList}>
            {loadingComments ? (
              <Spinner size="sm" />
            ) : comments.length === 0 ? (
              <span className={styles.metaText}>No comments yet.</span>
            ) : (
              comments.map((c) => (
                <div key={c.id} className={styles.commentRow}>
                  <strong>{c.authorUsername || shortUserId(c.authorId)}</strong> {c.body}
                </div>
              ))
            )}
          </div>

          <form onSubmit={(e) => void handleCommentSubmit(e)} className={styles.commentForm}>
            <input
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Add a comment…"
              aria-label="Add a comment"
              className={styles.commentInput}
            />
            <Button type="submit" size="sm">
              Post
            </Button>
          </form>
        </div>
      </div>
    </Modal>
  );
}
