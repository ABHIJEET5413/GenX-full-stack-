import { lookup as dnsLookup } from 'node:dns/promises';
import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { LinkPreviewFetcher } from './link-preview.js';
import { PrismaMessagingRepository } from './prisma-repository.js';
import { PrismaNotificationInbox } from './prisma-notification-inbox.js';
import { RedisPresenceStore, type PresenceRecord } from './presence.js';
import { attachRealtimeGateway, broadcastMessage, broadcastPresence } from './realtime.js';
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
if (presenceRedis) await presenceRedis.connect();
const presenceStore = presenceRedis ? new RedisPresenceStore(presenceRedis) : undefined;

let publishMessage: ((message: MessageRecord) => void) | undefined;
let publishPresence: ((record: PresenceRecord) => void) | undefined;

const app = buildApp({
  repository,
  ...(prisma ? { inbox: new PrismaNotificationInbox(prisma) } : {}),
  linkPreviewFetcher,
  ...(presenceStore ? { presenceStore } : {}),
  onMessageSent: (message) => publishMessage?.(message),
  onPresenceUpdated: (record) => publishPresence?.(record),
});

const realtime =
  process.env.ENABLE_REALTIME === 'true' && process.env.AUTH_JWT_SECRET
    ? attachRealtimeGateway(app.server, repository, process.env.AUTH_JWT_SECRET, process.env.WEB_ORIGIN, { presenceStore })
    : undefined;
if (realtime) {
  publishMessage = (message) => broadcastMessage(realtime, message);
  publishPresence = (record) => {
    void broadcastPresence(realtime, record, presenceStore).catch(() => undefined);
  };
}

const redisUrl = redisUrlFor(process.env.ENABLE_REALTIME_REDIS === 'true', process.env.REDIS_URL);
if (realtime && redisUrl) await attachRedisAdapter(realtime, redisUrl);

const stop = async () => {
  await realtime?.close();
  await app.close();
  await presenceRedis?.quit().catch(() => presenceRedis.disconnect());
  await prisma?.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: Number(process.env.PORT ?? 3004), host: '0.0.0.0' });
