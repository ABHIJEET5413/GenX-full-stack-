import type { AddressInfo } from 'node:net';
import { SignJWT } from 'jose';
import { io, type Socket } from 'socket.io-client';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { attachRealtimeGateway } from './realtime.js';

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

describe('realtime gateway', () => {
  it('joins verified members and forwards typing within the conversation room', async () => {
    const repository = { createConversation: async () => ({ id: conversationId }), send: async () => ({ id: 'unused', conversationId, senderId: firstUserId, body: 'unused', createdAt: new Date(), editedAt: null, unsentAt: null, vanishAt: null, replyToMessageId: null }), markReceipt: async () => ({ messageId: 'unused', userId: firstUserId, deliveredAt: new Date(), readAt: null }), edit: async () => ({ id: 'unused', conversationId, senderId: firstUserId, body: 'updated', createdAt: new Date(), editedAt: new Date(), unsentAt: null, vanishAt: null, replyToMessageId: null }), unsend: async () => ({ id: 'unused', conversationId, senderId: firstUserId, body: null, createdAt: new Date(), editedAt: null, unsentAt: new Date(), vanishAt: null, replyToMessageId: null }), addReaction: async () => undefined, removeReaction: async () => undefined, setMute: async () => undefined, setArchive: async () => undefined, search: async () => ({ items: [] }), isMember: async () => true, isReady: async () => true };
    const app = buildApp({ repository });
    const realtime = attachRealtimeGateway(app.server, repository, secret);
    await app.listen({ port: 0, host: '127.0.0.1' });
    const port = (app.server.address() as AddressInfo).port;
    const [sender, receiver] = await Promise.all([connect(`http://127.0.0.1:${port}`, await tokenFor(firstUserId)), connect(`http://127.0.0.1:${port}`, await tokenFor(secondUserId))]);
    try {
      await new Promise<void>((resolve, reject) => sender.emit('conversation:join', { conversationId }, (result: JoinResult) => result.ok ? resolve() : reject(new Error(result.code))));
      await new Promise<void>((resolve, reject) => receiver.emit('conversation:join', { conversationId }, (result: JoinResult) => result.ok ? resolve() : reject(new Error(result.code))));
      const typing = new Promise<{ conversationId: string; active: boolean; userId: string }>((resolve) => receiver.once('conversation:typing', resolve));
      sender.emit('conversation:typing', { conversationId, active: true });
      await expect(typing).resolves.toEqual({ conversationId, active: true, userId: firstUserId });
    } finally {
      sender.disconnect();
      receiver.disconnect();
      await realtime.close();
      await app.close();
    }
  });
});
