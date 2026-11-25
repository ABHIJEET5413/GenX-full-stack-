import { describe, expect, it, vi } from 'vitest';
import { buildApp } from './app.js';
import { LinkPreviewFetcher } from './link-preview.js';
import { RedisPresenceStore, type RedisPresenceClient } from './presence.js';
import { ConversationAccessError, InvalidCursorError, MessageUnavailableError, type MessageRecord, type MessagingRepository } from './repository.js';

const USER_1 = '123e4567-e89b-12d3-a456-426614174000';
const USER_2 = '123e4567-e89b-12d3-a456-426614174001';
const USER_3 = '123e4567-e89b-12d3-a456-426614174002';
const CONV_1 = '123e4567-e89b-12d3-a456-426614174003';
const CONV_2 = '123e4567-e89b-12d3-a456-426614174004';
const MSG_1 = '123e4567-e89b-12d3-a456-426614174005';
const MEDIA_1 = '123e4567-e89b-12d3-a456-426614174006';
const IDEMPOTENCY_1 = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

const baseRepository = (): MessagingRepository => ({
  createConversation: async () => ({ id: CONV_1 }),
  send: async () => { throw new Error('unused'); },
  markReceipt: async () => { throw new Error('unused'); },
  edit: async () => { throw new Error('unused'); },
  unsend: async () => { throw new Error('unused'); },
  addReaction: async () => { throw new Error('unused'); },
  removeReaction: async () => { throw new Error('unused'); },
  setMute: async () => { throw new Error('unused'); },
  setArchive: async () => { throw new Error('unused'); },
  search: async () => ({ items: [] }),
  isMember: async () => false,
  isReady: async () => true,
});

const sampleMessage = (overrides: Partial<MessageRecord> = {}): MessageRecord => ({
  id: MSG_1,
  conversationId: CONV_1,
  senderId: USER_1,
  body: 'Hello',
  createdAt: new Date('2026-11-26T00:00:00.000Z'),
  editedAt: null,
  unsentAt: null,
  vanishAt: null,
  replyToMessageId: null,
  ...overrides,
});

describe('messaging boundary', () => {
  it('rejects anonymous conversation creation', async () => {
    const app = buildApp({ repository: baseRepository() });
    const response = await app.inject({
      method: 'POST',
      url: '/v1/conversations',
      payload: { memberIds: [USER_2, USER_3], idempotencyKey: IDEMPOTENCY_1 },
    });
    expect(response.statusCode).toBe(401);
    await app.close();
  });

  it('uses the internal verified subject and blocks non-members', async () => {
    let creator = '';
    const repository: MessagingRepository = {
      ...baseRepository(),
      createConversation: async (userId) => { creator = userId; return { id: CONV_1 }; },
      send: async () => { throw new ConversationAccessError(); },
      markReceipt: async () => { throw new ConversationAccessError(); },
    };
    const app = buildApp({ repository });
    const headers = { 'x-genx-user-id': USER_1 };

    const created = await app.inject({
      method: 'POST',
      url: '/v1/conversations',
      headers,
      payload: { memberIds: [USER_2, USER_3], idempotencyKey: IDEMPOTENCY_1 },
    });
    expect(created.statusCode).toBe(201);
    expect(creator).toBe(USER_1);

    const denied = await app.inject({
      method: 'POST',
      url: '/v1/messages',
      headers,
      payload: { conversationId: CONV_1, body: 'Hello', idempotencyKey: 'b6edc4a9-d2bd-4d60-8ac5-ddf7866b130c' },
    });
    expect(denied.statusCode).toBe(403);
    await app.close();
  });

  it('lists conversations and messages with reactions, pins, attachments, and stars', async () => {
    const repository: MessagingRepository = {
      ...baseRepository(),
      listConversations: async (userId, cursor, limit, includeArchived) => {
        expect(userId).toBe(USER_1);
        expect(cursor).toBeUndefined();
        expect(limit).toBe(10);
        expect(includeArchived).toBe(true);
        return {
          items: [{
            id: CONV_1,
            createdAt: new Date('2026-11-26T00:00:00.000Z'),
            joinedAt: new Date('2026-11-26T00:00:00.000Z'),
            mutedAt: null,
            archivedAt: null,
            memberIds: [USER_1, USER_2],
            lastMessage: sampleMessage({ attachmentMediaId: MEDIA_1, attachmentType: 'IMAGE' }),
          }],
        };
      },
      listMessages: async (_userId, conversationId) => {
        if (conversationId === CONV_2) throw new ConversationAccessError();
        return {
          items: [{
            ...sampleMessage({ attachmentMediaId: MEDIA_1, attachmentType: 'IMAGE' }),
            reactions: [{ userId: USER_2, emoji: '🔥', createdAt: new Date('2026-11-26T00:01:00.000Z') }],
            pinned: true,
            pin: { pinnedBy: USER_1, pinnedAt: new Date('2026-11-26T00:02:00.000Z') },
            starred: true,
          }],
        };
      },
    };
    const app = buildApp({ repository });
    const headers = { 'x-genx-user-id': USER_1 };

    const conversations = await app.inject({
      method: 'GET',
      url: '/v1/conversations?limit=10&includeArchived=true',
      headers,
    });
    expect(conversations.statusCode).toBe(200);
    expect(conversations.json().items).toHaveLength(1);

    const messages = await app.inject({
      method: 'GET',
      url: `/v1/conversations/${CONV_1}/messages`,
      headers,
    });
    expect(messages.statusCode).toBe(200);
    expect(messages.json().items[0]).toMatchObject({
      id: MSG_1,
      attachmentMediaId: MEDIA_1,
      attachmentType: 'IMAGE',
      pinned: true,
      starred: true,
      reactions: [{ userId: USER_2, emoji: '🔥' }],
    });

    const forbidden = await app.inject({
      method: 'GET',
      url: `/v1/conversations/${CONV_2}/messages`,
      headers,
    });
    expect(forbidden.statusCode).toBe(403);
    await app.close();
  });

  it('supports attachments, forwarding, starring, and rejects invalid cursors', async () => {
    const sentPayloads: unknown[] = [];
    const broadcasted: MessageRecord[] = [];
    const repository: MessagingRepository = {
      ...baseRepository(),
      send: async (_senderId, input) => {
        sentPayloads.push(input);
        return sampleMessage({
          body: input.body ?? null,
          attachmentMediaId: input.attachmentMediaId ?? null,
          attachmentType: input.attachmentType ?? null,
          linkPreviewUrl: input.linkPreviewUrl ?? null,
          linkPreviewTitle: input.linkPreviewTitle ?? null,
          linkPreviewDescription: input.linkPreviewDescription ?? null,
        });
      },
      forward: async (_userId, input) => {
        if (input.messageId === MSG_1) {
          return sampleMessage({ conversationId: input.targetConversationId, forwardedFromMessageId: MSG_1 });
        }
        throw new MessageUnavailableError();
      },
      setStar: async () => undefined,
      listStarred: async (_userId, cursor) => {
        if (cursor === 'bad') throw new InvalidCursorError();
        return { items: [{ ...sampleMessage(), starredAt: new Date('2026-11-26T00:05:00.000Z') }] };
      },
    };
    const linkPreviewFetcher = new LinkPreviewFetcher({
      enabled: true,
      fetchFn: vi.fn<typeof fetch>().mockResolvedValue(
        new Response('<title>GenX Docs</title><meta name="description" content="Docs">', {
          status: 200,
          headers: { 'content-type': 'text/html' },
        }),
      ),
    });
    const app = buildApp({
      repository,
      linkPreviewFetcher,
      onMessageSent: (message) => broadcasted.push(message),
    });
    const headers = { 'x-genx-user-id': USER_1 };

    const ssrfSend = await app.inject({
      method: 'POST',
      url: '/v1/messages',
      headers,
      payload: {
        conversationId: CONV_1,
        body: 'check this',
        linkPreviewUrl: 'http://169.254.169.254/latest/meta-data/',
        idempotencyKey: IDEMPOTENCY_1,
      },
    });
    expect(ssrfSend.statusCode).toBe(400);

    const attachmentSend = await app.inject({
      method: 'POST',
      url: '/v1/messages',
      headers,
      payload: {
        conversationId: CONV_1,
        attachmentMediaId: MEDIA_1,
        attachmentType: 'AUDIO_VOICE',
        linkPreviewUrl: 'https://genx.dev/docs',
        idempotencyKey: IDEMPOTENCY_1,
      },
    });
    expect(attachmentSend.statusCode).toBe(201);
    expect(attachmentSend.json()).toMatchObject({
      attachmentMediaId: MEDIA_1,
      attachmentType: 'AUDIO_VOICE',
      linkPreviewUrl: 'https://genx.dev/docs',
      linkPreviewTitle: 'GenX Docs',
      linkPreviewDescription: 'Docs',
    });
    expect(sentPayloads).toHaveLength(1);

    const forwarded = await app.inject({
      method: 'POST',
      url: '/v1/messages/forward',
      headers,
      payload: { messageId: MSG_1, targetConversationId: CONV_2, idempotencyKey: IDEMPOTENCY_1 },
    });
    expect(forwarded.statusCode).toBe(201);
    expect(forwarded.json()).toMatchObject({ conversationId: CONV_2, forwardedFromMessageId: MSG_1 });
    expect(broadcasted).toHaveLength(2);

    const starred = await app.inject({
      method: 'POST',
      url: '/v1/messages/star',
      headers,
      payload: { messageId: MSG_1, starred: true, idempotencyKey: IDEMPOTENCY_1 },
    });
    expect(starred.statusCode).toBe(204);

    const starredList = await app.inject({ method: 'GET', url: '/v1/messages/starred', headers });
    expect(starredList.statusCode).toBe(200);
    expect(starredList.json().items).toHaveLength(1);

    const invalidCursor = await app.inject({ method: 'GET', url: '/v1/messages/starred?cursor=bad', headers });
    expect(invalidCursor.statusCode).toBe(400);
    await app.close();
  });

  it('handles link previews and presence endpoints with SSRF and privacy protection', async () => {
    const kv = new Map<string, string>();
    const redis: RedisPresenceClient = {
      set: async (key, value) => { kv.set(key, value); return 'OK'; },
      mget: async (...keys) => keys.map((key) => kv.get(key) ?? null),
    };
    const presenceStore = new RedisPresenceStore(redis);
    const disabledPreviewApp = buildApp({
      repository: baseRepository(),
      linkPreviewFetcher: new LinkPreviewFetcher({ enabled: false }),
    });
    const disabledRes = await disabledPreviewApp.inject({
      method: 'POST',
      url: '/v1/messages/link-preview',
      headers: { 'x-genx-user-id': USER_1 },
      payload: { url: 'https://example.com' },
    });
    expect(disabledRes.statusCode).toBe(503);
    await disabledPreviewApp.close();

    const app = buildApp({
      repository: baseRepository(),
      presenceStore,
      presenceVisibilityCheck: (_viewer, target) => ({ visibility: target === USER_3 ? 'NOBODY' : 'EVERYONE' }),
      linkPreviewFetcher: new LinkPreviewFetcher({
        enabled: true,
        fetchFn: vi.fn<typeof fetch>().mockResolvedValue(
          new Response('<title>Preview Title</title><meta name="description" content="Preview Desc">', {
            status: 200,
            headers: { 'content-type': 'text/html' },
          }),
        ),
      }),
    });

    const ssrfRes = await app.inject({
      method: 'POST',
      url: '/v1/messages/link-preview',
      headers: { 'x-genx-user-id': USER_1 },
      payload: { url: 'http://127.0.0.1:8080/internal' },
    });
    expect(ssrfRes.statusCode).toBe(400);

    const previewRes = await app.inject({
      method: 'POST',
      url: '/v1/messages/link-preview',
      headers: { 'x-genx-user-id': USER_1 },
      payload: { url: 'https://example.com/article' },
    });
    expect(previewRes.statusCode).toBe(200);
    expect(previewRes.json()).toEqual({
      url: 'https://example.com/article',
      title: 'Preview Title',
      description: 'Preview Desc',
    });

    const hb1 = await app.inject({
      method: 'POST',
      url: '/v1/presence',
      headers: { 'x-genx-user-id': USER_2 },
      payload: { status: 'ONLINE' },
    });
    expect(hb1.statusCode).toBe(200);

    await app.inject({
      method: 'POST',
      url: '/v1/presence',
      headers: { 'x-genx-user-id': USER_3 },
      payload: { status: 'ONLINE' },
    });

    const queryRes = await app.inject({
      method: 'POST',
      url: '/v1/presence/query',
      headers: { 'x-genx-user-id': USER_1 },
      payload: { userIds: [USER_2, USER_3] },
    });
    expect(queryRes.statusCode).toBe(200);
    expect(queryRes.json().items).toEqual([
      { userId: USER_2, status: 'ONLINE', updatedAt: expect.any(String) },
      { userId: USER_3, status: 'OFFLINE', updatedAt: null },
    ]);
    await app.close();
  });
});
