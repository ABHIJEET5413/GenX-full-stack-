import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import type { ContentMediaRepository, ContentRepository, CreateComment } from './repository.js';
import { UnavailableContentRepository } from './repository.js';
import { createPostSchema } from '@genx/shared-types';

describe('content boundary', () => {
  it('rejects anonymous uploads', async () => {
    const app = buildApp({ repository: new UnavailableContentRepository() });
    const response = await app.inject({ method: 'POST', url: '/v1/media/uploads', payload: { filename: 'a.jpg', contentType: 'image/jpeg', contentLength: 1000, idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(401);
    await app.close();
  });

  it('creates comments for the authenticated internal subject', async () => {
    let authorId = '';
    let input: CreateComment | undefined;
    const repository: ContentRepository & ContentMediaRepository = {
      publish: async () => { throw new Error('not used'); }, listByAuthor: async () => ({ items: [] }), listHomeFeed: async () => ({ items: [] }), like: async () => undefined, save: async () => undefined, archive: async () => undefined, pin: async () => undefined,
      createComment: async (author, comment) => { authorId = author; input = comment; return { id: '123e4567-e89b-12d3-a456-426614174002', postId: comment.postId, authorId: author, parentCommentId: null, body: comment.body, createdAt: new Date() }; },
      listComments: async () => ({ items: [] }), isReady: async () => true, createPendingAsset: async () => undefined, pendingObjectKey: async () => null, markReady: async () => undefined
    };
    const app = buildApp({ repository });
    const response = await app.inject({ method: 'POST', url: '/v1/comments', headers: { 'x-genx-user-id': '123e4567-e89b-12d3-a456-426614174000' }, payload: { postId: '123e4567-e89b-12d3-a456-426614174001', body: 'Useful post', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(201);
    expect(authorId).toBe('123e4567-e89b-12d3-a456-426614174000');
    expect(input?.body).toBe('Useful post');
    await app.close();
  });

  it('keeps the home feed disabled without the read-model flag', async () => {
    const app = buildApp({ repository: new UnavailableContentRepository() });
    const response = await app.inject({ method: 'GET', url: '/v1/feed?limit=10', headers: { 'x-genx-user-id': '123e4567-e89b-12d3-a456-426614174000' } });
    expect(response.statusCode).toBe(503);
    expect(response.json()).toMatchObject({ code: 'FEED_READ_MODEL_DISABLED' });
    await app.close();
  });

  it('archives posts only for the authenticated internal subject', async () => {
    let archivedBy = '';
    const repository = new UnavailableContentRepository();
    repository.archive = async (authorId) => { archivedBy = authorId; };
    const app = buildApp({ repository });
    const response = await app.inject({ method: 'POST', url: '/v1/posts/archive', headers: { 'x-genx-user-id': '123e4567-e89b-12d3-a456-426614174000' }, payload: { postId: '123e4567-e89b-12d3-a456-426614174001', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(204);
    expect(archivedBy).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });

  it('accepts normalized tags and per-media alt text only for attached assets', () => {
    const valid = createPostSchema.safeParse({ idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c', mediaIds: ['123e4567-e89b-12d3-a456-426614174001'], mediaAltText: [{ mediaId: '123e4567-e89b-12d3-a456-426614174001', altText: 'A sunset over the ocean' }], tags: ['Travel', 'Sunset'] });
    expect(valid.success).toBe(true);
    if (valid.success) expect(valid.data.tags).toEqual(['travel', 'sunset']);
    expect(createPostSchema.safeParse({ idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c', mediaIds: ['123e4567-e89b-12d3-a456-426614174001'], mediaAltText: [{ mediaId: '123e4567-e89b-12d3-a456-426614174002', altText: 'Not attached' }] }).success).toBe(false);
  });
});
