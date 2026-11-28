import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { SignJWT } from 'jose';
import { io } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { formatInboxPreview, sanitizeDmText } from './dm-preview.js';
import { DmPresenceHelper } from './dm-presence.js';
import { DmReadService } from './dm-read-queries.js';
import { DmMutationService } from './dm-service.js';
import {
  attachRealtimeGateway,
  broadcastDmAccepted,
  broadcastDmReaction,
  broadcastDmRead,
  broadcastDmSent,
  broadcastDmUnsent,
  type MessagingRealtimeServer,
} from './realtime.js';
import { PrismaMessagingRepository } from './prisma-repository.js';
import { UnavailableMessagingRepository } from './repository.js';

describe('DM unit helpers', () => {
  it('formats inbox previews and strips control characters safely', () => {
    const me = randomUUID();
    const other = randomUUID();
    expect(sanitizeDmText('Hello\x00\x07\nWorld')).toBe('Hello\nWorld');
    expect(
      formatInboxPreview({ id: '1', senderId: other, type: 'IMAGE', body: null, unsentAt: null }, me),
    ).toBe('Sent a photo');
    expect(
      formatInboxPreview({ id: '2', senderId: me, type: 'TEXT', body: 'On my way', unsentAt: null }, me),
    ).toBe('You: On my way');
    expect(
      formatInboxPreview({ id: '3', senderId: other, type: 'TEXT', body: 'hi', unsentAt: new Date() }, me),
    ).toBe('Message unsent');
  });
});

const dbUrl = process.env.MESSAGING_DATABASE_URL ?? process.env.DATABASE_URL;
const jwtSecret = 'dm-integration-test-secret-minimum-32-chars';

const signToken = (sub: string, acct: 'NORMAL' | 'ANONYMOUS' = 'NORMAL') =>
  new SignJWT({ sid: 'sid-dm', acct })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(sub)
    .setExpirationTime('15m')
    .sign(new TextEncoder().encode(jwtSecret));

describe.skipIf(!dbUrl)('DM Neon integration + Socket.io lifecycle', () => {
  const prisma = dbUrl ? new PrismaClient({ datasourceUrl: dbUrl }) : undefined;
  const tag = `dm${String(Date.now()).slice(-7)}`;
  const alice = randomUUID();
  const bob = randomUUID();
  const charlie = randomUUID();
  const userIds = [alice, bob, charlie];
  const createdConvIds: string[] = [];

  beforeAll(async () => {
    if (!prisma) return;
    await prisma.$connect();
    for (const [idx, uid] of userIds.entries()) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO auth."User" (id, username, "accountType", status, dob, "showActivityStatus")
         VALUES ($1::uuid, $2, 'NORMAL', 'ACTIVE', '1997-01-01'::timestamptz, $3)`,
        uid,
        `${tag}_${idx}`,
        idx !== 2,
      );
      await prisma.$executeRawUnsafe(
        `INSERT INTO users."Profile" ("userId", "displayName", "isPrivate") VALUES ($1::uuid, $2, false)`,
        uid,
        `Person ${idx}`,
      );
    }
    // Alice follows Bob (Bob -> Alice goes directly to Alice's Inbox), Charlie does NOT follow Alice (goes to Requests)
    await prisma.$executeRawUnsafe(
      `INSERT INTO users."Relationship" ("sourceUserId", "targetUserId", status) VALUES ($1::uuid, $2::uuid, 'FOLLOWING')`,
      alice,
      bob,
    );
  }, 30_000);

  afterAll(async () => {
    if (!prisma) return;
    if (createdConvIds.length) {
      await prisma.$executeRawUnsafe(`DELETE FROM messaging."Notification" WHERE "conversationId"::text = ANY($1::text[])`, createdConvIds);
      await prisma.$executeRawUnsafe(`DELETE FROM messaging."Conversation" WHERE id::text = ANY($1::text[])`, createdConvIds);
    }
    await prisma.$executeRawUnsafe(`DELETE FROM users."Block" WHERE "sourceUserId"::text = ANY($1::text[]) OR "targetUserId"::text = ANY($1::text[])`, userIds);
    await prisma.$executeRawUnsafe(`DELETE FROM users."Relationship" WHERE "sourceUserId"::text = ANY($1::text[]) OR "targetUserId"::text = ANY($1::text[])`, userIds);
    await prisma.$executeRawUnsafe(`DELETE FROM users."Profile" WHERE "userId"::text = ANY($1::text[])`, userIds);
    await prisma.$executeRawUnsafe(`DELETE FROM auth."User" WHERE id::text = ANY($1::text[])`, userIds);
    await prisma.$disconnect();
  }, 30_000);

  it('routes non-followers to Requests, enforces 1-message text limit, allows silent read, then Accept unlocks real-time chat', async () => {
    if (!prisma) return;
    const reader = new DmReadService(prisma);
    const mutations = new DmMutationService(prisma, reader);
    const dmPresence = new DmPresenceHelper(prisma, reader);
    let ioRef: MessagingRealtimeServer | undefined;

    const app = buildApp({
      repository: new PrismaMessagingRepository(prisma),
      dmReader: reader,
      dmMutations: mutations,
      dmHooks: {
        onDmSent: (p) => { if (ioRef) broadcastDmSent(ioRef, p); },
        onDmUnsent: (p) => { if (ioRef) broadcastDmUnsent(ioRef, p); },
        onDmReaction: (p) => { if (ioRef) broadcastDmReaction(ioRef, p); },
        onDmRead: (p) => { if (ioRef) broadcastDmRead(ioRef, p); },
        onDmAccepted: (p) => { if (ioRef) broadcastDmAccepted(ioRef, p); },
      },
    });
    const rt = attachRealtimeGateway(app.server, new UnavailableMessagingRepository(), jwtSecret, undefined, { dmPresence });
    ioRef = rt;
    await app.listen({ port: 0, host: '127.0.0.1' });
    const port = (app.server.address() as AddressInfo).port;

    const aliceSock = io(`http://127.0.0.1:${port}`, { auth: { token: await signToken(alice) }, transports: ['websocket'] });
    const charlieSock = io(`http://127.0.0.1:${port}`, { auth: { token: await signToken(charlie) }, transports: ['websocket'] });
    await Promise.all([
      new Promise<void>((r) => aliceSock.once('connect', () => r())),
      new Promise<void>((r) => charlieSock.once('connect', () => r())),
    ]);

    try {
      // 1) Alice -> Charlie (Charlie does NOT follow Alice -> lands in Charlie's Requests, NOT Inbox, NO Notification)
      const firstSend = await app.inject({
        method: 'POST',
        url: '/v1/conversations/direct',
        headers: { 'x-genx-user-id': alice },
        payload: { recipientId: charlie, type: 'TEXT', text: 'Hey Charlie, want to collab?' },
      });
      expect(firstSend.statusCode).toBe(201);
      const reqConvId = firstSend.json().conversationId as string;
      createdConvIds.push(reqConvId);

      // Alice cannot send a 2nd message or image while PENDING
      const secondBlocked = await app.inject({
        method: 'POST',
        url: `/v1/conversations/${reqConvId}/messages`,
        headers: { 'x-genx-user-id': alice },
        payload: { type: 'TEXT', text: 'Second ping' },
      });
      expect(secondBlocked.statusCode).toBe(409);

      const mediaBlocked = await app.inject({
        method: 'POST',
        url: `/v1/conversations/${reqConvId}/messages`,
        headers: { 'x-genx-user-id': alice },
        payload: { type: 'IMAGE', mediaUrls: [{ contentType: 'image/jpeg', url: 'https://cdn.example/a.jpg' }] },
      });
      expect(mediaBlocked.statusCode).toBe(409);

      // Charlie checks inbox (0 req convs) vs requests (1 pending request) & reads silently WITHOUT triggering Seen
      const charlieInbox = await app.inject({ method: 'GET', url: '/v1/conversations?folder=inbox', headers: { 'x-genx-user-id': charlie } });
      expect(charlieInbox.json().items.some((c: any) => c.id === reqConvId)).toBe(false);
      expect(charlieInbox.json().unreadRequestsCount).toBeGreaterThanOrEqual(1);

      const readReq = await app.inject({ method: 'POST', url: `/v1/conversations/${reqConvId}/read`, headers: { 'x-genx-user-id': charlie } });
      expect(readReq.statusCode).toBe(200);
      expect(readReq.json().seenEmitted).toBe(false);
      const aliceViewBefore = await app.inject({ method: 'GET', url: `/v1/conversations/${reqConvId}`, headers: { 'x-genx-user-id': alice } });
      expect(aliceViewBefore.json().peerLastReadAt).toBeNull();

      // Join sockets & accept request -> transitions to ACTIVE and emits conversation:accepted
      await new Promise<void>((r) => aliceSock.emit('conversation:join', { conversationId: reqConvId }, () => r()));
      await new Promise<void>((r) => charlieSock.emit('conversation:join', { conversationId: reqConvId }, () => r()));
      const acceptedEvt = new Promise<any>((r) => aliceSock.once('conversation:accepted', r));

      const acc = await app.inject({ method: 'POST', url: `/v1/conversations/${reqConvId}/accept`, headers: { 'x-genx-user-id': charlie } });
      expect(acc.statusCode).toBe(200);
      expect((await acceptedEvt).conversationId).toBe(reqConvId);

      // Alice now sends photo + gets live reaction + read receipt ("Seen") + unsend
      const msgEvt = new Promise<any>((r) => charlieSock.once('message:new', r));
      const photoSend = await app.inject({
        method: 'POST',
        url: `/v1/conversations/${reqConvId}/messages`,
        headers: { 'x-genx-user-id': alice },
        payload: {
          type: 'IMAGE',
          text: 'Mockup',
          mediaUrls: [{ contentType: 'image/png', url: 'https://cdn.example/m.png', width: 800, height: 800 }],
        },
      });
      expect(photoSend.statusCode).toBe(201);
      const msgId = (await msgEvt).id as string;

      const reactRes = await app.inject({
        method: 'POST',
        url: `/v1/messages/${msgId}/react`,
        headers: { 'x-genx-user-id': charlie },
        payload: { emoji: '🔥' },
      });
      expect(reactRes.statusCode).toBe(200);
      expect(reactRes.json().reactions).toHaveLength(1);

      const seenEvt = new Promise<any>((r) => aliceSock.once('conversation:read', r));
      const readActive = await app.inject({ method: 'POST', url: `/v1/conversations/${reqConvId}/read`, headers: { 'x-genx-user-id': charlie } });
      expect(readActive.json().seenEmitted).toBe(true);
      expect((await seenEvt).userId).toBe(charlie);

      const unsentRes = await app.inject({ method: 'POST', url: `/v1/messages/${msgId}/unsend`, headers: { 'x-genx-user-id': alice } });
      expect(unsentRes.statusCode).toBe(200);
      expect(unsentRes.json().unsentAt).toBeTruthy();

      // 2) Bob -> Alice (Alice follows Bob -> immediately ACTIVE inbox, not Requests)
      const bobSend = await app.inject({
        method: 'POST',
        url: '/v1/conversations/direct',
        headers: { 'x-genx-user-id': bob },
        payload: { recipientId: alice, type: 'TEXT', text: 'Direct inbox ping!' },
      });
      expect(bobSend.statusCode).toBe(201);
      const bobConvId = bobSend.json().conversationId as string;
      createdConvIds.push(bobConvId);
      const aliceReqCheck = await app.inject({ method: 'GET', url: `/v1/conversations/${bobConvId}`, headers: { 'x-genx-user-id': alice } });
      expect(aliceReqCheck.json().status).toBe('ACTIVE');
    } finally {
      aliceSock.disconnect();
      charlieSock.disconnect();
      await rt.close();
      await app.close();
    }
  }, 30_000);
});
