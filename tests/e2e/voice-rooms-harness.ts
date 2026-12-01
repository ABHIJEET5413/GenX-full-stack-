import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler } from '@fastify/type-provider-zod';
import { Server } from 'socket.io';
import { SignJWT } from 'jose';
import { buildApp as buildVoiceApp } from '../../services/voice-service/src/app.js';
import { MemoryVoiceRepository } from '../../services/voice-service/src/memory-repository.js';
import { VoiceRateLimiter } from '../../services/voice-service/src/rate-limit.js';
import {
  bindVoiceSocketHandlers,
  broadcastVoiceEvent,
  createHttpVoiceAuthorizer,
  createHttpVoiceDisconnectNotifier,
  VOICE_LOBBY_CHANNEL,
  voiceProfileChannel,
} from '../../services/messaging-service/src/voice-realtime.js';
import { registerVoiceInternalRoutes } from '../../services/messaging-service/src/routes-voice-internal.js';
import { buildGateway } from '../../apps/api-gateway/src/app.js';
import { AccessVerifier } from '../../apps/api-gateway/src/access-verifier.js';
import { BaseHttpServiceClient } from '../../apps/api-gateway/src/http-utils.js';
import { HttpMessagingServiceClient } from '../../apps/api-gateway/src/messaging-client.js';

export const VOICE_TEST_JWT_SECRET = `${randomUUID()}-${randomUUID()}`;

export type VoiceTestAccount = {
  id: string;
  username: string;
  name: string;
  accountType: 'NORMAL' | 'ANONYMOUS';
  ageYears: number;
  isTeen: boolean;
};

export const VOICE_TEST_USERS = {
  alice: { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', username: 'alice_main', name: 'Alice RealName', accountType: 'NORMAL', ageYears: 24, isTeen: false } as VoiceTestAccount,
  bob: { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', username: 'bob_main', name: 'Bob RealName', accountType: 'NORMAL', ageYears: 25, isTeen: false } as VoiceTestAccount,
  charlie: { id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', username: 'charlie_main', name: 'Charlie RealName', accountType: 'NORMAL', ageYears: 26, isTeen: false } as VoiceTestAccount,
  diana: { id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', username: 'diana_main', name: 'Diana RealName', accountType: 'NORMAL', ageYears: 22, isTeen: false } as VoiceTestAccount,
  sky: { id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', username: 'sky_main', name: 'Sky RealName', accountType: 'NORMAL', ageYears: 23, isTeen: false } as VoiceTestAccount,
  teen: { id: 'ffffffff-ffff-4fff-8fff-ffffffffffff', username: 'teen_user', name: 'Teen Account', accountType: 'NORMAL', ageYears: 16, isTeen: true } as VoiceTestAccount,
  guest: { id: '99999999-9999-4999-8999-999999999999', username: 'guest_anon', name: 'Guest Anon', accountType: 'ANONYMOUS', ageYears: 22, isTeen: false } as VoiceTestAccount,
} as const;

export const VOICE_USERS_BY_ID = new Map<string, VoiceTestAccount>(Object.values(VOICE_TEST_USERS).map((u) => [u.id, u]));

export async function signVoiceTestJwt(user: VoiceTestAccount): Promise<string> {
  return new SignJWT({
    sid: randomUUID(),
    acct: user.accountType,
    isTeen: user.isTeen,
    ...(user.accountType === 'ANONYMOUS' ? { eat: new Date(Date.now() + 86_400_000).toISOString() } : {}),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setExpirationTime('2h')
    .sign(new TextEncoder().encode(VOICE_TEST_JWT_SECRET));
}

export async function startVoiceRoomsHarness(
  ports = { gateway: 4290, voice: 4291, messaging: 4292, disabledGateway: 4293, webPort: 3295 },
) {
  process.env.CORS_ORIGIN = `http://127.0.0.1:${ports.webPort},http://localhost:${ports.webPort}`;

  // 1. Real voice-service backed by MemoryVoiceRepository (ZERO prod DB contact)
  const voiceRepo = new MemoryVoiceRepository();
  const voiceApp = buildVoiceApp({
    repository: voiceRepo,
    rateLimiter: new VoiceRateLimiter(undefined),
    enabled: true,
  });
  await voiceApp.listen({ host: '127.0.0.1', port: ports.voice });

  // 2. Real Socket.io + Voice internal broadcast server
  const msgApp = Fastify({ logger: false });
  msgApp.setValidatorCompiler(validatorCompiler);
  msgApp.setSerializerCompiler(serializerCompiler);
  const io = new Server(msgApp.server, {
    cors: { origin: [`http://127.0.0.1:${ports.webPort}`, `http://localhost:${ports.webPort}`], credentials: true },
  });
  const verifier = new AccessVerifier(VOICE_TEST_JWT_SECRET);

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

  const voiceUrl = `http://127.0.0.1:${ports.voice}`;
  const voiceAuthorizer = createHttpVoiceAuthorizer(voiceUrl);
  const voiceDisconnectNotifier = createHttpVoiceDisconnectNotifier(voiceUrl);

  io.on('connection', (socket) => {
    const uid = (socket.data as { userId: string }).userId;
    void socket.join(`user:${uid}`);
    bindVoiceSocketHandlers(socket, voiceAuthorizer, voiceDisconnectNotifier);
  });

  msgApp.get('/health/live', async () => ({ status: 'ok' }));
  msgApp.get('/v1/notifications/unread-count', async () => ({ unreadCount: 0, pendingFollowRequestsCount: 0 }));
  msgApp.get('/v1/conversations', async () => ({ items: [], unreadRequestsCount: 0 }));
  registerVoiceInternalRoutes(msgApp, (ev) => {
    const extraRooms: string[] = [];
    if (ev.broadcastLobby) extraRooms.push(VOICE_LOBBY_CHANNEL);
    if (ev.targetProfileIds?.length) {
      for (const pid of ev.targetProfileIds) extraRooms.push(voiceProfileChannel(pid));
    }
    broadcastVoiceEvent(io as never, ev.roomId ?? '', ev.event, ev.payload, extraRooms);
  });

  await msgApp.listen({ host: '127.0.0.1', port: ports.messaging });

  // 3. Real api-gateway with Voice Rooms enabled + a second gateway with default flag OFF
  const voiceClient = new BaseHttpServiceClient(voiceUrl, 8_000);
  const messagingClient = new HttpMessagingServiceClient(`http://127.0.0.1:${ports.messaging}`, 8_000);

  const dobForAge = (ageYears: number) => {
    const d = new Date();
    d.setUTCFullYear(d.getUTCFullYear() - ageYears);
    d.setUTCMonth(0, 15);
    return d.toISOString();
  };

  const authClient = {
    register: async () => ({ status: 201, body: {} }),
    login: async () => ({ status: 200, body: {} }),
    refresh: async () => ({ status: 200, body: {} }),
    get: async (path: string, userId: string) => {
      const u = VOICE_USERS_BY_ID.get(userId);
      if (!u) return { status: 401, body: { code: 'UNAUTHENTICATED' } };
      if (path.includes('socket-token')) return { status: 200, body: { socketToken: await signVoiceTestJwt(u) } };
      return {
        status: 200,
        body: {
          user: {
            id: u.id,
            username: u.username,
            name: u.name,
            email: `${u.username}@genx.test`,
            accountType: u.accountType,
            isTeen: u.isTeen,
            dob: dobForAge(u.ageYears),
            avatarUrl: null,
          },
        },
      };
    },
    forward: async ({ headers }: { method: 'GET' | 'POST' | 'DELETE'; path: string; requestId: string; headers?: Record<string, string | undefined> }) => {
      const cookie = headers?.cookie ?? '';
      const m = cookie.match(/genx_session=([^;]+)/);
      const auth = headers?.authorization ?? (m?.[1] ? `Bearer ${decodeURIComponent(m[1])}` : undefined);
      const uid = await verifier.subject(auth);
      const u = uid ? VOICE_USERS_BY_ID.get(uid) : undefined;
      if (!u) return { status: 401, body: { code: 'UNAUTHENTICATED' } };
      return {
        status: 200,
        body: {
          user: {
            id: u.id,
            username: u.username,
            name: u.name,
            email: `${u.username}@genx.test`,
            accountType: u.accountType,
            isTeen: u.isTeen,
            dob: dobForAge(u.ageYears),
            avatarUrl: null,
          },
        },
      };
    },
  };

  const userClient = {
    request: async () => ({ status: 200, body: { ok: true } }),
    get: async (_path: string, viewerId: string) => {
      const u = VOICE_USERS_BY_ID.get(viewerId);
      return { status: 200, body: { userId: u?.id, username: u?.username ?? 'user', displayName: u?.name ?? 'User', name: u?.name ?? 'User', avatarUrl: null, items: [], count: 0 } };
    },
  };

  const trustClient = {
    request: async () => ({ status: 201, body: { id: randomUUID() } }),
    get: async (path: string) => {
      const uid = path.split('/')[4] ?? '';
      const u = VOICE_USERS_BY_ID.get(uid);
      return { status: 200, body: { ageYears: u?.ageYears ?? 22, isTeen: Boolean(u?.isTeen), privateAccount: false, allowStrangerDms: true } };
    },
  };

  const feedClient = {
    get: async () => ({ status: 200, body: { items: [] } }),
    request: async () => ({ status: 200, body: { items: [] } }),
  };

  const gateway = buildGateway({
    authClient,
    userClient,
    trustClient,
    feedClient: feedClient as never,
    voiceClient,
    voiceRoomsEnabled: true,
    messagingClient,
    accessVerifier: verifier,
    messagingServiceUrl: `http://127.0.0.1:${ports.messaging}`,
  });
  await gateway.listen({ host: '127.0.0.1', port: ports.gateway });

  const disabledGateway = buildGateway({
    authClient,
    userClient,
    trustClient,
    voiceClient,
    voiceRoomsEnabled: false,
    messagingClient,
    accessVerifier: verifier,
  });
  await disabledGateway.listen({ host: '127.0.0.1', port: ports.disabledGateway });

  return {
    ports,
    voiceRepo,
    stop: async () => {
      await disabledGateway.close();
      await gateway.close();
      await io.close();
      await msgApp.close();
      await voiceApp.close();
    },
  };
}
