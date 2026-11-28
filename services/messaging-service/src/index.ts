import { lookup as dnsLookup } from 'node:dns/promises';
import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { LinkPreviewFetcher } from './link-preview.js';
import { PrismaMessagingRepository } from './prisma-repository.js';
import { PrismaNotificationInbox } from './prisma-notification-inbox.js';
import { DmPresenceHelper } from './dm-presence.js';
import { DmReadService } from './dm-read-queries.js';
import { DmMutationService } from './dm-service.js';
import { PrismaCallStateStore } from './call-state-store.js';
import { DmCallCoordinator } from './call-realtime.js';
import { RedisPresenceStore, type PresenceRecord } from './presence.js';
import {
  attachRealtimeGateway,
  broadcastDmAccepted,
  broadcastDmReaction,
  broadcastDmRead,
  broadcastDmSent,
  broadcastDmUnsent,
  broadcastMessage,
  broadcastPresence,
  type MessagingRealtimeServer,
} from './realtime.js';
import { attachRedisAdapter, redisUrlFor } from './realtime-redis.js';
import { UnavailableMessagingRepository, type MessageRecord } from './repository.js';

const prisma = process.env.MESSAGING_DATABASE_URL
  ? new PrismaClient({ datasourceUrl: process.env.MESSAGING_DATABASE_URL })
  : undefined;
const repository = prisma ? new PrismaMessagingRepository(prisma) : new UnavailableMessagingRepository();

const linkPreviewFetcher = new LinkPreviewFetcher({
  enabled: process.env.ENABLE_LINK_PREVIEWS === 'true',
  lookup: async (hostname) => (await dnsLookup(hostname, { all: true })).map((entry) => entry.address),
});

const presenceRedisUrl = redisUrlFor(process.env.ENABLE_PRESENCE === 'true', process.env.REDIS_URL);
const presenceRedis = presenceRedisUrl ? RedisPresenceStore.createRedisClient(presenceRedisUrl) : undefined;
let presenceStore: RedisPresenceStore | undefined;
if (presenceRedis) {
  presenceRedis.on('error', () => undefined);
  try {
    await presenceRedis.connect();
    presenceStore = new RedisPresenceStore(presenceRedis);
  } catch {
    presenceRedis.disconnect();
  }
}
const dmReader = prisma ? new DmReadService(prisma, presenceStore) : undefined;
const dmMutations = prisma && dmReader ? new DmMutationService(prisma, dmReader) : undefined;
const dmPresence = prisma && dmReader ? new DmPresenceHelper(prisma, dmReader) : undefined;
const callCoordinator = prisma && dmReader ? new DmCallCoordinator(new PrismaCallStateStore(prisma, dmReader)) : undefined;

let publishMessage: ((message: MessageRecord) => void) | undefined;
let publishPresence: ((record: PresenceRecord) => void) | undefined;
let ioRef: MessagingRealtimeServer | undefined;

const app = buildApp({
  repository,
  ...(prisma ? { inbox: new PrismaNotificationInbox(prisma) } : {}),
  ...(dmReader ? { dmReader } : {}),
  ...(dmMutations ? { dmMutations } : {}),
  ...(callCoordinator ? { callCoordinator } : {}),
  dmHooks: {
    onDmSent: (payload) => { if (ioRef) broadcastDmSent(ioRef, payload); },
    onDmUnsent: (payload) => { if (ioRef) broadcastDmUnsent(ioRef, payload); },
    onDmReaction: (payload) => { if (ioRef) broadcastDmReaction(ioRef, payload); },
    onDmRead: (payload) => { if (ioRef) broadcastDmRead(ioRef, payload); },
    onDmAccepted: (payload) => { if (ioRef) broadcastDmAccepted(ioRef, payload); },
  },
  linkPreviewFetcher,
  ...(presenceStore ? { presenceStore } : {}),
  onMessageSent: (message) => publishMessage?.(message),
  onPresenceUpdated: (record) => publishPresence?.(record),
});

const realtime =
  process.env.ENABLE_REALTIME === 'true' && process.env.AUTH_JWT_SECRET
    ? attachRealtimeGateway(
        app.server,
        repository,
        process.env.AUTH_JWT_SECRET,
        process.env.WEB_ORIGIN ?? process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
        { presenceStore, dmPresence, callCoordinator },
      )
    : undefined;
ioRef = realtime;
if (realtime) {
  publishMessage = (message) => broadcastMessage(realtime, message);
  publishPresence = (record) => {
    void broadcastPresence(realtime, record, presenceStore).catch(() => undefined);
  };
}

const redisUrl = redisUrlFor(process.env.ENABLE_REALTIME_REDIS === 'true', process.env.REDIS_URL);
if (realtime && redisUrl) {
  try {
    await attachRedisAdapter(realtime, redisUrl);
  } catch {
    // Fallback to in-memory Socket.io adapter when Redis is unavailable.
  }
}

const stop = async () => {
  callCoordinator?.dispose();
  await realtime?.close();
  await app.close();
  await presenceRedis?.quit().catch(() => presenceRedis.disconnect());
  await prisma?.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: Number(process.env.PORT ?? 3004), host: '0.0.0.0' });
