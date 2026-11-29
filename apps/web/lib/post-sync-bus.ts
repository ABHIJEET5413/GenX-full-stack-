'use client';

import type { CommentRecord } from './social-types';

export type PostSyncEvent =
  | { type: 'like'; postId: string; liked: boolean; likeCount: number }
  | { type: 'save'; postId: string; saved: boolean }
  | { type: 'comment-added'; postId: string; commentCount: number; comment?: CommentRecord }
  | { type: 'comment-removed'; postId: string; commentCount: number; commentId?: string }
  | { type: 'post-deleted'; postId: string }
  | {
      type: 'post-updated';
      postId: string;
      caption?: string | null;
      location?: string | null;
      hideLikeCount?: boolean;
      commentsDisabled?: boolean;
    }
  | { type: 'follow'; authorId: string; followStatus: 'NONE' | 'PENDING' | 'FOLLOWING' };

const SYNC_EVENT_NAME = 'genx:post-sync';

export function emitPostSync(event: PostSyncEvent): void {
  if (typeof window === 'undefined' || typeof CustomEvent !== 'function') return;
  window.dispatchEvent(new CustomEvent<PostSyncEvent>(SYNC_EVENT_NAME, { detail: event }));
}

export function subscribePostSync(handler: (event: PostSyncEvent) => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const listener = (ev: Event) => {
    const custom = ev as CustomEvent<PostSyncEvent>;
    if (custom.detail) handler(custom.detail);
  };
  window.addEventListener(SYNC_EVENT_NAME, listener);
  return () => window.removeEventListener(SYNC_EVENT_NAME, listener);
}
