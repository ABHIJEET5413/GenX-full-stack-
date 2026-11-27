import type { AddressInfo } from 'node:net';
import { SignJWT } from 'jose';
import { io, type Socket } from 'socket.io-client';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { RedisPresenceStore, type PresenceRecord, type RedisPresenceClient } from './presence.js';
import { attachRealtimeGateway, broadcastMessage } from './realtime.js';
import type { MessageRecord } from './repository.js';

const secret = 'a-long-development-secret-that-is-not-for-production';
const conversationId = '123e4567-e89b-12d3-a456-426614174001';
const firstUserId = '123e4567-e89b-12d3-a456-426614174002';
const secondUserId = '123e4567-e89b-12d3-a456-426614174003';
type JoinResult = { ok: true } | { ok: false; code: string };

const tokenFor = async (userId: string): Promise<string> => new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject(userId).setExpirationTime('15m').sign(new TextEncoder().encode(secret));
const connect = async (url: string, token: string): Promise<Socket> => new Promise((resolve, reject) => {
  const socket = io(url, { auth: { token }, transports: ['websocket'] });
  socket.once('connect', () => resolve(socket));
  socket.once('connect_error', reject);
});

const mockRepository = {
  createConversation: async () => ({ id: conversationId }),
  send: async () => ({ id: 'unused', conversationId, senderId: firstUserId, body: 'unused', createdAt: new Date(), editedAt: null, unsentAt: null, vanishAt: null, replyToMessageId: null }),
  markReceipt: async () => ({ messageId: 'unused', userId: firstUserId, deliveredAt: new Date(), readAt: null }),
  edit: async () => ({ id: 'unused', conversationId, senderId: firstUserId, body: 'updated', createdAt: new Date(), editedAt: new Date(), unsentAt: null, vanishAt: null, replyToMessageId: null }),
  unsend: async () => ({ id: 'unused', conversationId, senderId: firstUserId, body: null, createdAt: new Date(), editedAt: null, unsentAt: new Date(), vanishAt: null, replyToMessageId: null }),
  addReaction: async () => undefined,
  removeReaction: async () => undefined,
  setMute: async () => undefined,
  setArchive: async () => undefined,
  search: async () => ({ items: [] }),
  isMember: async () => true,
  isReady: async () => true,
};

describe('realtime gateway', () => {
  it('joins verified members and forwards typing and committed messages within the conversation room', async () => {
    let publishMessage: ((message: MessageRecord) => void) | undefined;
    const app = buildApp({ repository: mockRepository, onMessageSent: (message) => publishMessage?.(message) });
    const realtime = attachRealtimeGateway(app.server, mockRepository, secret);
    publishMessage = (message) => broadcastMessage(realtime, message);
    await app.listen({ port: 0, host: '127.0.0.1' });
    const port = (app.server.address() as AddressInfo).port;
    const [sender, receiver] = await Promise.all([connect(`http://127.0.0.1:${port}`, await tokenFor(firstUserId)), connect(`http://127.0.0.1:${port}`, await tokenFor(secondUserId))]);
    try {
      await new Promise<void>((resolve, reject) => sender.emit('conversation:join', { conversationId }, (result: JoinResult) => result.ok ? resolve() : reject(new Error(result.code))));
      await new Promise<void>((resolve, reject) => receiver.emit('conversation:join', { conversationId }, (result: JoinResult) => result.ok ? resolve() : reject(new Error(result.code))));
      const typing = new Promise<{ conversationId: string; active: boolean; userId: string }>((resolve) => receiver.once('conversation:typing', resolve));
      sender.emit('conversation:typing', { conversationId, active: true });
      await expect(typing).resolves.toEqual({ conversationId, active: true, userId: firstUserId });
      const message = new Promise<{ id: string; conversationId: string; createdAt: string }>((resolve) => receiver.once('conversation:message', resolve));
      const sent = await app.inject({ method: 'POST', url: '/v1/messages', headers: { 'x-genx-user-id': firstUserId }, payload: { conversationId, body: 'Realtime hello', idempotencyKey: '123e4567-e89b-12d3-a456-426614174004' } });
      expect(sent.statusCode).toBe(201);
      await expect(message).resolves.toMatchObject({ id: 'unused', conversationId, createdAt: expect.any(String) });
    } finally {
      sender.disconnect();
      receiver.disconnect();
      await realtime.close();
      await app.close();
    }
  });

  it('emits presence:update on connect, heartbeat, and disconnect when PresenceStore is enabled', async () => {
    const kv = new Map<string, string>();
    const redis: RedisPresenceClient = {
      set: async (key, value) => { kv.set(key, value); return 'OK'; },
      mget: async (...keys) => keys.map((key) => kv.get(key) ?? null),
    };
    const presenceStore = new RedisPresenceStore(redis);
    const app = buildApp({ repository: mockRepository, presenceStore });
    const realtime = attachRealtimeGateway(app.server, mockRepository, secret, undefined, { presenceStore });
    await app.listen({ port: 0, host: '127.0.0.1' });
    const port = (app.server.address() as AddressInfo).port;
    const receiver = await connect(`http://127.0.0.1:${port}`, await tokenFor(secondUserId));
    const events: PresenceRecord[] = [];
    receiver.on('presence:update', (event: PresenceRecord) => {
      if (event.userId === firstUserId) events.push(event);
    });

    const onlineReceived = new Promise<PresenceRecord>((resolve) => {
      receiver.on('presence:update', (event: PresenceRecord) => {
        if (event.userId === firstUserId && event.status === 'ONLINE') resolve(event);
      });
    });
    const sender = await connect(`http://127.0.0.1:${port}`, await tokenFor(firstUserId));

    try {
      await expect(onlineReceived).resolves.toMatchObject({ userId: firstUserId, status: 'ONLINE', updatedAt: expect.any(String) });

      const awayReceived = new Promise<PresenceRecord>((resolve) => {
        receiver.on('presence:update', (event: PresenceRecord) => {
          if (event.userId === firstUserId && event.status === 'AWAY') resolve(event);
        });
      });
      sender.emit('presence:heartbeat', { status: 'AWAY' });
      await expect(awayReceived).resolves.toMatchObject({ userId: firstUserId, status: 'AWAY', updatedAt: expect.any(String) });

      const offlineReceived = new Promise<PresenceRecord>((resolve) => {
        receiver.on('presence:update', (event: PresenceRecord) => {
          if (event.userId === firstUserId && event.status === 'OFFLINE') resolve(event);
        });
      });
      sender.disconnect();
      await expect(offlineReceived).resolves.toMatchObject({ userId: firstUserId, status: 'OFFLINE', updatedAt: expect.any(String) });
      expect(events.map((e) => e.status)).toEqual(['ONLINE', 'AWAY', 'OFFLINE']);
    } finally {
      sender.disconnect();
      receiver.disconnect();
      await realtime.close();
      await app.close();
    }
  });

  it('rejects ANONYMOUS users during the Socket.io handshake', async () => {
    const app = buildApp({ repository: mockRepository });
    const realtime = attachRealtimeGateway(app.server, mockRepository, secret);
    await app.listen({ port: 0, host: '127.0.0.1' });
    const port = (app.server.address() as AddressInfo).port;
    const anonToken = await new SignJWT({ sid: 'anon-1', acct: 'ANONYMOUS', eat: new Date(Date.now() + 60_000).toISOString() })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(firstUserId)
      .setExpirationTime('1h')
      .sign(new TextEncoder().encode(secret));
    try {
      await expect(connect(`http://127.0.0.1:${port}`, anonToken)).rejects.toThrow('FORBIDDEN_ANONYMOUS');
    } finally {
      await realtime.close();
      await app.close();
    }
  });
});
