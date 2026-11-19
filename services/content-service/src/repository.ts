import type { z } from 'zod';
import type { MultipartRepository } from './media.js';
import type { createCommentSchema, createPostSchema } from '@genx/shared-types';

export type CreatePost = z.infer<typeof createPostSchema>;
export type CreatedPost = { id: string; authorId: string; createdAt: Date };
export type PostSummary = CreatedPost & { caption: string | null; location: string | null };
export type PostPage = { items: PostSummary[]; nextCursor?: string };
export type CreateComment = z.infer<typeof createCommentSchema>;
export type CreatedComment = { id: string; postId: string; authorId: string; parentCommentId: string | null; body: string; createdAt: Date };
export type CommentPage = { items: CreatedComment[]; nextCursor?: string };
export interface ContentRepository {
  publish(authorId: string, input: CreatePost): Promise<CreatedPost>;
  listByAuthor(authorId: string, cursor: string | undefined, limit: number): Promise<PostPage>;
  listHomeFeed(viewerId: string, cursor: string | undefined, limit: number): Promise<PostPage>;
  like(userId: string, postId: string, idempotencyKey: string): Promise<void>;
  save(userId: string, postId: string, idempotencyKey: string): Promise<void>;
  archive(authorId: string, postId: string, idempotencyKey: string): Promise<void>;
  pin(authorId: string, postId: string, idempotencyKey: string): Promise<void>;
  createComment(authorId: string, input: CreateComment): Promise<CreatedComment>;
  listComments(postId: string, parentCommentId: string | undefined, cursor: string | undefined, limit: number): Promise<CommentPage>;
  isReady(): Promise<boolean>;
}
export interface ContentMediaRepository { createPendingAsset(ownerId: string, mediaId: string, objectKey: string, contentType: string): Promise<void>; pendingObjectKey(ownerId: string, mediaId: string): Promise<string | null>; markReady(ownerId: string, mediaId: string): Promise<void>; }
export class MediaNotReadyError extends Error { constructor() { super('One or more media assets are unavailable'); } }
export class PostNotFoundError extends Error { constructor() { super('Post does not exist'); } }
export class ParentCommentInvalidError extends Error { constructor() { super('Parent comment does not belong to this post'); } }
export class IdempotencyConflictError extends Error { constructor() { super('Idempotency key was used for a different mutation'); } }
export class UnavailableContentRepository implements ContentRepository, ContentMediaRepository, MultipartRepository {
  async publish(): Promise<CreatedPost> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async listByAuthor(): Promise<PostPage> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async listHomeFeed(): Promise<PostPage> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async like(): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async save(): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async archive(_authorId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async pin(_authorId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async createComment(): Promise<CreatedComment> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async listComments(): Promise<CommentPage> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async isReady(): Promise<boolean> { return false; }
  async createPendingAsset(): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async pendingObjectKey(): Promise<string | null> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async markReady(): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async createMultipartUpload(): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async pendingMultipart(): Promise<{ objectKey: string; uploadId: string; expiresAt: Date } | null> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
  async markMultipartComplete(): Promise<void> { throw new Error('CONTENT_PERSISTENCE_UNAVAILABLE'); }
}
