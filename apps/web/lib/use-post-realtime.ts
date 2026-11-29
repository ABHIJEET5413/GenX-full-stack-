'use client';

import { useEffect } from 'react';
import { subscribeSharedSocket } from './dm-socket-bus';
import type { CommentRecord } from './social-types';

export interface PostCommentNewEvent {
  postId: string;
  comment?: CommentRecord;
  commentCount?: number;
}

export interface PostCommentDeletedEvent {
  postId: string;
  id?: string;
  commentId?: string;
  parentId?: string | null;
  parentCommentId?: string | null;
  commentCount?: number;
}

export interface PostCommentLikeEvent {
  postId: string;
  commentId: string;
  liked: boolean;
  likeCount: number;
  actorId?: string;
}

export function usePostRealtimeRoom(
  postId: string | null | undefined,
  enabled: boolean,
  handlers: {
    onCommentNew?: (ev: PostCommentNewEvent) => void;
    onCommentDeleted?: (ev: PostCommentDeletedEvent) => void;
    onCommentLike?: (ev: PostCommentLikeEvent) => void;
  },
): void {
  const { onCommentNew, onCommentDeleted, onCommentLike } = handlers;

  useEffect(() => {
    if (!enabled || !postId) return;
    return subscribeSharedSocket((sock) => {
      if (!sock) return;
      const join = () => {
        sock.emit('post:join', { postId });
      };
      if (sock.connected) join();
      sock.on('connect', join);

      const handleNew = (ev: PostCommentNewEvent) => {
        if (ev?.postId === postId) onCommentNew?.(ev);
      };
      const handleDel = (ev: PostCommentDeletedEvent) => {
        if (ev?.postId === postId) onCommentDeleted?.(ev);
      };
      const handleLike = (ev: PostCommentLikeEvent) => {
        if (ev?.postId === postId) onCommentLike?.(ev);
      };

      sock.on('comment-new', handleNew);
      sock.on('comment-deleted', handleDel);
      sock.on('comment-like', handleLike);

      return () => {
        sock.emit('post:leave', { postId });
        sock.off('connect', join);
        sock.off('comment-new', handleNew);
        sock.off('comment-deleted', handleDel);
        sock.off('comment-like', handleLike);
      };
    });
  }, [postId, enabled, onCommentNew, onCommentDeleted, onCommentLike]);
}
