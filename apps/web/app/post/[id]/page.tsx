'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { Avatar, Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../../components/app-providers';
import { AppShell } from '../../../components/app-shell';
import { LockedFeatureNotice } from '../../../components/locked-feature-notice';
import { MediaCarousel } from '../../../components/media-carousel';
import { formatApiError, isOfflineError, shortUserId } from '../../../lib/error-messages';
import { socialApi, type CommentRecord, type PostDetail } from '../../../lib/social-api';
import styles from './post-detail.module.css';

type LoadState = 'loading' | 'ready' | 'error' | 'offline';

export default function PostDetailPage() {
  const params = useParams<{ id: string }>();
  const postId = params?.id ?? '';
  const { tr } = useLocale();
  const { user, authStatus } = useAuth();
  const { addToast } = useToast();
  const isAnonymous = user?.accountType === 'ANONYMOUS';

  const [state, setState] = useState<LoadState>('loading');
  const [post, setPost] = useState<PostDetail | null>(null);
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [repliesByParent, setRepliesByParent] = useState<Record<string, CommentRecord[]>>({});
  const [replyTarget, setReplyTarget] = useState<CommentRecord | null>(null);
  const [body, setBody] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [archived, setArchived] = useState(false);

  const load = async () => {
    if (!postId || authStatus !== 'authenticated') return;
    setState('loading');
    setErrorMsg('');
    try {
      const [detail, commentPage] = await Promise.all([
        socialApi.getPost(postId),
        isAnonymous ? Promise.resolve({ items: [] as CommentRecord[] }) : socialApi.getComments(postId),
      ]);
      setPost(detail);
      setArchived(detail.status === 'ARCHIVED');
      setComments(commentPage.items);
      setState('ready');
    } catch (error) {
      setState(isOfflineError(error) ? 'offline' : 'error');
      setErrorMsg(formatApiError(error));
    }
  };

  useEffect(() => {
    void load();
  }, [postId, authStatus, isAnonymous]);

  useEffect(() => {
    if (state !== 'ready' || typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (!hash.startsWith('#comment-')) return;
    const targetId = hash.slice('#comment-'.length);
    const el = document.getElementById(`comment-${targetId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.style.outline = '2px solid var(--accent)';
      const t = setTimeout(() => { el.style.outline = 'none'; }, 2400);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [state, comments, repliesByParent]);

  const togglePostLike = async () => {
    if (!post) return;
    const currentlyLiked = Boolean(post.isLikedByMe);
    try {
      if (currentlyLiked) {
        await socialApi.unlike(post.id);
        setPost((p) => (p ? { ...p, isLikedByMe: false, likeCount: Math.max(0, p.likeCount - 1) } : p));
        addToast('info', 'Unliked.');
      } else {
        await socialApi.like(post.id);
        setPost((p) => (p ? { ...p, isLikedByMe: true, likeCount: p.likeCount + 1 } : p));
        addToast('success', 'Liked.');
      }
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  const toggleCommentLike = async (comment: CommentRecord, parentId?: string) => {
    const liked = Boolean(comment.isLikedByMe);
    try {
      if (liked) await socialApi.unlikeComment(comment.id);
      else await socialApi.likeComment(comment.id);
      const patch = (item: CommentRecord): CommentRecord =>
        item.id === comment.id
          ? {
              ...item,
              isLikedByMe: !liked,
              likeCount: Math.max(0, (item.likeCount ?? 0) + (liked ? -1 : 1)),
            }
          : item;
      if (parentId) {
        setRepliesByParent((prev) => ({ ...prev, [parentId]: (prev[parentId] ?? []).map(patch) }));
      } else {
        setComments((prev) => prev.map(patch));
      }
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  const loadReplies = async (parentId: string) => {
    try {
      const page = await socialApi.getComments(postId, parentId);
      setRepliesByParent((prev) => ({ ...prev, [parentId]: page.items }));
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  const submitComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim()) return;
    try {
      const created = await socialApi.comment(postId, body.trim(), replyTarget?.id);
      if (replyTarget) {
        setRepliesByParent((prev) => ({
          ...prev,
          [replyTarget.id]: [...(prev[replyTarget.id] ?? []), created],
        }));
      } else {
        setComments((prev) => [created, ...prev]);
      }
      setPost((prev) => (prev ? { ...prev, commentCount: prev.commentCount + 1 } : prev));
      setBody('');
      setReplyTarget(null);
      addToast('success', 'Comment posted.');
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  const runPostAction = async (fn: () => Promise<void>, label: string, onSuccess?: () => void) => {
    try {
      await fn();
      onSuccess?.();
      addToast('success', label);
    } catch (error) {
      addToast('error', formatApiError(error));
    }
  };

  return (
    <AppShell>
      <div className={styles.stack}>
        <Link href="/" className={styles.backLink}>← Back to feed</Link>

        {state === 'loading' && (
          <Card variant="flat" padding={28} className={styles.state} role="status">
            <Spinner size="md" />
            <p>Loading post…</p>
          </Card>
        )}

        {(state === 'error' || state === 'offline') && (
          <Card variant="flat" padding={28} className={styles.state} role="alert">
            <p>{state === 'offline' ? tr('feed.offline') : errorMsg}</p>
            <Button type="button" onClick={() => void load()}>Try again</Button>
          </Card>
        )}

        {state === 'ready' && post && (
          <>
            <Card variant="flat" padding={22}>
              <header className={styles.postHeader}>
                <Avatar name={post.authorId && !isAnonymous ? post.authorId.slice(0, 2).toUpperCase() : 'GU'} size="md" />
                <div className={styles.meta}>
                  {post.authorId && !isAnonymous ? (
                    <Link href={`/u/${post.authorId}`} className={styles.authorLink}>{shortUserId(post.authorId)}</Link>
                  ) : (
                    <strong>{post.author?.name ?? tr('guest.anonymousAuthor')}</strong>
                  )}
                  <small>{new Date(post.createdAt).toLocaleString()}{post.location ? ` · ${post.location}` : ''}</small>
                </div>
                <div className={styles.badges}>
                  {post.pinnedAt && <Badge variant="accent">Pinned</Badge>}
                  {archived && <Badge variant="warning">Archived</Badge>}
                  {post.scheduledAt && <Badge variant="default">Scheduled</Badge>}
                </div>
              </header>

              <MediaCarousel media={post.media} />
              <p className={styles.caption}>{post.caption || <em>Media post</em>}</p>
              <p className={styles.counts}>{post.likeCount} likes · {post.commentCount} comments</p>

              {!isAnonymous && (
                <div className={styles.actions}>
                  <Button type="button" size="sm" variant={post.isLikedByMe ? 'secondary' : 'ghost'} onClick={() => void togglePostLike()}>
                    {post.isLikedByMe ? `♥ ${tr('feed.like')}` : tr('feed.like')}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={post.isSavedByMe ? 'secondary' : 'ghost'}
                    aria-pressed={Boolean(post.isSavedByMe)}
                    onClick={() => {
                      const next = !post.isSavedByMe;
                      setPost((p) => (p ? { ...p, isSavedByMe: next } : p));
                      void runPostAction(
                        () => (next ? socialApi.savePost(post.id) : socialApi.unsavePost(post.id)),
                        next ? 'Saved.' : 'Removed from saved.',
                      ).catch(() => setPost((p) => (p ? { ...p, isSavedByMe: !next } : p)));
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill={post.isSavedByMe ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" style={{ verticalAlign: 'middle', marginRight: 4 }} aria-hidden="true">
                      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                    </svg>
                    {post.isSavedByMe ? 'Saved' : tr('feed.save')}
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => void runPostAction(() => (post.pinnedAt ? socialApi.unpin(post.id) : socialApi.pin(post.id)), post.pinnedAt ? 'Unpinned.' : 'Pinned.', () => setPost((p) => (p ? { ...p, pinnedAt: p.pinnedAt ? null : new Date().toISOString() } : p)))}>
                    {post.pinnedAt ? 'Unpin' : tr('feed.pin')}
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => void runPostAction(() => (archived ? socialApi.unarchive(post.id) : socialApi.archive(post.id)), archived ? 'Unarchived.' : 'Archived.', () => setArchived((a) => !a))}>
                    {archived ? 'Unarchive' : tr('feed.archive')}
                  </Button>
                </div>
              )}
            </Card>

            {isAnonymous ? (
              <LockedFeatureNotice feature="Likes & comments" />
            ) : (
              <Card variant="glass" padding={20}>
              <h2>Threaded comments</h2>
              <form onSubmit={submitComment} className={styles.commentForm}>
                {replyTarget && (
                  <div className={styles.replyBanner}>
                    <span>Replying to {shortUserId(replyTarget.authorId)}</span>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setReplyTarget(null)}>Cancel</Button>
                  </div>
                )}
                <div className={styles.commentRow}>
                  <input className={styles.commentInput} value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} placeholder="Write a comment or reply…" aria-label="Comment body" />
                  <Button type="submit" size="sm">{tr('feed.postComment')}</Button>
                </div>
              </form>

              {comments.length === 0 ? (
                <p className={styles.counts}>No comments yet. Start the thread.</p>
              ) : (
                <ul className={styles.comments}>
                  {comments.map((comment) => (
                    <li key={comment.id} id={`comment-${comment.id}`} className={styles.commentItem}>
                      <div className={styles.commentHead}>
                        <Link href={`/u/${comment.authorId}`} className={styles.authorLink}>{shortUserId(comment.authorId)}</Link>
                        <small>{new Date(comment.createdAt).toLocaleString()}</small>
                      </div>
                      <p className={styles.commentBody}>{comment.body}</p>
                      <div className={styles.commentTools}>
                        <Button type="button" size="sm" variant="ghost" onClick={() => void toggleCommentLike(comment)}>
                          {comment.isLikedByMe ? '♥' : '♡'} {comment.likeCount ?? 0}
                        </Button>
                        <Button type="button" size="sm" variant="ghost" onClick={() => setReplyTarget(comment)}>Reply</Button>
                        <Button type="button" size="sm" variant="ghost" onClick={() => void loadReplies(comment.id)}>Load replies</Button>
                      </div>
                      {(repliesByParent[comment.id]?.length ?? 0) > 0 && (
                        <ul className={styles.replies}>
                          {repliesByParent[comment.id]?.map((reply) => (
                            <li key={reply.id} id={`comment-${reply.id}`}>
                              <div className={styles.commentHead}>
                                <Link href={`/u/${reply.authorId}`} className={styles.authorLink}>{shortUserId(reply.authorId)}</Link>
                                <small>{new Date(reply.createdAt).toLocaleString()}</small>
                              </div>
                              <p className={styles.commentBody}>{reply.body}</p>
                              <div className={styles.commentTools}>
                                <Button type="button" size="sm" variant="ghost" onClick={() => void toggleCommentLike(reply, comment.id)}>
                                  {reply.isLikedByMe ? '♥' : '♡'} {reply.likeCount ?? 0}
                                </Button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              </Card>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
