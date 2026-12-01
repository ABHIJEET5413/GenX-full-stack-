import { lookup as dnsLookup } from 'node:dns/promises';
import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { LinkPreviewFetcher } from './link-preview.js';
import { PrismaMessagingRepository } from './prisma-repository.js';
import { PrismaNotificationInbox } from './prisma-notification-inbox.js';
import { NotificationService } from './notification-v2.js';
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
  broadcastFollowAccepted,
  broadcastMessage,
  broadcastNotificationNew,
  broadcastNotificationUpdated,
  broadcastPostRealtimeEvent,
  broadcastPresence,
  hasActiveConversationView,
  type MessagingRealtimeServer,
} from './realtime.js';
import { attachRedisAdapter, redisUrlFor } from './realtime-redis.js';
import { broadcastWatchEvent, createHttpWatchAuthorizer } from './watch-realtime.js';
import {
  broadcastVoiceEvent,
  createHttpVoiceAuthorizer,
  createHttpVoiceDisconnectNotifier,
  VOICE_LOBBY_CHANNEL,
  voiceProfileChannel,
} from './voice-realtime.js';
import { UnavailableMessagingRepository, type MessageRecord } from './repository.js';

const prisma = process.env.MESSAGING_DATABASE_URL
  ? new PrismaClient({
      datasourceUrl: process.env.MESSAGING_DATABASE_URL,
      transactionOptions: { maxWait: 10_000, timeout: 15_000 },
    })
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
let ioRef: MessagingRealtimeServer | undefined;
const notifications = prisma
  ? new NotificationService(prisma, {
      onNew: (recipientId, payload) => {
        if (ioRef) broadcastNotificationNew(ioRef, recipientId, payload);
      },
      onUpdated: (recipientId, payload) => {
        if (ioRef) broadcastNotificationUpdated(ioRef, recipientId, payload);
      },
      onFollowAccepted: (requesterId, payload) => {
        if (ioRef) broadcastFollowAccepted(ioRef, requesterId, payload);
      },
    })
  : undefined;
const dmReader = prisma ? new DmReadService(prisma, presenceStore) : undefined;
const dmMutations = prisma && dmReader
  ? new DmMutationService(prisma, dmReader, undefined, notifications ? {
      onMessageSent: async (input) => {
        const isActiveConv = ioRef ? hasActiveConversationView(ioRef, input.recipientId, input.conversationId) : false;
        await notifications.recordMessageNotification({ ...input, isActiveConv });
      },
      onConversationRead: async (viewerId, conversationId) => {
        await notifications.markConversationMessagesRead(viewerId, conversationId);
      },
    } : undefined)
  : undefined;
const dmPresence = prisma && dmReader ? new DmPresenceHelper(prisma, dmReader) : undefined;
const callCoordinator = prisma && dmReader ? new DmCallCoordinator(new PrismaCallStateStore(prisma, dmReader, notifications)) : undefined;

let publishMessage: ((message: MessageRecord) => void) | undefined;
let publishPresence: ((record: PresenceRecord) => void) | undefined;

const app = buildApp({
  repository,
  ...(prisma ? { prisma } : {}),
  ...(prisma ? { inbox: new PrismaNotificationInbox(prisma) } : {}),
  ...(notifications ? { notifications } : {}),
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
  watchHooks: {
    onDmSent: (payload) => { if (ioRef) broadcastDmSent(ioRef, payload); },
    onWatchBroadcast: (ev) => {
      if (ioRef) {
        const extras = (ev.targetUserIds ?? []).map((uid) => `user:${uid}`);
        if (ev.broadcastLobby) extras.push('watch:lobby');
        broadcastWatchEvent(ioRef as never, ev.partyId, ev.event, ev.payload, extras);
      }
    },
    onWatchInviteUpdated: (item) => {
      if (ioRef) {
        const rooms = [`user:${item.recipientId}`, `user:${item.hostId}`];
        if (item.dmConversationId) rooms.push(`conversation:${item.dmConversationId}`);
        broadcastWatchEvent(ioRef as never, item.partyId, 'watch:invite-updated', { ...item }, rooms);
      }
    },
  },
  onVoiceBroadcast: (ev) => {
    if (!ioRef) return;
    const extras: string[] = [];
    for (const pid of ev.targetProfileIds ?? []) extras.push(voiceProfileChannel(pid));
    if (ev.broadcastLobby) extras.push(VOICE_LOBBY_CHANNEL);
    broadcastVoiceEvent(ioRef as never, ev.roomId ?? '', ev.event, ev.payload, extras);
  },
  linkPreviewFetcher,
  ...(presenceStore ? { presenceStore } : {}),
  onMessageSent: (message) => publishMessage?.(message),
  onPostEvent: (event) => {
    if (ioRef) broadcastPostRealtimeEvent(ioRef, event.type, event.postId, event.payload);
  },
  onPresenceUpdated: (record) => publishPresence?.(record),
});

const authServiceUrl = process.env.AUTH_SERVICE_URL;
const sessionValidator = authServiceUrl
  ? async (sessionId: string): Promise<{ valid: boolean; code?: string | undefined }> => {
      try {
        const res = await fetch(`${authServiceUrl}/internal/sessions/validate`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ sessionId }),
          signal: AbortSignal.timeout(2_500),
        });
        const body = (await res.json().catch(() => ({}))) as { valid?: boolean; code?: string };
        if (!res.ok || body.valid === false) return { valid: false, code: body.code ?? 'SESSION_EXPIRED' };
        return { valid: true };
      } catch {
        return { valid: true };
      }
    }
  : undefined;

const watchAuthorizer = createHttpWatchAuthorizer(process.env.WATCH_SERVICE_URL ?? 'http://127.0.0.1:3008');
const voiceServiceUrl =
  process.env.VOICE_SERVICE_URL ??
  (process.env.WATCH_SERVICE_URL && !/\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(process.env.WATCH_SERVICE_URL)
    ? process.env.WATCH_SERVICE_URL
    : 'http://127.0.0.1:3014');
const voiceAuthorizer = createHttpVoiceAuthorizer(voiceServiceUrl);
const voiceDisconnectNotifier = createHttpVoiceDisconnectNotifier(voiceServiceUrl);

const realtime =
  process.env.ENABLE_REALTIME === 'true' && process.env.AUTH_JWT_SECRET
    ? attachRealtimeGateway(
        app.server,
        repository,
        process.env.AUTH_JWT_SECRET,
        process.env.WEB_ORIGIN ?? process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
        { presenceStore, dmPresence, dmReader, prisma, callCoordinator, sessionValidator, watchAuthorizer, voiceAuthorizer, voiceDisconnectNotifier },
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

const cleanupIntervalMs = Number(process.env.NOTIFICATION_CLEANUP_INTERVAL_MS ?? 6 * 60 * 60 * 1000);
const cleanupTimer = notifications
  ? setInterval(() => {
      void notifications.runCleanup90Days().catch(() => undefined);
    }, cleanupIntervalMs)
  : undefined;
cleanupTimer?.unref();

const stop = async () => {
  if (cleanupTimer) clearInterval(cleanupTimer);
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
