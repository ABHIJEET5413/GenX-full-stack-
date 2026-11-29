'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useToast } from '@genx/ui-kit';
import { formatLikeCount, normalizeFeedAuthor } from '../lib/feed-format';
import { subscribePostSync } from '../lib/post-sync-bus';
import {
  hydrateFeedPostExtras,
  resolveCommentsWithAuthors,
  type HydratedComment,
} from '../lib/feed-hydration';
import { socialApi } from '../lib/social-api';
import type { CollectionRecord, FeedPost, ProfileV2View } from '../lib/social-types';
import { useAuth, useLocale } from './app-providers';
import { PostActions } from './post-card/post-actions';
import { PostCaption } from './post-card/post-caption';
import { PostComments } from './post-card/post-comments';
import { PostHeader } from './post-card/post-header';
import { PostMedia } from './post-card/post-media';
import { PostMenuModal } from './post-card/post-menu-modal';
import { PostViewerDialogs } from './post-modal/post-viewer-dialogs';
import { usePostViewerActions } from './post-modal/use-post-viewer-actions';
import { ShareModal } from './share-modal/share-modal';
import styles from './post-card/post-card.module.css';

interface PostCardProps {
  post: FeedPost;
  collections: CollectionRecord[];
  onCreateCollection: (name: string) => Promise<CollectionRecord | null>;
  onAction: (operation: () => Promise<void>, successMessage?: string) => Promise<boolean>;
  onDeleted?: (postId: string) => void;
}

export function PostCard({
  post,
  collections,
  onCreateCollection,
  onAction,
  onDeleted,
}: PostCardProps) {
  const { tr } = useLocale();
  const { user } = useAuth();
  const { addToast } = useToast();

  const isAnonymousView = user?.accountType === 'ANONYMOUS' || !post.authorId;
  const isOwnPost = Boolean(!isAnonymousView && user?.id && post.authorId === user.id);

  const [authorProfile, setAuthorProfile] = useState<ProfileV2View | null>(null);
  const [liked, setLiked] = useState(Boolean(post.isLikedByMe));
  const [likeCount, setLikeCount] = useState<number>(post.likeCount ?? 0);
  const [saved, setSaved] = useState(Boolean(post.isSavedByMe));
  const [pinned, setPinned] = useState(Boolean(post.pinnedAt));
  const [archived, setArchived] = useState(post.status === 'ARCHIVED');
  const [commentCount, setCommentCount] = useState<number>(post.commentCount ?? 0);
  const [previewComments, setPreviewComments] = useState<HydratedComment[]>([]);
  const [likeBusy, setLikeBusy] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [menuBusy, setMenuBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [followStatus, setFollowStatus] = useState<'NONE' | 'PENDING' | 'FOLLOWING'>(
    post.author?.followStatus ?? (post.author?.isFollowedByMe ? 'FOLLOWING' : 'NONE'),
  );

  const viewerActions = usePostViewerActions(
    post.id,
    {
      ...post,
      status: archived ? 'ARCHIVED' : (post.status ?? 'PUBLISHED'),
      pinnedAt: pinned ? (post.pinnedAt ?? new Date().toISOString()) : null,
      scheduledAt: null,
      likeCount,
      commentCount,
    },
    setFollowStatus,
    () => onDeleted?.(post.id),
  );

  useEffect(() => {
    let active = true;
    void hydrateFeedPostExtras(post, isAnonymousView).then((extras) => {
      if (!active) return;
      if (extras.authorProfile) setAuthorProfile(extras.authorProfile);
      if (extras.detail) {
        setLikeCount(extras.detail.likeCount ?? 0);
        setCommentCount(extras.detail.commentCount ?? 0);
        if (typeof extras.detail.isLikedByMe === 'boolean') setLiked(extras.detail.isLikedByMe);
        if (typeof extras.detail.isSavedByMe === 'boolean') setSaved(extras.detail.isSavedByMe);
        setPinned(Boolean(extras.detail.pinnedAt));
        setArchived(extras.detail.status === 'ARCHIVED');
      }
      if (extras.comments.length > 0) setPreviewComments(extras.comments);
    });
    return () => {
      active = false;
    };
  }, [post.id, post.authorId, isAnonymousView]);

  useEffect(() => {
    return subscribePostSync((ev) => {
      if (ev.type === 'like' && ev.postId === post.id) {
        setLiked(ev.liked);
        setLikeCount(ev.likeCount);
      } else if (ev.type === 'save' && ev.postId === post.id) {
        setSaved(ev.saved);
      } else if (ev.type === 'comment-added' && ev.postId === post.id) {
        setCommentCount(ev.commentCount);
        const added = ev.comment;
        if (added && !(added.parentId ?? added.parentCommentId)) {
          setPreviewComments((prev) => {
            if (prev.some((c) => c.id === added.id)) return prev;
            const uname = added.author?.username ?? added.authorUsername ?? 'you';
            return [...prev.slice(-1), { ...added, resolvedUsername: uname }];
          });
        }
      } else if (ev.type === 'comment-removed' && ev.postId === post.id) {
        setCommentCount(ev.commentCount);
        if (ev.commentId) {
          setPreviewComments((prev) => prev.filter((c) => c.id !== ev.commentId));
        }
      } else if (ev.type === 'post-deleted' && ev.postId === post.id) {
        onDeleted?.(post.id);
      }
    });
  }, [post.id, onDeleted]);

  const resolvedAuthor = normalizeFeedAuthor(
    post.authorId,
    isAnonymousView
      ? post.author
      : {
          name: authorProfile?.name ?? post.author?.name ?? '',
          username: authorProfile?.username ?? post.author?.username ?? (isOwnPost ? (user?.username ?? '') : ''),
          avatarUrl: authorProfile?.avatarSmallUrl ?? authorProfile?.avatarUrl ?? post.author?.avatarUrl ?? (isOwnPost ? (user?.avatarSmallUrl ?? user?.avatarUrl ?? null) : null),
          verifiedBadge: Boolean(post.author?.verifiedBadge),
          activeStoryId: authorProfile?.activeStoryId ?? post.author?.activeStoryId ?? null,
        },
    tr('guest.anonymousAuthor'),
  );

  const toggleLike = async (onlyLike = false) => {
    if (isAnonymousView || likeBusy) return;
    if (onlyLike && liked) return;
    const next = onlyLike ? true : !liked;
    const delta = next ? 1 : -1;
    setLikeBusy(true);
    setLiked(next);
    setLikeCount((c) => Math.max(0, c + delta));
    try {
      const ok = await onAction(() => (next ? socialApi.like(post.id) : socialApi.unlike(post.id)));
      if (!ok) {
        setLiked(!next);
        setLikeCount((c) => Math.max(0, c - delta));
      }
    } finally {
      setLikeBusy(false);
    }
  };

  const toggleSave = async () => {
    if (isAnonymousView) return;
    const next = !saved;
    setSaved(next);
    const ok = await onAction(
      () => (next ? socialApi.savePost(post.id) : socialApi.unsavePost(post.id)),
      next ? tr('profileV2.savedToast') : tr('profileV2.unsavedToast'),
    );
    if (!ok) setSaved(!next);
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/p/${post.id}` : `/p/${post.id}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      addToast('success', tr('feed.linkCopied'));
    } catch {
      addToast('error', tr('feed.postUnavailable'));
    }
  };

  const handleCommentSubmit = async (body: string): Promise<boolean> => {
    setCommentSubmitting(true);
    try {
      let ok = false;
      await onAction(async () => {
        const created = await socialApi.comment(post.id, body);
        const [hydrated] = await resolveCommentsWithAuthors([created], false);
        const fallbackItem: HydratedComment = hydrated ?? {
          ...created,
          resolvedUsername: user?.username || 'you',
        };
        setPreviewComments((prev) => [...prev.slice(-1), fallbackItem]);
        setCommentCount((c) => c + 1);
        ok = true;
      });
      return ok;
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleTogglePin = async () => {
    const next = !pinned;
    setMenuBusy(true);
    try {
      const ok = await onAction(
        () => (next ? socialApi.pin(post.id) : socialApi.unpin(post.id)),
        next ? tr('feed.pinnedBadge') : tr('feed.unpin'),
      );
      if (ok) setPinned(next);
    } finally {
      setMenuBusy(false);
    }
  };

  const handleToggleArchive = async () => {
    const next = !archived;
    setMenuBusy(true);
    try {
      const ok = await onAction(
        () => (next ? socialApi.archive(post.id) : socialApi.unarchive(post.id)),
        next ? tr('profileV2.archivedToast') : tr('archivePage.restoredToast'),
      );
      if (ok) {
        setArchived(next);
        if (next) onDeleted?.(post.id);
      }
    } finally {
      setMenuBusy(false);
    }
  };

  const handleDeletePost = async () => {
    setMenuBusy(true);
    try {
      const ok = await onAction(() => socialApi.deletePost(post.id), tr('profileV2.deletedToast'));
      if (ok) {
        setConfirmDeleteOpen(false);
        onDeleted?.(post.id);
      }
    } finally {
      setMenuBusy(false);
    }
  };

  const handlePickCollection = async (collectionId: string) => {
    setMenuBusy(true);
    try {
      const ok = await onAction(
        () => socialApi.addCollectionItem(collectionId, post.id),
        tr('feed.savedToCollection'),
      );
      if (ok) setCollectionsOpen(false);
    } finally {
      setMenuBusy(false);
    }
  };

  return (
    <article className={styles.card}>
      <PostHeader
        postId={post.id}
        location={viewerActions.effectiveLocation}
        createdAt={post.createdAt}
        author={resolvedAuthor}
        pinned={pinned}
        archived={archived}
        showMenu={!isAnonymousView}
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
      />

      <PostMedia
        media={post.media}
        onDoubleTapLike={isAnonymousView ? undefined : () => void toggleLike(true)}
      />

      {!isAnonymousView ? (
        <>
          <PostActions
            postId={post.id}
            liked={liked}
            saved={saved}
            likeBusy={likeBusy}
            onToggleLike={() => void toggleLike(false)}
            onToggleSave={() => void toggleSave()}
            onShare={() => setShareOpen(true)}
            onOpenCollections={() => setCollectionsOpen(true)}
          />

          <div className={styles.likesRow}>
            {viewerActions.hideLikeCount && !isOwnPost ? (
              <span className={styles.likesZero}>{tr('feed.likedByOthers')}</span>
            ) : likeCount > 0 ? (
              <span>{formatLikeCount(likeCount)}</span>
            ) : (
              <span className={styles.likesZero}>{tr('feed.beFirstToLike')}</span>
            )}
          </div>

          <PostCaption caption={viewerActions.effectiveCaption} author={resolvedAuthor} />

          <PostComments
            postId={post.id}
            createdAt={post.createdAt}
            commentCount={commentCount}
            previewComments={previewComments}
            canComment={!viewerActions.commentsDisabled}
            submitting={commentSubmitting}
            onSubmitComment={handleCommentSubmit}
          />
        </>
      ) : (
        <div style={{ padding: '10px 4px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
          {likeCount > 0 && <span style={{ fontWeight: 600 }}>{formatLikeCount(likeCount)}</span>}
          <Link href="/complete-account" style={{ color: 'var(--accent)', textDecoration: 'none', marginLeft: 'auto' }}>
            🔒 {tr('guest.lockedPrompt')}
          </Link>
        </div>
      )}

      {!isAnonymousView && (
        <>
          <PostMenuModal
            menuOpen={menuOpen} collectionsOpen={collectionsOpen} confirmDeleteOpen={confirmDeleteOpen}
            isOwnPost={isOwnPost} pinned={pinned} archived={archived} profileHref={resolvedAuthor.handleHref}
            postHref={`/p/${encodeURIComponent(post.id)}`} hideLikeCount={viewerActions.hideLikeCount}
            commentsDisabled={viewerActions.commentsDisabled} isFollowingAuthor={followStatus === 'FOLLOWING'}
            collections={collections} busy={menuBusy || viewerActions.actionBusy}
            onCloseMenu={() => setMenuOpen(false)} onCloseCollections={() => setCollectionsOpen(false)}
            onOpenCollections={() => setCollectionsOpen(true)} onCloseDeleteConfirm={() => setConfirmDeleteOpen(false)}
            onOpenDeleteConfirm={() => setConfirmDeleteOpen(true)}
            onTogglePin={() => void handleTogglePin()} onToggleArchive={() => void handleToggleArchive()}
            onDeletePost={() => void handleDeletePost()} onCopyLink={() => void handleShare()}
            onEditPost={() => viewerActions.setEditOpen(true)}
            onToggleHideLikes={() => void viewerActions.patchPost({ hideLikeCount: !viewerActions.hideLikeCount })}
            onToggleCommentsDisabled={() => void viewerActions.patchPost({ commentsDisabled: !viewerActions.commentsDisabled })}
            onUnfollow={() => void viewerActions.handleUnfollow()} onMuteAuthor={() => void viewerActions.handleMuteAuthor()}
            onHidePost={viewerActions.handleHidePost} onReportPost={() => viewerActions.setReportOpen(true)}
            onAboutAccount={() => viewerActions.setAboutOpen(true)}
            onPickCollection={handlePickCollection} onCreateCollection={onCreateCollection}
          />
          <PostViewerDialogs
            author={resolvedAuthor} isPrivate={Boolean(authorProfile?.isPrivate ?? post.author?.isPrivate)}
            postCreatedAt={post.createdAt} caption={viewerActions.effectiveCaption} location={viewerActions.effectiveLocation}
            hideLikeCount={viewerActions.hideLikeCount} commentsDisabled={viewerActions.commentsDisabled}
            editOpen={viewerActions.editOpen} reportOpen={viewerActions.reportOpen} aboutOpen={viewerActions.aboutOpen}
            busy={viewerActions.actionBusy} onCloseEdit={() => viewerActions.setEditOpen(false)}
            onCloseReport={() => viewerActions.setReportOpen(false)} onCloseAbout={() => viewerActions.setAboutOpen(false)}
            onSubmitEdit={viewerActions.patchPost} onSubmitReport={viewerActions.handleReportPost}
          />
          <ShareModal open={shareOpen} postId={post.id} onClose={() => setShareOpen(false)} />
        </>
      )}
    </article>
  );
}
