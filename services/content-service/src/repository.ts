import type { z } from 'zod';
import type { MultipartRepository } from './media.js';
import type { createCommentSchema, createPostSchema, updatePostSchema } from '@genx/shared-types';

export type CreatePost = z.infer<typeof createPostSchema>;
export type UpdatePost = z.infer<typeof updatePostSchema>;
export type CreatedPost = { id: string; authorId: string; createdAt: Date; status?: string; scheduledAt?: Date | null };
export type PostMediaSummary = {
  objectKey: string;
  contentType: string;
  altText: string | null;
  aspectRatio?: string | null;
  filterName?: string | null;
  coverFrameMs?: number | null;
  trimStartMs?: number | null;
  trimEndMs?: number | null;
  taggedUsers?: unknown;
};
export type PostSummary = {
  id: string;
  authorId: string;
  createdAt: Date;
  caption: string | null;
  location: string | null;
  status?: string;
  pinnedAt?: Date | null;
  likeCount?: number;
  commentCount?: number;
  hideLikeCount?: boolean;
  commentsDisabled?: boolean;
  isLikedByMe?: boolean;
  isSavedByMe?: boolean;
  media: PostMediaSummary[];
};
export type PostDetail = PostSummary & { status: string; pinnedAt: Date | null; scheduledAt: Date | null; likeCount: number; commentCount: number; isLikedByMe?: boolean; isSavedByMe?: boolean };
export type PostPage = { items: PostSummary[]; nextCursor?: string };
export type CreateComment = z.infer<typeof createCommentSchema>;
export type CreatedComment = {
  id: string;
  postId: string;
  authorId: string;
  parentCommentId: string | null;
  body: string;
  likeCount?: number;
  isLikedByMe?: boolean;
  createdAt: Date;
};
export type CommentPage = { items: CreatedComment[]; nextCursor?: string };

export const encodeKeysetCursor = (timestamp: Date, id: string): string =>
  Buffer.from(JSON.stringify([timestamp.toISOString(), id])).toString('base64url');

export const decodeKeysetCursor = (cursor: string): { createdAt: Date; id: string } => {
  try {
    const [timestamp, id] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[];
    if (typeof timestamp !== 'string' || typeof id !== 'string') throw new Error();
    const createdAt = new Date(timestamp);
    if (Number.isNaN(createdAt.valueOf())) throw new Error();
    return { createdAt, id };
  } catch {
    throw new Error('INVALID_CURSOR');
  }
};

export interface ContentRepository {
  publish(authorId: string, input: CreatePost): Promise<CreatedPost>;
  checkPostAccess?(viewerId: string, postId: string): Promise<void>;
  checkCommentPostAccess?(viewerId: string, commentId: string): Promise<void>;
  getPost?(postId: string, viewerId?: string): Promise<PostDetail | null>;
  listByAuthor(authorId: string, cursor: string | undefined, limit: number): Promise<PostPage>;
  listHomeFeed(viewerId: string, cursor: string | undefined, limit: number): Promise<PostPage>;
  listPublicFeed?(cursor: string | undefined, limit: number): Promise<PostPage>;
  like(userId: string, postId: string, idempotencyKey: string): Promise<void>;
  unlike?(userId: string, postId: string, idempotencyKey: string): Promise<void>;
  likeComment?(userId: string, commentId: string, idempotencyKey: string): Promise<void>;
  unlikeComment?(userId: string, commentId: string, idempotencyKey: string): Promise<void>;
  save(userId: string, postId: string, idempotencyKey: string): Promise<void>;
  unsave?(userId: string, postId: string, idempotencyKey: string): Promise<void>;
  archive(authorId: string, postId: string, idempotencyKey: string): Promise<void>;
  unarchive?(authorId: string, postId: string, idempotencyKey: string): Promise<void>;
  pin(authorId: string, postId: string, idempotencyKey: string): Promise<void>;
  unpin?(authorId: string, postId: string, idempotencyKey: string): Promise<void>;
  createComment(authorId: string, input: CreateComment): Promise<CreatedComment>;
  listComments(postId: string, parentCommentId: string | undefined, cursor: string | undefined, limit: number, viewerId?: string): Promise<CommentPage>;
  listUserGrid?(viewerId: string, identifier: string, kind: 'POST' | 'REEL', cursor: string | undefined, limit: number, signer?: { createDownload(objectKey: string): string }): Promise<unknown>;
  listSaved?(viewerId: string, cursor: string | undefined, limit: number, signer?: { createDownload(objectKey: string): string }): Promise<unknown>;
  listArchived?(ownerId: string, cursor: string | undefined, limit: number, signer?: { createDownload(objectKey: string): string }): Promise<unknown>;
  deletePost?(ownerId: string, postId: string): Promise<void>;
  updatePost?(authorId: string, postId: string, input: UpdatePost): Promise<{ id: string; authorId: string; caption: string | null; location: string | null; hideLikeCount: boolean; commentsDisabled: boolean; updatedAt: Date }>;
  registerReadyMediaAsset?(ownerId: string, objectKey: string, contentType: string): Promise<{ mediaId: string }>;
  deleteUnusedMediaAsset?(ownerId: string, mediaId: string): Promise<void>;
  isReady(): Promise<boolean>;
}

export interface ContentMediaRepository {
  createPendingAsset(ownerId: string, mediaId: string, objectKey: string, contentType: string): Promise<void>;
  pendingObjectKey(ownerId: string, mediaId: string): Promise<string | null>;
  markReady(ownerId: string, mediaId: string): Promise<void>;
}

export class MediaNotReadyError extends Error { constructor() { super('One or more media assets are unavailable'); } }
export class PostNotFoundError extends Error { constructor() { super('Post does not exist'); } }
export class CommentNotFoundError extends Error { constructor() { super('Comment does not exist'); } }
export class ParentCommentInvalidError extends Error { constructor() { super('Parent comment does not belong to this post'); } }
export class IdempotencyConflictError extends Error { constructor() { super('Idempotency key was used for a different mutation'); } }

export class UnavailableContentRepository implements ContentRepository, ContentMediaRepository, MultipartRepository {
  async publish(_authorId: string, _input: CreatePost): Promise<CreatedPost> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async getPost(_postId: string): Promise<PostDetail | null> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async listByAuthor(_authorId: string, _cursor: string | undefined, _limit: number): Promise<PostPage> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async listHomeFeed(_viewerId: string, _cursor: string | undefined, _limit: number): Promise<PostPage> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async listPublicFeed(_cursor: string | undefined, _limit: number): Promise<PostPage> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async like(_userId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async unlike(_userId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async likeComment(_userId: string, _commentId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async unlikeComment(_userId: string, _commentId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async save(_userId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async archive(_authorId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async unarchive(_authorId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async pin(_authorId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async unpin(_authorId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async createComment(_authorId: string, _input: CreateComment): Promise<CreatedComment> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async listComments(_postId: string, _parentCommentId: string | undefined, _cursor: string | undefined, _limit: number): Promise<CommentPage> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async isReady(): Promise<boolean> { return false; }
  async createPendingAsset(_ownerId: string, _mediaId: string, _objectKey: string, _contentType: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async pendingObjectKey(_ownerId: string, _mediaId: string): Promise<string | null> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async markReady(_ownerId: string, _mediaId: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async createMultipartUpload(_ownerId: string, _mediaId: string, _objectKey: string, _contentType: string, _uploadId: string, _partSize: number, _expiresAt: Date): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async pendingMultipart(_ownerId: string, _mediaId: string): Promise<{ objectKey: string; uploadId: string; expiresAt: Date } | null> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async markMultipartComplete(_ownerId: string, _mediaId: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
}
