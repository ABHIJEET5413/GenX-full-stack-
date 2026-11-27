import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import type { ContentMediaRepository, ContentRepository, CreateComment, CreatePost, PostDetail } from './repository.js';
import { IdempotencyConflictError, PostNotFoundError, UnavailableContentRepository } from './repository.js';
import { CollectionNotFoundError, UnavailableCollectionRepository, type CollectionRecord } from './collections.js';
import { createPostSchema } from '@genx/shared-types';

const USER_ID = '123e4567-e89b-12d3-a456-426614174000';
const OTHER_USER_ID = '123e4567-e89b-12d3-a456-426614174099';
const POST_ID = '123e4567-e89b-12d3-a456-426614174001';
const COLLECTION_ID = '123e4567-e89b-12d3-a456-426614174005';
const KEY = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

describe('content boundary', () => {
  it('rejects anonymous uploads', async () => {
    const app = buildApp({ repository: new UnavailableContentRepository() });
    const response = await app.inject({ method: 'POST', url: '/v1/media/uploads', payload: { filename: 'a.jpg', contentType: 'image/jpeg', contentLength: 1000, idempotencyKey: KEY } });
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
    const response = await app.inject({ method: 'POST', url: '/v1/comments', headers: { 'x-genx-user-id': USER_ID }, payload: { postId: POST_ID, body: 'Useful post', idempotencyKey: KEY } });
    expect(response.statusCode).toBe(201);
    expect(authorId).toBe(USER_ID);
    expect(input?.body).toBe('Useful post');
    await app.close();
  });

  it('keeps the home feed disabled without the read-model flag', async () => {
    const app = buildApp({ repository: new UnavailableContentRepository() });
    const response = await app.inject({ method: 'GET', url: '/v1/feed?limit=10', headers: { 'x-genx-user-id': USER_ID } });
    expect(response.statusCode).toBe(503);
    expect(response.json()).toMatchObject({ code: 'FEED_READ_MODEL_DISABLED' });
    await app.close();
  });

  it('archives, unarchives, pins, and unpins posts for the authenticated author', async () => {
    const calls: string[] = [];
    const repository = new UnavailableContentRepository();
    repository.archive = async (authorId) => { calls.push(`archive:${authorId}`); };
    repository.unarchive = async (authorId) => { calls.push(`unarchive:${authorId}`); };
    repository.pin = async (authorId) => { calls.push(`pin:${authorId}`); };
    repository.unpin = async (authorId) => { calls.push(`unpin:${authorId}`); };
    const app = buildApp({ repository });
    for (const action of ['archive', 'unarchive', 'pin', 'unpin']) {
      const response = await app.inject({ method: 'POST', url: `/v1/posts/${action}`, headers: { 'x-genx-user-id': USER_ID }, payload: { postId: POST_ID, idempotencyKey: KEY } });
      expect(response.statusCode).toBe(204);
    }
    expect(calls).toEqual([`archive:${USER_ID}`, `unarchive:${USER_ID}`, `pin:${USER_ID}`, `unpin:${USER_ID}`]);
    await app.close();
  });

  it('returns 404/409 appropriately for post detail and lifecycle routes', async () => {
    const repository = new UnavailableContentRepository();
    repository.getPost = async (id): Promise<PostDetail | null> => id === POST_ID ? {
      id: POST_ID, authorId: USER_ID, caption: 'Hello', location: 'NYC', status: 'PUBLISHED', pinnedAt: null, scheduledAt: null, createdAt: new Date('2026-01-01T00:00:00.000Z'),
      media: [{ objectKey: 'media/1.jpg', contentType: 'image/jpeg', altText: 'Pic' }], likeCount: 4, commentCount: 2
    } : null;
    repository.unarchive = async () => { throw new IdempotencyConflictError(); };
    repository.unpin = async () => { throw new PostNotFoundError(); };
    const app = buildApp({ repository, mediaUrls: { createDownload: (key) => `https://cdn.example/${key}` } });

    const detail = await app.inject({ method: 'GET', url: `/v1/posts/${POST_ID}`, headers: { 'x-genx-user-id': OTHER_USER_ID } });
    expect(detail.statusCode).toBe(200);
    expect(detail.json()).toMatchObject({ id: POST_ID, likeCount: 4, commentCount: 2, media: [{ contentType: 'image/jpeg', altText: 'Pic', url: 'https://cdn.example/media/1.jpg' }] });

    const missing = await app.inject({ method: 'GET', url: `/v1/posts/${COLLECTION_ID}`, headers: { 'x-genx-user-id': USER_ID } });
    expect(missing.statusCode).toBe(404);

    const conflict = await app.inject({ method: 'POST', url: '/v1/posts/unarchive', headers: { 'x-genx-user-id': USER_ID }, payload: { postId: POST_ID, idempotencyKey: KEY } });
    expect(conflict.statusCode).toBe(409);

    const notFound = await app.inject({ method: 'POST', url: '/v1/posts/unpin', headers: { 'x-genx-user-id': USER_ID }, payload: { postId: POST_ID, idempotencyKey: KEY } });
    expect(notFound.statusCode).toBe(404);
    await app.close();
  });

  it('hides scheduled or archived posts from other viewers on GET /v1/posts/:postId', async () => {
    const repository = new UnavailableContentRepository();
    repository.getPost = async () => ({
      id: POST_ID, authorId: USER_ID, caption: 'Draft', location: null, status: 'SCHEDULED', pinnedAt: null, scheduledAt: new Date('2026-12-01T00:00:00.000Z'), createdAt: new Date(),
      media: [], likeCount: 0, commentCount: 0
    });
    const app = buildApp({ repository });
    expect((await app.inject({ method: 'GET', url: `/v1/posts/${POST_ID}`, headers: { 'x-genx-user-id': OTHER_USER_ID } })).statusCode).toBe(404);
    expect((await app.inject({ method: 'GET', url: `/v1/posts/${POST_ID}`, headers: { 'x-genx-user-id': USER_ID } })).statusCode).toBe(200);
    await app.close();
  });

  it('forwards valid scheduledAt on POST /v1/posts and rejects past timestamps', async () => {
    let publishedInput: CreatePost | undefined;
    const repository = new UnavailableContentRepository();
    repository.publish = async (_authorId, input) => { publishedInput = input; return { id: POST_ID, authorId: USER_ID, createdAt: new Date(), status: 'SCHEDULED', scheduledAt: input.scheduledAt ?? null }; };
    const app = buildApp({ repository });

    const future = new Date(Date.now() + 3_600_000).toISOString();
    const ok = await app.inject({ method: 'POST', url: '/v1/posts', headers: { 'x-genx-user-id': USER_ID }, payload: { idempotencyKey: KEY, mediaIds: ['123e4567-e89b-12d3-a456-426614174002'], scheduledAt: future } });
    expect(ok.statusCode).toBe(201);
    expect(publishedInput?.scheduledAt?.toISOString()).toBe(future);

    const past = await app.inject({ method: 'POST', url: '/v1/posts', headers: { 'x-genx-user-id': USER_ID }, payload: { idempotencyKey: KEY, mediaIds: ['123e4567-e89b-12d3-a456-426614174002'], scheduledAt: new Date(Date.now() - 60_000).toISOString() } });
    expect(past.statusCode).toBe(400);
    await app.close();
  });

  it('handles collection routes, auth, and domain errors', async () => {
    const appDisabled = buildApp({ repository: new UnavailableContentRepository() });
    expect((await appDisabled.inject({ method: 'GET', url: '/v1/collections', headers: { 'x-genx-user-id': USER_ID } })).statusCode).toBe(503);
    await appDisabled.close();

    const collections = new UnavailableCollectionRepository();
    const created: CollectionRecord = { id: COLLECTION_ID, ownerId: USER_ID, name: 'Saved', isPrivate: true, createdAt: new Date(), updatedAt: new Date() };
    collections.createCollection = async () => created;
    collections.listCollections = async () => ({ items: [created] });
    collections.addItem = async (_ownerId, colId, postId) => {
      if (colId !== COLLECTION_ID) throw new CollectionNotFoundError();
      if (postId !== POST_ID) throw new PostNotFoundError();
    };
    collections.removeItem = async () => undefined;
    collections.listItems = async () => ({
      items: [{ id: POST_ID, authorId: USER_ID, caption: 'Saved item', location: null, createdAt: new Date(), media: [{ objectKey: 'media/a.jpg', contentType: 'image/jpeg', altText: null }] }]
    });

    const app = buildApp({ repository: new UnavailableContentRepository(), collections, mediaUrls: { createDownload: (k) => `https://cdn.example/${k}` } });
    expect((await app.inject({ method: 'POST', url: '/v1/collections', payload: { name: 'Saved', idempotencyKey: KEY } })).statusCode).toBe(401);
    expect((await app.inject({ method: 'POST', url: '/v1/collections', headers: { 'x-genx-user-id': USER_ID }, payload: { name: 'Saved', idempotencyKey: KEY } })).statusCode).toBe(201);
    expect((await app.inject({ method: 'GET', url: '/v1/collections', headers: { 'x-genx-user-id': USER_ID } })).json().items).toHaveLength(1);
    expect((await app.inject({ method: 'POST', url: '/v1/collections/items', headers: { 'x-genx-user-id': USER_ID }, payload: { collectionId: COLLECTION_ID, postId: POST_ID, idempotencyKey: KEY } })).statusCode).toBe(204);
    expect((await app.inject({ method: 'POST', url: '/v1/collections/items', headers: { 'x-genx-user-id': USER_ID }, payload: { collectionId: OTHER_USER_ID, postId: POST_ID, idempotencyKey: KEY } })).statusCode).toBe(404);
    expect((await app.inject({ method: 'POST', url: '/v1/collections/items', headers: { 'x-genx-user-id': USER_ID }, payload: { collectionId: COLLECTION_ID, postId: OTHER_USER_ID, idempotencyKey: KEY } })).statusCode).toBe(404);
    expect((await app.inject({ method: 'POST', url: '/v1/collections/items/remove', headers: { 'x-genx-user-id': USER_ID }, payload: { collectionId: COLLECTION_ID, postId: POST_ID, idempotencyKey: KEY } })).statusCode).toBe(204);
    const itemsResponse = await app.inject({ method: 'GET', url: `/v1/collections/${COLLECTION_ID}/items`, headers: { 'x-genx-user-id': USER_ID } });
    expect(itemsResponse.statusCode).toBe(200);
    expect(itemsResponse.json().items[0].media[0].url).toBe('https://cdn.example/media/a.jpg');
    await app.close();
  });

  it('accepts normalized tags and per-media alt text only for attached assets', () => {
    const valid = createPostSchema.safeParse({ idempotencyKey: KEY, mediaIds: [POST_ID], mediaAltText: [{ mediaId: POST_ID, altText: 'A sunset over the ocean' }], tags: ['Travel', 'Sunset'] });
    expect(valid.success).toBe(true);
    if (valid.success) expect(valid.data.tags).toEqual(['travel', 'sunset']);
    expect(createPostSchema.safeParse({ idempotencyKey: KEY, mediaIds: [POST_ID], mediaAltText: [{ mediaId: '123e4567-e89b-12d3-a456-426614174002', altText: 'Not attached' }] }).success).toBe(false);
  });

  it('allows public feed reads and blocks writes/comments for ANONYMOUS callers', async () => {
    const repo = new UnavailableContentRepository();
    repo.listPublicFeed = async () => ({
      items: [{ id: POST_ID, authorId: USER_ID, caption: 'Public item', location: null, createdAt: new Date(), media: [] }],
    });
    const app = buildApp({ repository: repo });
    const feedRes = await app.inject({
      method: 'GET',
      url: '/v1/feed?limit=10',
      headers: { 'x-genx-user-id': OTHER_USER_ID, 'x-genx-account-type': 'ANONYMOUS' },
    });
    expect(feedRes.statusCode).toBe(200);
    expect(feedRes.json().items).toHaveLength(1);

    const likeRes = await app.inject({
      method: 'POST',
      url: '/v1/posts/like',
      headers: { 'x-genx-user-id': OTHER_USER_ID, 'x-genx-account-type': 'ANONYMOUS' },
      payload: { postId: POST_ID, idempotencyKey: KEY },
    });
    expect(likeRes.statusCode).toBe(403);

    const commentsRes = await app.inject({
      method: 'GET',
      url: `/v1/posts/${POST_ID}/comments`,
      headers: { 'x-genx-user-id': OTHER_USER_ID, 'x-genx-account-type': 'ANONYMOUS' },
    });
    expect(commentsRes.statusCode).toBe(403);

    const anonUpload = await app.inject({
      method: 'POST',
      url: '/v1/media/uploads',
      headers: { 'x-genx-user-id': OTHER_USER_ID, 'x-genx-account-type': 'ANONYMOUS' },
      payload: { filename: 'a.jpg', contentType: 'image/jpeg', contentLength: 1000, idempotencyKey: KEY },
    });
    expect(anonUpload.statusCode).toBe(403);
    expect(anonUpload.json().code).toBe('NORMAL_ACCOUNT_REQUIRED');

    const anonReel = await app.inject({
      method: 'POST',
      url: '/v1/reels',
      headers: { 'x-genx-user-id': OTHER_USER_ID, 'x-genx-account-type': 'ANONYMOUS' },
      payload: { idempotencyKey: KEY, mediaId: POST_ID, durationMs: 10000 },
    });
    expect(anonReel.statusCode).toBe(403);
    expect(anonReel.json().code).toBe('NORMAL_ACCOUNT_REQUIRED');

    const invalidReelUpload = await app.inject({
      method: 'POST',
      url: '/v1/media/uploads',
      headers: { 'x-genx-user-id': USER_ID },
      payload: { filename: 'photo.jpg', contentType: 'image/jpeg', contentLength: 1000, kind: 'REEL', idempotencyKey: KEY },
    });
    expect(invalidReelUpload.statusCode).toBe(400);
    await app.close();
  });
});
