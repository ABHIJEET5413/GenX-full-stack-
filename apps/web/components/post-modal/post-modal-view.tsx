'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError } from '../../lib/error-messages';
import {
  formatFeedRelativeTime,
  formatFeedTooltipDate,
  normalizeFeedAuthor,
  parseCaptionSegments,
} from '../../lib/feed-format';
import { emitPostSync } from '../../lib/post-sync-bus';
import { socialApi } from '../../lib/social-api';
import type { CollectionRecord } from '../../lib/social-types';
import { usePostCommentsController } from '../../lib/use-post-comments';
import { useAuth, useLocale } from '../app-providers';
import { LockedFeatureNotice } from '../locked-feature-notice';
import { PostMedia } from '../post-card/post-media';
import { PostMenuModal } from '../post-card/post-menu-modal';
import { ShareModal } from '../share-modal/share-modal';
import { PostCommentItem } from './post-comment-item';
import { PostModalFooter } from './post-modal-footer';
import { PostModalHeader } from './post-modal-header';
import s from './post-modal.module.css';

export function PostModalView({
  postId,
  isModal,
  onOpenShare,
}: {
  postId: string;
  isModal: boolean;
  onOpenShare?: (postId: string) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const highlightCommentId = searchParams?.get('comment') ?? null;
  const { user } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const isAnonymous = !user || user.accountType === 'ANONYMOUS';

  const handleClose = useCallback(() => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  }, [router]);

  const ctrl = usePostCommentsController(postId, user, isAnonymous, handleClose);
  const [body, setBody] = useState('');
  const [replyTarget, setReplyTarget] = useState<{ commentId: string; username: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [collections, setCollections] = useState<CollectionRecord[]>([]);
  const [menuBusy, setMenuBusy] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isAnonymous) return;
    void socialApi.listCollections().then((res) => setCollections(res.items)).catch(() => undefined);
  }, [isAnonymous]);

  useEffect(() => {
    if (!highlightCommentId || ctrl.status !== 'ready') return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`comment-${highlightCommentId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [highlightCommentId, ctrl.status, ctrl.comments.length]);

  useEffect(() => {
    if (!isModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !menuOpen && !collectionsOpen && !confirmDeleteOpen && !emojiOpen && !shareOpen) {
        e.preventDefault();
        handleClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isModal, menuOpen, collectionsOpen, confirmDeleteOpen, emojiOpen, shareOpen, handleClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || submitting || isAnonymous) return;
    setSubmitting(true);
    setBody('');
    const parentId = replyTarget?.commentId;
    setReplyTarget(null);
    setEmojiOpen(false);
    try {
      await ctrl.submitComment(trimmed, parentId);
      inputRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartReply = (rootCommentId: string, username: string) => {
    setReplyTarget({ commentId: rootCommentId, username });
    setBody((prev) => {
      const prefix = `@${username} `;
      return prev.startsWith(prefix) ? prev : `${prefix}${prev.trimStart()}`;
    });
    inputRef.current?.focus();
  };

  const handleCopyLink = async () => {
    const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/p/${postId}` : `/p/${postId}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      addToast('success', tr('feed.linkCopied'));
    } catch {
      addToast('error', formatApiError(new Error('Clipboard unavailable')));
    }
  };

  const handleDeletePost = async () => {
    setMenuBusy(true);
    try {
      await socialApi.deletePost(postId);
      addToast('success', tr('profileV2.deletedToast'));
      setConfirmDeleteOpen(false);
      emitPostSync({ type: 'post-deleted', postId });
      handleClose();
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setMenuBusy(false);
    }
  };

  const post = ctrl.post;
  const author = post ? normalizeFeedAuthor(post.authorId, post.author, tr('guest.anonymousAuthor')) : null;
  const isOwnPost = Boolean(!isAnonymous && user?.id && post?.authorId === user.id);

  const innerContent = (
    <div
      className={isModal ? s.dialog : s.standaloneDialog}
      role={isModal ? 'dialog' : 'article'}
      aria-modal={isModal || undefined}
      aria-label={tr('feed.commentsTitle')}
      onClick={(e) => e.stopPropagation()}
    >
      {ctrl.status === 'loading' && (
        <div className={s.stateCard}>
          <Spinner size="md" />
        </div>
      )}

      {ctrl.status === 'unavailable' && (
        <div className={s.stateCard}>
          <h2 style={{ margin: 0, fontSize: 18 }}>{tr('feed.postUnavailable')}</h2>
          <p style={{ margin: 0, color: 'var(--muted)', maxWidth: 360 }}>{tr('feed.postUnavailableDesc')}</p>
          {isModal ? (
            <Button type="button" size="sm" variant="secondary" onClick={handleClose}>
              Go back
            </Button>
          ) : (
            <Link href="/">
              <Button type="button" size="sm" variant="secondary">Go home</Button>
            </Link>
          )}
        </div>
      )}

      {ctrl.status === 'error' && (
        <div className={s.stateCard} role="alert">
          <p style={{ margin: 0 }}>{ctrl.errorMsg}</p>
          <Button type="button" size="sm" onClick={() => void ctrl.reload()}>{tr('feed.retry')}</Button>
        </div>
      )}

      {ctrl.status === 'ready' && post && author && (
        <>
          <div className={s.mediaPane}>
            <PostMedia
              media={post.media}
              clampAspect={false}
              stageClassName={s.modalMediaStage}
              onDoubleTapLike={isAnonymous ? undefined : () => void ctrl.togglePostLike(true)}
            />
          </div>

          <div className={s.sidePane}>
            <PostModalHeader
              isModal={isModal}
              isAnonymous={isAnonymous}
              isOwnPost={isOwnPost}
              authorId={post.authorId}
              author={author}
              location={post.location}
              followStatus={ctrl.followStatus}
              targetIsPrivate={Boolean(post.author?.isPrivate)}
              onFollowChange={ctrl.setFollowStatus}
              onOpenMenu={() => setMenuOpen(true)}
              onClose={handleClose}
            />

            <div className={s.scrollArea}>
              {post.caption && (
                <div className={s.captionRow}>
                  {author.avatarUrl ? (
                    <img src={author.avatarUrl} alt={author.username} width={32} height={32} className={s.commentAvatarImg} />
                  ) : (
                    <span className={s.commentAvatarFallback}>{author.initial}</span>
                  )}
                  <div className={s.commentBodyCol}>
                    <div className={s.commentText}>
                      {author.handleHref ? (
                        <Link href={author.handleHref} className={s.commentUsername}>{author.username}</Link>
                      ) : (
                        <span className={s.commentUsername}>{author.username}</span>
                      )}
                      <span>
                        {parseCaptionSegments(post.caption).map((seg, idx) =>
                          seg.type === 'text' ? (
                            <span key={idx}>{seg.value}</span>
                          ) : (
                            <Link key={idx} href={seg.target} className={s.tokenLink}>{seg.value}</Link>
                          ),
                        )}
                      </span>
                    </div>
                    <div className={s.commentMetaRow}>
                      <time dateTime={post.createdAt} title={formatFeedTooltipDate(post.createdAt)}>
                        {formatFeedRelativeTime(post.createdAt)}
                      </time>
                    </div>
                  </div>
                </div>
              )}

              {isAnonymous ? (
                <LockedFeatureNotice feature="Comments & likes" />
              ) : ctrl.commentsLoading ? (
                <div className={s.commentsEmpty}><Spinner size="sm" /></div>
              ) : ctrl.comments.length === 0 ? (
                <p className={s.commentsEmpty}>{tr('feed.noCommentsYet')}</p>
              ) : (
                <>
                  {ctrl.comments.map((c) => (
                    <PostCommentItem
                      key={c.id}
                      comment={c}
                      postAuthorId={post.authorId ?? ''}
                      viewerId={user?.id}
                      highlightId={highlightCommentId}
                      repliesExpanded={Boolean(ctrl.expandedReplies[c.id])}
                      repliesLoading={Boolean(ctrl.repliesLoading[c.id])}
                      repliesCursor={ctrl.repliesCursor[c.id]}
                      onReply={handleStartReply}
                      onToggleLike={(item) => void ctrl.toggleCommentLike(item)}
                      onDelete={(item) => void ctrl.deleteComment(item, tr('feed.commentDeleted'))}
                      onRetry={(failed) => void ctrl.submitComment(failed.body, failed.parentId ?? failed.parentCommentId ?? undefined, failed.id)}
                      onExpandReplies={(id) => void ctrl.expandReplies(id)}
                      onCollapseReplies={(id) => ctrl.collapseReplies(id)}
                      onLoadMoreReplies={(id) => void ctrl.loadReplies(id, ctrl.repliesCursor[id])}
                    />
                  ))}
                  {ctrl.commentsCursor && (
                    <button type="button" className={s.loadMoreBtn} disabled={ctrl.loadingMore} onClick={() => void ctrl.loadMoreComments()}>
                      {ctrl.loadingMore ? '…' : tr('feed.viewMoreReplies')}
                    </button>
                  )}
                </>
              )}
            </div>

            {!isAnonymous && (
              <PostModalFooter
                createdAt={post.createdAt}
                liked={ctrl.liked}
                likeCount={ctrl.likeCount}
                saved={ctrl.saved}
                body={body}
                submitting={submitting}
                replyTarget={replyTarget}
                inputRef={inputRef}
                onChangeBody={setBody}
                onCancelReply={() => setReplyTarget(null)}
                onToggleLike={() => void ctrl.togglePostLike(false)}
                onToggleSave={() => void ctrl.togglePostSave(tr('profileV2.savedToast'), tr('profileV2.unsavedToast'))}
                onOpenShare={() => (onOpenShare ? onOpenShare(postId) : setShareOpen(true))}
                onSubmit={(e) => void handleSubmit(e)}
                onEmojiModalStateChange={setEmojiOpen}
              />
            )}
          </div>
        </>
      )}

      {!isAnonymous && post && author && (
        <>
          <PostMenuModal
            menuOpen={menuOpen}
            collectionsOpen={collectionsOpen}
            confirmDeleteOpen={confirmDeleteOpen}
            isOwnPost={isOwnPost}
            pinned={ctrl.pinned}
            archived={ctrl.archived}
            profileHref={author.handleHref}
            collections={collections}
            busy={menuBusy}
            onCloseMenu={() => setMenuOpen(false)}
            onCloseCollections={() => setCollectionsOpen(false)}
            onOpenCollections={() => setCollectionsOpen(true)}
            onCloseDeleteConfirm={() => setConfirmDeleteOpen(false)}
            onOpenDeleteConfirm={() => setConfirmDeleteOpen(true)}
            onTogglePin={() => {
              setMenuBusy(true);
              void (ctrl.pinned ? socialApi.unpin(postId) : socialApi.pin(postId))
                .then(() => { ctrl.setPinned(!ctrl.pinned); addToast('success', ctrl.pinned ? tr('feed.unpin') : tr('feed.pinnedBadge')); })
                .catch((err) => addToast('error', formatApiError(err)))
                .finally(() => setMenuBusy(false));
            }}
            onToggleArchive={() => {
              setMenuBusy(true);
              void (ctrl.archived ? socialApi.unarchive(postId) : socialApi.archive(postId))
                .then(() => { ctrl.setArchived(!ctrl.archived); addToast('success', ctrl.archived ? tr('archivePage.restoredToast') : tr('profileV2.archivedToast')); })
                .catch((err) => addToast('error', formatApiError(err)))
                .finally(() => setMenuBusy(false));
            }}
            onDeletePost={() => void handleDeletePost()}
            onCopyLink={() => void handleCopyLink()}
            onPickCollection={async (cid) => {
              await socialApi.addCollectionItem(cid, postId);
              addToast('success', tr('feed.savedToCollection'));
              setCollectionsOpen(false);
            }}
            onCreateCollection={async (name) => {
              const c = await socialApi.createCollection(name, true);
              setCollections((prev) => [c, ...prev]);
              return c;
            }}
          />
          <ShareModal open={shareOpen} postId={postId} onClose={() => setShareOpen(false)} />
        </>
      )}
    </div>
  );

  if (!isModal) return <div className={s.standaloneWrap}>{innerContent}</div>;

  return (
    <div className={s.backdrop} role="presentation" onClick={handleClose}>
      <button type="button" className={s.closeOverlayBtn} aria-label="Close modal" onClick={handleClose}>
        <X size={22} strokeWidth={2} />
      </button>
      {innerContent}
    </div>
  );
}
