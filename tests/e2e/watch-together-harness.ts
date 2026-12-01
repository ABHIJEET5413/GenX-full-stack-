import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import { Server } from 'socket.io';
import { SignJWT } from 'jose';
import { buildApp as buildWatchApp } from '../../services/watch-service/src/app.js';
import { MemoryWatchRepository } from '../../services/watch-service/src/memory-repository.js';
import { WatchRateLimiter } from '../../services/watch-service/src/rate-limit.js';
import { bindWatchSocketHandlers, broadcastWatchEvent, type WatchRealtimeEventType } from '../../services/messaging-service/src/watch-realtime.js';
import { buildGateway } from '../../apps/api-gateway/src/app.js';
import { AccessVerifier } from '../../apps/api-gateway/src/access-verifier.js';
import { BaseHttpServiceClient } from '../../apps/api-gateway/src/http-utils.js';
import { HttpMessagingServiceClient } from '../../apps/api-gateway/src/messaging-client.js';

export const TEST_JWT_SECRET = `${randomUUID()}-${randomUUID()}`;

export type TestAccount = {
  id: string;
  username: string;
  name: string;
  accountType: 'NORMAL' | 'ANONYMOUS';
  watchInvitePolicy: 'EVERYONE' | 'FOLLOWING' | 'NOBODY';
};

export const TEST_USERS = {
  alice: { id: '11111111-1111-4111-8111-111111111111', username: 'alice', name: 'Alice Host', accountType: 'NORMAL', watchInvitePolicy: 'EVERYONE' } as TestAccount,
  bob: { id: '22222222-2222-4222-8222-222222222222', username: 'bob', name: 'Bob Viewer', accountType: 'NORMAL', watchInvitePolicy: 'EVERYONE' } as TestAccount,
  charlie: { id: '33333333-3333-4333-8333-333333333333', username: 'charlie', name: 'Charlie Late', accountType: 'NORMAL', watchInvitePolicy: 'EVERYONE' } as TestAccount,
  eve: { id: '44444444-4444-4444-8444-444444444444', username: 'eve', name: 'Eve Stranger', accountType: 'NORMAL', watchInvitePolicy: 'EVERYONE' } as TestAccount,
  guest: { id: '55555555-5555-4555-8555-555555555555', username: 'guest_demo', name: 'Guest User', accountType: 'ANONYMOUS', watchInvitePolicy: 'EVERYONE' } as TestAccount,
} as const;

export const USERS_BY_ID = new Map<string, TestAccount>(Object.values(TEST_USERS).map((u) => [u.id, u]));

export async function signTestJwt(user: TestAccount): Promise<string> {
  return new SignJWT({
    sid: randomUUID(),
    acct: user.accountType,
    ...(user.accountType === 'ANONYMOUS' ? { eat: new Date(Date.now() + 86_400_000).toISOString() } : {}),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setExpirationTime('2h')
    .sign(new TextEncoder().encode(TEST_JWT_SECRET));
}

type StoredDmMsg = {
  id: string;
  conversationId: string;
  senderId: string;
  type: string;
  body: string | null;
  text: string | null;
  mediaUrls: unknown[];
  mediaMeta: Record<string, unknown> | null;
  sharedPostId: null;
  sharedPost: null;
  replyToMessageId: null;
  attachmentMediaId: null;
  attachmentType: null;
  linkPreviewUrl: null;
  linkPreviewTitle: null;
  linkPreviewDescription: null;
  createdAt: string;
  editedAt: null;
  unsentAt: null;
  reactions: unknown[];
};

type StoredConv = { id: string; members: [string, string]; messages: StoredDmMsg[]; lastMessageAt: string };
type StoredNotif = {
  id: string;
  recipientId: string;
  type: string;
  createdAt: string;
  readAt: string | null;
  isRead: boolean;
  count: number;
  otherActorsCount: number;
  previewText: string | null;
  actor: { id: string; username: string; name: string; avatarUrl: null };
  target: { kind: string; id: string; conversationId: string | null };
  followState: 'NONE';
  followRequestId: null;
  metadata: Record<string, unknown>;
};

export async function startWatchTogetherHarness(ports = { gateway: 4190, watch: 4191, messaging: 4192, webPort: 3190 }) {
  process.env.CORS_ORIGIN = `http://127.0.0.1:${ports.webPort},http://localhost:${ports.webPort}`;

  const blockedPairs = new Set<string>([`${TEST_USERS.alice.id}:${TEST_USERS.eve.id}`]);
  const isBlocked = (a: string, b: string) => blockedPairs.has(`${a}:${b}`) || blockedPairs.has(`${b}:${a}`);
  // Alice follows Bob (so Bob sees Alice's FRIENDS rooms and can join them; Charlie is a stranger).
  const followingEdges: Array<[string, string]> = [
    [TEST_USERS.alice.id, TEST_USERS.bob.id],
    [TEST_USERS.bob.id, TEST_USERS.alice.id],
  ];
  const getWatchCtx = (uid: string) => ({
    followerIds: followingEdges.filter(([, to]) => to === uid).map(([from]) => from),
    followingIds: followingEdges.filter(([from]) => from === uid).map(([, to]) => to),
    blockedUserIds: Object.values(TEST_USERS).filter((u) => u.id !== uid && isBlocked(uid, u.id)).map((u) => u.id),
  });

  // 1. Real watch-service with in-memory repository (zero prod DB contact).
  const watchRepo = new MemoryWatchRepository();
  const watchApp = buildWatchApp({ repository: watchRepo, rateLimiter: new WatchRateLimiter(undefined) });
  await watchApp.listen({ host: '127.0.0.1', port: ports.watch });

  // 2. Real Socket.io + in-memory DM & Notification server on messaging port.
  const msgApp = Fastify({ logger: false });
  const convs = new Map<string, StoredConv>();
  const notifs = new Map<string, StoredNotif[]>();

  const getOrCreateConv = (a: string, b: string): StoredConv => {
    for (const c of convs.values()) {
      if ((c.members[0] === a && c.members[1] === b) || (c.members[0] === b && c.members[1] === a)) return c;
    }
    const conv: StoredConv = { id: randomUUID(), members: [a, b], messages: [], lastMessageAt: new Date().toISOString() };
    convs.set(conv.id, conv);
    return conv;
  };

  const io = new Server(msgApp.server, {
    cors: { origin: [`http://127.0.0.1:${ports.webPort}`, `http://localhost:${ports.webPort}`], credentials: true },
  });
  const verifier = new AccessVerifier(TEST_JWT_SECRET);

  io.use(async (socket, next) => {
    const raw = (socket.handshake.auth as { token?: string } | undefined)?.token ?? '';
    const cookie = socket.handshake.headers.cookie ?? '';
    const cookieMatch = cookie.match(/genx_session=([^;]+)/);
    const token = raw || (cookieMatch?.[1] ? decodeURIComponent(cookieMatch[1]) : '');
    const id = await verifier.subject(token ? `Bearer ${token}` : undefined);
    if (!id) return next(new Error('UNAUTHENTICATED'));
    (socket.data as { userId?: string }).userId = id;
    next();
  });

  io.on('connection', (socket) => {
    const uid = (socket.data as { userId: string }).userId;
    void socket.join(`user:${uid}`);
    socket.on('conversation:join', async (input: { conversationId?: string }, cb?: (r: { ok: boolean }) => void) => {
      if (input?.conversationId) await socket.join(`conversation:${input.conversationId}`);
      cb?.({ ok: true });
    });
    bindWatchSocketHandlers(socket, async (userId, partyId) => {
      const u = USERS_BY_ID.get(userId);
      const ctx = getWatchCtx(userId);
      const r = await fetch(`http://127.0.0.1:${ports.watch}/v1/watch/parties/${encodeURIComponent(partyId)}`, {
        headers: {
          'x-genx-user-id': userId,
          'x-genx-account-type': u?.accountType ?? 'NORMAL',
          ...(ctx.followerIds.length ? { 'x-genx-friend-host-ids': ctx.followerIds.join(',') } : {}),
          ...(ctx.blockedUserIds.length ? { 'x-genx-blocked-ids': ctx.blockedUserIds.join(',') } : {}),
        },
      });
      return r.ok;
    });
  });

  msgApp.get('/health/live', async () => ({ status: 'ok' }));

  msgApp.get('/v1/share/recipients', async (req) => {
    const uid = String(req.headers['x-genx-user-id'] ?? '');
    const q = String((req.query as { q?: string }).q ?? '').toLowerCase();
    const items = Object.values(TEST_USERS)
      .filter((u) => u.accountType === 'NORMAL' && u.id !== uid && !isBlocked(uid, u.id))
      .filter((u) => !q || u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q))
      .map((u) => ({ id: u.id, username: u.username, name: u.name, avatarUrl: null, verified: false, isRecentChat: true }));
    return { items };
  });

  msgApp.get('/v1/conversations', async (req) => {
    const uid = String(req.headers['x-genx-user-id'] ?? '');
    const items = [...convs.values()]
      .filter((c) => c.members.includes(uid))
      .sort((a, b) => Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt))
      .map((c) => {
        const peerId = c.members[0] === uid ? c.members[1] : c.members[0];
        const peer = USERS_BY_ID.get(peerId)!;
        const last = c.messages[c.messages.length - 1] ?? null;
        return {
          id: c.id,
          status: 'ACTIVE',
          myRole: 'MEMBER',
          createdAt: c.lastMessageAt,
          lastMessageAt: c.lastMessageAt,
          lastReadAt: c.lastMessageAt,
          peerLastReadAt: null,
          mutedAt: null,
          archivedAt: null,
          unreadCount: 0,
          previewText: last?.type === 'WATCH_INVITE' ? 'Invited you to watch together' : (last?.text ?? ''),
          peer: { id: peer.id, username: peer.username, name: peer.name, avatarUrl: null, verifiedBadge: false, showActivityStatus: true, online: true, lastActiveAt: c.lastMessageAt },
          lastMessage: last ? { id: last.id, senderId: last.senderId, type: last.type, text: last.text, createdAt: last.createdAt, unsentAt: null } : null,
        };
      });
    return { items, unreadRequestsCount: 0 };
  });

  msgApp.get('/v1/conversations/:cid', async (req, reply) => {
    const uid = String(req.headers['x-genx-user-id'] ?? '');
    const cid = (req.params as { cid: string }).cid;
    const c = convs.get(cid);
    if (!c || !c.members.includes(uid)) return reply.code(404).send({ code: 'NOT_FOUND' });
    const peerId = c.members[0] === uid ? c.members[1] : c.members[0];
    const peer = USERS_BY_ID.get(peerId)!;
    return {
      id: c.id, status: 'ACTIVE', myRole: 'MEMBER', createdAt: c.lastMessageAt, lastMessageAt: c.lastMessageAt,
      lastReadAt: c.lastMessageAt, peerLastReadAt: null, mutedAt: null, archivedAt: null, unreadCount: 0,
      previewText: 'Invited you to watch together', sentByMeCount: 1, isBlocked: false,
      peer: { id: peer.id, username: peer.username, name: peer.name, avatarUrl: null, verifiedBadge: false, showActivityStatus: true, online: true, lastActiveAt: c.lastMessageAt },
      lastMessage: null,
    };
  });

  msgApp.get('/v1/conversations/:cid/messages', async (req) => {
    const cid = (req.params as { cid: string }).cid;
    const c = convs.get(cid);
    return { items: c ? [...c.messages].reverse() : [] };
  });

  msgApp.post('/v1/conversations/:cid/read', async () => ({ readAt: new Date().toISOString(), seenEmitted: true }));

  msgApp.get('/v1/notifications', async (req) => {
    const uid = String(req.headers['x-genx-user-id'] ?? '');
    const list = notifs.get(uid) ?? [];
    return { items: list, unreadCount: list.filter((n) => !n.isRead).length, pendingFollowRequestsCount: 0 };
  });

  msgApp.get('/v1/notifications/unread-count', async (req) => {
    const uid = String(req.headers['x-genx-user-id'] ?? '');
    const list = notifs.get(uid) ?? [];
    return { unreadCount: list.filter((n) => !n.isRead).length, pendingFollowRequestsCount: 0 };
  });

  msgApp.post('/v1/notifications/read', async (req) => {
    const uid = String(req.headers['x-genx-user-id'] ?? '');
    for (const n of notifs.get(uid) ?? []) n.isRead = true;
    return { ok: true };
  });

  msgApp.post('/internal/watch/invites/deliver', async (req) => {
    const senderId = String(req.headers['x-genx-user-id'] ?? '');
    const sender = USERS_BY_ID.get(senderId);
    const body = req.body as {
      partyId: string; roomTitle: string; videoTitle: string; videoId?: string | null;
      hostUsername: string; hostDisplayName: string; expiresAt: string;
      invites: Array<{ inviteId: string; recipientId: string }>;
    };
    const results = [];
    for (const inv of body.invites) {
      const conv = getOrCreateConv(senderId, inv.recipientId);
      const nowIso = new Date().toISOString();
      const meta = {
        inviteId: inv.inviteId,
        partyId: body.partyId,
        roomTitle: body.roomTitle,
        videoTitle: body.videoTitle,
        videoId: body.videoId ?? null,
        hostId: senderId,
        hostUsername: body.hostUsername,
        hostName: body.hostDisplayName,
        status: 'PENDING',
        expiresAt: body.expiresAt,
      };
      const msg: StoredDmMsg = {
        id: randomUUID(),
        conversationId: conv.id,
        senderId,
        type: 'WATCH_INVITE',
        body: `${body.hostDisplayName} invited you to watch together`,
        text: `${body.hostDisplayName} invited you to watch together`,
        mediaUrls: [],
        mediaMeta: meta,
        sharedPostId: null, sharedPost: null, replyToMessageId: null, attachmentMediaId: null, attachmentType: null,
        linkPreviewUrl: null, linkPreviewTitle: null, linkPreviewDescription: null,
        createdAt: nowIso, editedAt: null, unsentAt: null, reactions: [],
      };
      conv.messages.push(msg);
      conv.lastMessageAt = nowIso;
      io.to(`conversation:${conv.id}`).to(`user:${inv.recipientId}`).to(`user:${senderId}`).emit('message:new', { ...msg, conversationStatus: 'ACTIVE' });

      const notifId = randomUUID();
      const notif: StoredNotif = {
        id: notifId,
        recipientId: inv.recipientId,
        type: 'WATCH_INVITE',
        createdAt: nowIso,
        readAt: null,
        isRead: false,
        count: 1,
        otherActorsCount: 0,
        previewText: body.roomTitle,
        actor: { id: senderId, username: sender?.username ?? body.hostUsername, name: sender?.name ?? body.hostDisplayName, avatarUrl: null },
        target: { kind: 'WATCH_PARTY', id: body.partyId, conversationId: conv.id },
        followState: 'NONE',
        followRequestId: null,
        metadata: meta,
      };
      const list = notifs.get(inv.recipientId) ?? [];
      list.unshift(notif);
      notifs.set(inv.recipientId, list);
      io.to(`user:${inv.recipientId}`).emit('notification:new', { notification: notif, unreadCount: list.filter((n) => !n.isRead).length });

      results.push({ inviteId: inv.inviteId, recipientId: inv.recipientId, delivered: true, dmConversationId: conv.id, dmMessageId: msg.id, notificationId: notifId });
    }
    return { results };
  });

  msgApp.post('/internal/watch/invites/status', async (req) => {
    const body = req.body as {
      updates: Array<{ inviteId: string; partyId: string; recipientId: string; hostId: string; dmConversationId?: string | null; dmMessageId?: string | null; status: string }>;
    };
    for (const u of body.updates) {
      for (const c of convs.values()) {
        for (const m of c.messages) {
          if (m.type === 'WATCH_INVITE' && (m.id === u.dmMessageId || m.mediaMeta?.inviteId === u.inviteId)) {
            m.mediaMeta = { ...(m.mediaMeta ?? {}), status: u.status };
          }
        }
      }
      for (const list of notifs.values()) {
        for (const n of list) {
          if (n.type === 'WATCH_INVITE' && n.metadata?.inviteId === u.inviteId) {
            n.metadata = { ...n.metadata, status: u.status };
          }
        }
      }
      const rooms = [`user:${u.recipientId}`, `user:${u.hostId}`, ...(u.dmConversationId ? [`conversation:${u.dmConversationId}`] : [])];
      broadcastWatchEvent(io as never, u.partyId, 'watch:invite-updated', { ...u }, rooms);
    }
    return { updated: body.updates.length };
  });

  msgApp.post('/internal/watch/broadcast', async (req) => {
    const b = req.body as { partyId?: string; event: WatchRealtimeEventType; payload: Record<string, unknown>; targetUserIds?: string[]; broadcastLobby?: boolean };
    const extras = (b.targetUserIds ?? []).map((uid) => `user:${uid}`);
    if (b.broadcastLobby) extras.push('watch:lobby');
    broadcastWatchEvent(io as never, b.partyId ?? '', b.event, b.payload, extras);
    return { ok: true };
  });

  await msgApp.listen({ host: '127.0.0.1', port: ports.messaging });

  // 3. Real api-gateway wired to real watch-service + real messaging Socket.io server.
  const watchClient = new BaseHttpServiceClient(`http://127.0.0.1:${ports.watch}`, 8_000);
  const messagingClient = new HttpMessagingServiceClient(`http://127.0.0.1:${ports.messaging}`, 8_000);

  const authClient = {
    register: async () => ({ status: 201, body: {} }),
    login: async () => ({ status: 200, body: {} }),
    refresh: async () => ({ status: 200, body: {} }),
    get: async (path: string, userId: string) => {
      const u = USERS_BY_ID.get(userId);
      if (!u) return { status: 401, body: { code: 'UNAUTHENTICATED' } };
      if (path.includes('socket-token')) {
        return { status: 200, body: { socketToken: await signTestJwt(u) } };
      }
      return {
        status: 200,
        body: { user: { id: u.id, username: u.username, name: u.name, email: `${u.username}@genx.test`, accountType: u.accountType, isTeen: false, avatarUrl: null } },
      };
    },
    forward: async ({ headers }: { method: 'GET' | 'POST' | 'DELETE'; path: string; requestId: string; headers?: Record<string, string | undefined> }) => {
      const cookie = headers?.cookie ?? '';
      const m = cookie.match(/genx_session=([^;]+)/);
      const auth = headers?.authorization ?? (m?.[1] ? `Bearer ${decodeURIComponent(m[1])}` : undefined);
      const uid = await verifier.subject(auth);
      const u = uid ? USERS_BY_ID.get(uid) : undefined;
      if (!u) return { status: 401, body: { code: 'UNAUTHENTICATED' } };
      return {
        status: 200,
        body: { user: { id: u.id, username: u.username, name: u.name, email: `${u.username}@genx.test`, accountType: u.accountType, isTeen: false, avatarUrl: null } },
      };
    },
  };

  const userClient = {
    request: async () => ({ status: 200, body: { ok: true } }),
    get: async (path: string, viewerId: string) => {
      if (path === '/v1/relationships/watch-context') {
        return { status: 200, body: getWatchCtx(viewerId) };
      }
      if (path.startsWith('/v1/relationships/can-interact/')) {
        const target = decodeURIComponent(path.split('/').pop() ?? '');
        return { status: 200, body: { allowed: !isBlocked(viewerId, target) } };
      }
      if (path.startsWith('/v1/profiles/')) {
        const target = decodeURIComponent(path.split('/').pop() ?? '');
        const u = USERS_BY_ID.get(target) ?? USERS_BY_ID.get(viewerId);
        return { status: 200, body: { userId: u?.id, username: u?.username ?? 'user', displayName: u?.name ?? 'User', name: u?.name ?? 'User', avatarUrl: null, verifiedBadge: false } };
      }
      return { status: 200, body: { items: [], count: 0, isPrivate: false } };
    },
  };

  const trustClient = {
    request: async () => ({ status: 201, body: { id: randomUUID(), watchInvitePolicy: 'EVERYONE' } }),
    get: async (path: string) => {
      const uid = path.split('/')[4] ?? '';
      const u = USERS_BY_ID.get(uid);
      return { status: 200, body: { watchInvitePolicy: u?.watchInvitePolicy ?? 'EVERYONE', ageYears: 22, isTeen: false, privateAccount: false, allowStrangerDms: true } };
    },
  };

  const gateway = buildGateway({
    authClient,
    userClient,
    trustClient,
    watchClient,
    messagingClient,
    accessVerifier: verifier,
    messagingServiceUrl: `http://127.0.0.1:${ports.messaging}`,
  });

  await gateway.listen({ host: '127.0.0.1', port: ports.gateway });

  return {
    ports,
    stop: async () => {
      await gateway.close();
      await io.close();
      await msgApp.close();
      await watchApp.close();
    },
  };
}
