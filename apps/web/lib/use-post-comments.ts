'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '@genx/ui-kit';
import { formatApiError, isOfflineError } from './error-messages';
import { emitPostSync, subscribePostSync } from './post-sync-bus';
import { socialApi } from './social-api';
import type { CommentRecord, PostDetail } from './social-types';
import {
  usePostRealtimeRoom,
  type PostCommentDeletedEvent,
  type PostCommentLikeEvent,
  type PostCommentNewEvent,
} from './use-post-realtime';

const dedupeComments = (items: CommentRecord[]): CommentRecord[] => {
  const seen = new Set<string>();
  const out: CommentRecord[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
};

export function usePostCommentsController(
  postId: string,
  user: { id: string; username?: string | null; name?: string | null; avatarSmallUrl?: string | null; avatarUrl?: string | null; accountType?: string } | null,
  isAnonymous: boolean,
  onPostDeleted?: () => void,
) {
  const { addToast } = useToast();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsCursor, setCommentsCursor] = useState<string | undefined>(undefined);
  const [loadingMore, setLoadingMore] = useState(false);

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [saved, setSaved] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [archived, setArchived] = useState(false);
  const [commentCount, setCommentCount] = useState(0);
  const [followStatus, setFollowStatus] = useState<'NONE' | 'PENDING' | 'FOLLOWING'>('NONE');

  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [repliesCursor, setRepliesCursor] = useState<Record<string, string | undefined>>({});
  const [repliesLoading, setRepliesLoading] = useState<Record<string, boolean>>({});
  const fetchedRepliesRef = useRef<Set<string>>(new Set());

  const loadPost = useCallback(async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const detail = await socialApi.getPost(postId);
      setPost(detail);
      setLiked(Boolean(detail.isLikedByMe ?? detail.likedByMe));
      setLikeCount(detail.likeCount ?? 0);
      setSaved(Boolean(detail.isSavedByMe ?? detail.savedByMe));
      setPinned(Boolean(detail.pinnedAt));
      setArchived(detail.status === 'ARCHIVED');
      setCommentCount(detail.commentCount ?? 0);
      setFollowStatus(detail.author?.followStatus ?? (detail.author?.isFollowedByMe ? 'FOLLOWING' : 'NONE'));
      setStatus('ready');

      if (!isAnonymous) {
        setCommentsLoading(true);
        try {
          const page = await socialApi.getComments(postId, undefined, undefined, 20);
          setComments(page.items);
          setCommentsCursor(page.nextCursor);
        } catch {
          setComments([]);
        } finally {
          setCommentsLoading(false);
        }
      }
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'POST_NOT_FOUND' || code === 'PRIVATE_ACCOUNT' || code === 'FORBIDDEN' || code === 'PROFILE_UNAVAILABLE') {
        setStatus('unavailable');
      } else {
        setStatus('error');
        setErrorMsg(isOfflineError(err) ? 'You are offline.' : formatApiError(err));
      }
    }
  }, [postId, isAnonymous]);

  useEffect(() => {
    void loadPost();
  }, [loadPost]);

  useEffect(() => {
    return subscribePostSync((ev) => {
      if (ev.type === 'like' && ev.postId === postId) {
        setLiked(ev.liked);
        setLikeCount(ev.likeCount);
      } else if (ev.type === 'save' && ev.postId === postId) {
        setSaved(ev.saved);
      } else if (ev.type === 'comment-added' && ev.postId === postId) {
        setCommentCount(ev.commentCount);
      } else if (ev.type === 'comment-removed' && ev.postId === postId) {
        setCommentCount(ev.commentCount);
      } else if (ev.type === 'post-deleted' && ev.postId === postId) {
        onPostDeleted?.();
      } else if (ev.type === 'follow' && post?.authorId === ev.authorId) {
        setFollowStatus(ev.followStatus);
      }
    });
  }, [postId, post?.authorId, onPostDeleted]);

  const onCommentNew = useCallback(
    (ev: PostCommentNewEvent) => {
      const incoming = ev.comment;
      if (typeof ev.commentCount === 'number') setCommentCount(ev.commentCount);
      if (!incoming) return;
      const rootId = incoming.parentId ?? incoming.parentCommentId;
      if (rootId) {
        setComments((prev) =>
          prev.map((c) => {
            if (c.id !== rootId) return c;
            const existing = c.replies ?? [];
            if (existing.some((r) => r.id === incoming.id)) return c;
            const pendingIdx = existing.findIndex(
              (r) => r.pending && r.authorId === incoming.authorId && r.body === incoming.body,
            );
            if (pendingIdx >= 0) {
              const replaced = existing.map((r, idx) => (idx === pendingIdx ? incoming : r));
              return { ...c, replies: replaced };
            }
            return {
              ...c,
              replyCount: (c.replyCount ?? existing.length) + 1,
              replies: [...existing, incoming],
            };
          }),
        );
      } else {
        setComments((prev) => {
          if (prev.some((c) => c.id === incoming.id)) return prev;
          const pendingIdx = prev.findIndex(
            (c) => c.pending && c.authorId === incoming.authorId && c.body === incoming.body,
          );
          if (pendingIdx >= 0) {
            return dedupeComments(prev.map((c, idx) => (idx === pendingIdx ? incoming : c)));
          }
          return dedupeComments([incoming, ...prev]);
        });
      }
    },
    [],
  );

  const onCommentDeleted = useCallback((ev: PostCommentDeletedEvent) => {
    const doomedId = ev.id ?? ev.commentId;
    if (typeof ev.commentCount === 'number') setCommentCount(ev.commentCount);
    if (!doomedId) return;
    setComments((prev) =>
      prev
        .filter((c) => c.id !== doomedId)
        .map((c) => {
          if (!c.replies?.some((r) => r.id === doomedId)) return c;
          const nextReplies = c.replies.filter((r) => r.id !== doomedId);
          return { ...c, replies: nextReplies, replyCount: Math.max(0, (c.replyCount ?? 1) - 1) };
        }),
    );
  }, []);

  const onCommentLike = useCallback(
    (ev: PostCommentLikeEvent) => {
      const patch = (item: CommentRecord): CommentRecord =>
        item.id === ev.commentId
          ? {
              ...item,
              likeCount: ev.likeCount,
              ...(ev.actorId === user?.id ? { likedByMe: ev.liked, isLikedByMe: ev.liked } : {}),
            }
          : item;
      setComments((prev) =>
        prev.map((c) => ({
          ...patch(c),
          ...(c.replies ? { replies: c.replies.map(patch) } : {}),
        })),
      );
    },
    [user?.id],
  );

  usePostRealtimeRoom(postId, status === 'ready' && !isAnonymous, {
    onCommentNew,
    onCommentDeleted,
    onCommentLike,
  });

  const loadMoreComments = async () => {
    if (!commentsCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await socialApi.getComments(postId, undefined, commentsCursor, 20);
      setComments((prev) => dedupeComments([...prev, ...page.items]));
      setCommentsCursor(page.nextCursor);
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setLoadingMore(false);
    }
  };

  const loadReplies = async (commentId: string, cursor?: string) => {
    setRepliesLoading((p) => ({ ...p, [commentId]: true }));
    try {
      const page = await socialApi.getCommentReplies(commentId, cursor, 20);
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? { ...c, replies: cursor ? dedupeComments([...(c.replies ?? []), ...page.items]) : page.items }
            : c,
        ),
      );
      setRepliesCursor((p) => ({ ...p, [commentId]: page.nextCursor }));
      fetchedRepliesRef.current.add(commentId);
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setRepliesLoading((p) => ({ ...p, [commentId]: false }));
    }
  };

  const expandReplies = async (commentId: string) => {
    setExpandedReplies((p) => ({ ...p, [commentId]: true }));
    if (!fetchedRepliesRef.current.has(commentId)) {
      await loadReplies(commentId);
    }
  };

  const collapseReplies = (commentId: string) => {
    setExpandedReplies((p) => ({ ...p, [commentId]: false }));
  };

  const submitComment = async (body: string, parentId?: string, replaceTempId?: string): Promise<boolean> => {
    const tempId = replaceTempId ?? `temp-${crypto.randomUUID()}`;
    const optimistic: CommentRecord = {
      id: tempId,
      postId,
      authorId: user?.id ?? 'me',
      author: {
        id: user?.id ?? 'me',
        username: user?.username ?? 'you',
        name: user?.name ?? user?.username ?? 'You',
        avatarUrl: user?.avatarSmallUrl ?? user?.avatarUrl ?? null,
        verified: false,
      },
      authorUsername: user?.username ?? 'you',
      parentId: parentId ?? null,
      parentCommentId: parentId ?? null,
      body,
      likeCount: 0,
      likedByMe: false,
      isLikedByMe: false,
      replyCount: 0,
      pending: true,
      failed: false,
      createdAt: new Date().toISOString(),
    };

    if (parentId) {
      setExpandedReplies((p) => ({ ...p, [parentId]: true }));
      setComments((prev) =>
        prev.map((c) => {
          if (c.id !== parentId) return c;
          const withoutTemp = (c.replies ?? []).filter((r) => r.id !== tempId);
          return { ...c, replies: [...withoutTemp, optimistic], ...(replaceTempId ? {} : { replyCount: (c.replyCount ?? 0) + 1 }) };
        }),
      );
    } else {
      setComments((prev) => [optimistic, ...prev.filter((c) => c.id !== tempId)]);
    }
    if (!replaceTempId) setCommentCount((n) => n + 1);

    try {
      const created = await socialApi.comment(postId, body, parentId);
      const nextCount = typeof created.commentCount === 'number' ? created.commentCount : commentCount + (replaceTempId ? 0 : 1);
      setCommentCount(nextCount);
      if (parentId) {
        setComments((prev) =>
          prev.map((c) => {
            if (c.id !== parentId) return c;
            const list = c.replies ?? [];
            const withoutTemp = list.filter((r) => r.id !== tempId && r.id !== created.id);
            return { ...c, replies: [...withoutTemp, created] };
          }),
        );
      } else {
        setComments((prev) => dedupeComments(prev.map((c) => (c.id === tempId ? created : c))));
      }
      emitPostSync({ type: 'comment-added', postId, commentCount: nextCount, comment: created });
      return true;
    } catch (err) {
      addToast('error', formatApiError(err));
      if (parentId) {
        setComments((prev) =>
          prev.map((c) =>
            c.id === parentId
              ? { ...c, replies: (c.replies ?? []).map((r) => (r.id === tempId ? { ...r, pending: false, failed: true } : r)) }
              : c,
          ),
        );
      } else {
        setComments((prev) => prev.map((c) => (c.id === tempId ? { ...c, pending: false, failed: true } : c)));
      }
      return false;
    }
  };

  const toggleCommentLike = async (item: CommentRecord) => {
    const next = !(item.likedByMe ?? item.isLikedByMe);
    const delta = next ? 1 : -1;
    const applyPatch = (c: CommentRecord): CommentRecord =>
      c.id === item.id ? { ...c, likedByMe: next, isLikedByMe: next, likeCount: Math.max(0, (c.likeCount ?? 0) + delta) } : c;

    setComments((prev) => prev.map((c) => ({ ...applyPatch(c), ...(c.replies ? { replies: c.replies.map(applyPatch) } : {}) })));
    try {
      const res = next ? await socialApi.likeComment(item.id) : await socialApi.unlikeComment(item.id);
      setComments((prev) =>
        prev.map((c) => {
          const syncCount = (x: CommentRecord): CommentRecord => (x.id === item.id ? { ...x, likedByMe: res.liked, isLikedByMe: res.liked, likeCount: res.likeCount } : x);
          return { ...syncCount(c), ...(c.replies ? { replies: c.replies.map(syncCount) } : {}) };
        }),
      );
    } catch (err) {
      const revert = (c: CommentRecord): CommentRecord =>
        c.id === item.id ? { ...c, likedByMe: !next, isLikedByMe: !next, likeCount: Math.max(0, (c.likeCount ?? 0) - delta) } : c;
      setComments((prev) => prev.map((c) => ({ ...revert(c), ...(c.replies ? { replies: c.replies.map(revert) } : {}) })));
      addToast('error', formatApiError(err));
    }
  };

  const deleteComment = async (item: CommentRecord, deletedToastMsg: string) => {
    try {
      const res = await socialApi.deleteComment(item.id);
      setCommentCount(res.commentCount);
      onCommentDeleted({ postId, id: item.id, commentId: item.id, commentCount: res.commentCount });
      emitPostSync({ type: 'comment-removed', postId, commentCount: res.commentCount, commentId: item.id });
      addToast('success', deletedToastMsg);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const togglePostLike = async (onlyLike = false) => {
    if (isAnonymous || !post || (onlyLike && liked)) return;
    const next = onlyLike ? true : !liked;
    const nextCount = Math.max(0, likeCount + (next ? 1 : -1));
    setLiked(next);
    setLikeCount(nextCount);
    emitPostSync({ type: 'like', postId, liked: next, likeCount: nextCount });
    try {
      if (next) await socialApi.like(postId);
      else await socialApi.unlike(postId);
    } catch (err) {
      const revert = Math.max(0, nextCount + (next ? -1 : 1));
      setLiked(!next);
      setLikeCount(revert);
      emitPostSync({ type: 'like', postId, liked: !next, likeCount: revert });
      addToast('error', formatApiError(err));
    }
  };

  const togglePostSave = async (savedToast: string, unsavedToast: string) => {
    if (isAnonymous || !post) return;
    const next = !saved;
    setSaved(next);
    emitPostSync({ type: 'save', postId, saved: next });
    try {
      if (next) {
        await socialApi.savePost(postId);
        addToast('success', savedToast);
      } else {
        await socialApi.unsavePost(postId);
        addToast('success', unsavedToast);
      }
    } catch (err) {
      setSaved(!next);
      emitPostSync({ type: 'save', postId, saved: !next });
      addToast('error', formatApiError(err));
    }
  };

  return {
    post, status, errorMsg, comments, commentsLoading, commentsCursor, loadingMore,
    liked, likeCount, saved, pinned, setPinned, archived, setArchived, commentCount,
    followStatus, setFollowStatus, expandedReplies, repliesCursor, repliesLoading,
    reload: loadPost, loadMoreComments, loadReplies, expandReplies, collapseReplies,
    submitComment, toggleCommentLike, deleteComment, togglePostLike, togglePostSave,
  };
}
