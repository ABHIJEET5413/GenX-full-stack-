import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { PostForbiddenError, PrivateGridForbiddenError } from './profile-content.js';
import { PostNotFoundError, UnavailableContentRepository, type ContentMediaRepository, type ContentRepository } from './repository.js';

const USER_A = '11111111-1111-4111-8111-111111111111';
const USER_B = '22222222-2222-4222-8222-222222222222';
const POST_ID = '33333333-3333-4333-8333-333333333333';

describe('content-service profile grid, saved, and archive routes', () => {
  it('enforces server privacy on grids, owner-only saved/archive lists, and delete ownership', async () => {
    const savedSet = new Set<string>();
    const repo: ContentRepository & ContentMediaRepository = Object.assign(new UnavailableContentRepository(), {
      isReady: async () => true,
      save: async (userId: string, postId: string) => {
        savedSet.add(`${userId}:${postId}`);
      },
      unsave: async (userId: string, postId: string) => {
        savedSet.delete(`${userId}:${postId}`);
      },
      listUserGrid: async (viewerId: string, identifier: string, kind: 'POST' | 'REEL') => {
        if (identifier === 'private_u' && viewerId !== USER_B) throw new PrivateGridForbiddenError();
        return {
          items: [
            {
              id: POST_ID,
              authorId: USER_B,
              kind,
              caption: 'Grid item',
              location: null,
              mediaCount: 1,
              isCarousel: false,
              likeCount: 2,
              commentCount: 1,
              isLikedByMe: false,
              isSavedByMe: savedSet.has(`${viewerId}:${POST_ID}`),
              status: 'PUBLISHED',
              pinnedAt: null,
              archivedAt: null,
              createdAt: new Date(),
              media: [{ url: 'https://cdn.test/1.webp', contentType: 'image/webp', altText: null }],
            },
          ],
        };
      },
      listSaved: async (viewerId: string) => ({
        items: savedSet.has(`${viewerId}:${POST_ID}`) ? [{ id: POST_ID }] : [],
      }),
      listArchived: async () => ({ items: [] }),
      deletePost: async (ownerId: string, postId: string) => {
        if (postId !== POST_ID) throw new PostNotFoundError();
        if (ownerId !== USER_B) throw new PostForbiddenError();
      },
    });

    const app = buildApp({ repository: repo });

    expect((await app.inject({ method: 'GET', url: '/v1/users/private_u/posts', headers: { 'x-genx-user-id': USER_A, 'x-genx-account-type': 'ANONYMOUS' } })).statusCode).toBe(403);
    const priv = await app.inject({ method: 'GET', url: '/v1/users/private_u/posts', headers: { 'x-genx-user-id': USER_A } });
    expect(priv.statusCode).toBe(403);
    expect(priv.json()).toEqual({ code: 'PRIVATE_ACCOUNT', items: [] });

    expect((await app.inject({ method: 'POST', url: `/v1/posts/${POST_ID}/save`, headers: { 'x-genx-user-id': USER_A, 'idempotency-key': randomUUID() } })).statusCode).toBe(204);
    expect((await app.inject({ method: 'GET', url: '/v1/me/saved', headers: { 'x-genx-user-id': USER_A } })).json()).toEqual({ items: [{ id: POST_ID }] });
    expect((await app.inject({ method: 'GET', url: '/v1/me/saved', headers: { 'x-genx-user-id': USER_B } })).json()).toEqual({ items: [] });

    expect((await app.inject({ method: 'DELETE', url: `/v1/posts/${POST_ID}/save`, headers: { 'x-genx-user-id': USER_A, 'idempotency-key': randomUUID() } })).statusCode).toBe(204);
    expect((await app.inject({ method: 'GET', url: '/v1/me/saved', headers: { 'x-genx-user-id': USER_A } })).json()).toEqual({ items: [] });

    expect((await app.inject({ method: 'DELETE', url: `/v1/posts/${POST_ID}`, headers: { 'x-genx-user-id': USER_A } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'DELETE', url: `/v1/posts/${POST_ID}`, headers: { 'x-genx-user-id': USER_B } })).statusCode).toBe(204);

    await app.close();
  });
});
