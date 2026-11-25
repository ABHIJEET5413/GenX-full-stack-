import type { AddressInfo } from 'node:net';
import { SignJWT } from 'jose';
import { io, type Socket } from 'socket.io-client';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { attachRealtimeGateway, broadcastMessage } from './realtime.js';
import { attachRedisAdapter } from './realtime-redis.js';

const redisUrl = process.env.REDIS_URL;
const secret = 'a-long-development-secret-that-is-not-for-production';
const conversationId = '123e4567-e89b-12d3-a456-426614174001';
const firstUserId = '123e4567-e89b-12d3-a456-426614174002';
const secondUserId = '123e4567-e89b-12d3-a456-426614174003';
type JoinResult = { ok: true } | { ok: false; code: string };

const tokenFor = async (userId: string): Promise<string> => new SignJWT({ sid: 'session-1' })
  .setProtectedHeader({ alg: 'HS256' })
  .setSubject(userId)
  .setExpirationTime('15m')
  .sign(new TextEncoder().encode(secret));

const connect = async (url: string, token: string): Promise<Socket> => new Promise((resolve, reject) => {
  const socket = io(url, { auth: { token }, transports: ['websocket'] });
  socket.once('connect', () => resolve(socket));
  socket.once('connect_error', reject);
});

const repository = {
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

describe.skipIf(!redisUrl)('Redis-backed realtime gateway', () => {
  it('forwards typing and committed messages between separate Socket.io replicas', async () => {
    const firstApp = buildApp({ repository });
    const secondApp = buildApp({ repository });
    const firstRealtime = attachRealtimeGateway(firstApp.server, repository, secret);
    const secondRealtime = attachRealtimeGateway(secondApp.server, repository, secret);
    await Promise.all([
      attachRedisAdapter(firstRealtime, redisUrl!),
      attachRedisAdapter(secondRealtime, redisUrl!),
    ]);
    await Promise.all([firstApp.listen({ port: 0, host: '127.0.0.1' }), secondApp.listen({ port: 0, host: '127.0.0.1' })]);
    const firstPort = (firstApp.server.address() as AddressInfo).port;
    const secondPort = (secondApp.server.address() as AddressInfo).port;
    const [sender, receiver] = await Promise.all([
      connect(`http://127.0.0.1:${firstPort}`, await tokenFor(firstUserId)),
      connect(`http://127.0.0.1:${secondPort}`, await tokenFor(secondUserId)),
    ]);
    try {
      await Promise.all([sender, receiver].map((socket) => new Promise<void>((resolve, reject) => {
        socket.emit('conversation:join', { conversationId }, (result: JoinResult) => result.ok ? resolve() : reject(new Error(result.code)));
      })));
      const typing = new Promise<{ conversationId: string; active: boolean; userId: string }>((resolve) => receiver.once('conversation:typing', resolve));
      sender.emit('conversation:typing', { conversationId, active: true });
      await expect(typing).resolves.toEqual({ conversationId, active: true, userId: firstUserId });
      const message = new Promise<{ id: string; conversationId: string; createdAt: string }>((resolve) => receiver.once('conversation:message', resolve));
      broadcastMessage(firstRealtime, { id: '123e4567-e89b-12d3-a456-426614174004', conversationId, senderId: firstUserId, body: 'Cross-replica hello', createdAt: new Date(), editedAt: null, unsentAt: null, vanishAt: null, replyToMessageId: null });
      await expect(message).resolves.toMatchObject({ conversationId, createdAt: expect.any(String) });
    } finally {
      sender.disconnect();
      receiver.disconnect();
      await Promise.all([firstRealtime.close(), secondRealtime.close(), firstApp.close(), secondApp.close()]);
    }
  });
});
