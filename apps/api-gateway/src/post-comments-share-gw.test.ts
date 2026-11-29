import { SignJWT } from 'jose';
import { describe, expect, it } from 'vitest';
import { AccessVerifier } from './access-verifier.js';
import { buildGateway } from './app.js';
import type { ContentServiceClient } from './content-client.js';
import type { MessagingServiceClient } from './messaging-client.js';

const SECRET = 'test-jwt-secret-at-least-32-chars-long';
const USER_ID = '123e4567-e89b-12d3-a456-426614174000';
const OTHER_ID = '123e4567-e89b-12d3-a456-426614174011';
const POST_ID = '123e4567-e89b-12d3-a456-426614174050';
const COMMENT_ID = '123e4567-e89b-12d3-a456-426614174060';

const signToken = async () =>
  new SignJWT({ accountType: 'NORMAL' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(USER_ID)
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(new TextEncoder().encode(SECRET));

describe('gateway comments & share routes', () => {
  it('creates comments, likes/deletes comments, and emits realtime post events', async () => {
    const realtimeEvents: Array<Record<string, unknown>> = [];
    const contentClient: ContentServiceClient = {
      request: async (path, userId, _reqId, body) => {
        if (path === `/v2/posts/${POST_ID}/comments`) {
          return {
            status: 201,
            body: { id: COMMENT_ID, postId: POST_ID, authorId: userId, body: (body as { body: string }).body, commentCount: 1, author: { id: userId, username: 'alice', avatarObjectKey: 'av/1.jpg' } },
          };
        }
        if (path === `/v2/comments/${COMMENT_ID}/like`) {
          return { status: 200, body: { ok: true, commentId: COMMENT_ID, postId: POST_ID, liked: true, likeCount: 1 } };
        }
        return { status: 200, body: { ok: true, shareCount: 2 } };
      },
      patch: async (path, _userId, _reqId, body) => {
        if (path === `/v1/posts/${POST_ID}`) {
          const payload = body as { caption?: string | null; hideLikeCount?: boolean; commentsDisabled?: boolean };
          return { status: 200, body: { id: POST_ID, caption: payload.caption ?? null, hideLikeCount: Boolean(payload.hideLikeCount), commentsDisabled: Boolean(payload.commentsDisabled) } };
        }
        return { status: 404, body: { code: 'POST_NOT_FOUND' } };
      },
      get: async () => ({ status: 200, body: { items: [{ id: COMMENT_ID, author: { username: 'alice', avatarObjectKey: 'av/1.jpg' } }] } }),
      delete: async (path) => {
        if (path === `/v2/comments/${COMMENT_ID}`) {
          return { status: 200, body: { ok: true, id: COMMENT_ID, postId: POST_ID, deletedCount: 1, commentCount: 0 } };
        }
        return { status: 200, body: { ok: true, commentId: COMMENT_ID, postId: POST_ID, liked: false, likeCount: 0 } };
      },
    };
    const messagingClient: MessagingServiceClient = {
      request: async (path, _u, _r, body) => {
        if (path === '/internal/realtime/post-event') realtimeEvents.push(body as Record<string, unknown>);
        if (path === '/v1/share/send') return { status: 200, body: { ok: true, postId: POST_ID, sentCount: 1, recipients: [{ recipientId: OTHER_ID, conversationId: 'c1' }] } };
        return { status: 204, body: undefined };
      },
      get: async () => ({ status: 200, body: { items: [{ id: OTHER_ID, username: 'bob', name: 'Bob', avatarObjectKey: 'av/2.jpg', verified: false, isRecentChat: true }] } }),
    };

    const app = buildGateway({
      authClient: {
        register: async () => ({ status: 201, body: {} }),
        login: async () => ({ status: 200, body: {} }),
        refresh: async () => ({ status: 200, body: {} }),
      },
      accessVerifier: new AccessVerifier(SECRET),
      contentClient,
      messagingClient,
      mediaUrlSigner: { createDownload: (key: string) => `https://cdn.example/${key}` },
    });
    const token = await signToken();
    const headers = { authorization: `Bearer ${token}` };

    const created = await app.inject({ method: 'POST', url: `/posts/${POST_ID}/comments`, headers, payload: { body: 'Hello!' } });
    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ id: COMMENT_ID, author: { avatarUrl: 'https://cdn.example/av/1.jpg' } });

    const liked = await app.inject({ method: 'POST', url: `/comments/${COMMENT_ID}/like`, headers });
    expect(liked.statusCode).toBe(200);

    const deleted = await app.inject({ method: 'DELETE', url: `/comments/${COMMENT_ID}`, headers });
    expect(deleted.statusCode).toBe(200);
    expect(realtimeEvents.map((e) => e.type)).toEqual(['comment-new', 'comment-like', 'comment-deleted']);

    const recips = await app.inject({ method: 'GET', url: '/share/recipients?query=', headers });
    expect(recips.statusCode).toBe(200);
    expect(recips.json()).toMatchObject({ items: [{ id: OTHER_ID, avatarUrl: 'https://cdn.example/av/2.jpg' }] });

    const patched = await app.inject({
      method: 'PATCH',
      url: `/posts/${POST_ID}`,
      headers,
      payload: { caption: 'Updated caption', hideLikeCount: true, commentsDisabled: true },
    });
    expect(patched.statusCode).toBe(200);
    expect(patched.json()).toMatchObject({ id: POST_ID, caption: 'Updated caption', hideLikeCount: true, commentsDisabled: true });

    const shared = await app.inject({ method: 'POST', url: `/posts/${POST_ID}/share`, headers, payload: { recipientIds: [OTHER_ID], message: 'Look!' } });
    expect(shared.statusCode).toBe(200);
    expect(shared.json()).toMatchObject({ ok: true, sentCount: 1, shareCount: 2 });
    await app.close();
  });
});
