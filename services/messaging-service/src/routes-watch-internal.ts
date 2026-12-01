import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { PrismaClient } from './generated/prisma/index.js';
import type { DmReadService } from './dm-read-queries.js';
import type { DmMutationService, SentDmEventPayload } from './dm-service.js';
import type { NotificationService } from './notification-v2.js';
import { deliverWatchInvites, updateWatchInviteCards, type WatchInviteStatusUpdateItem } from './watch-invite-service.js';
import type { WatchRealtimeEventType } from './watch-realtime.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const deliverSchema = z
  .object({
    partyId: z.string().uuid(),
    roomTitle: z.string().min(1).max(160),
    videoTitle: z.string().min(1).max(160),
    videoId: z.string().max(32).nullable().optional(),
    hostUsername: z.string().min(1).max(60),
    hostDisplayName: z.string().min(1).max(100),
    expiresAt: z.string().min(1).max(64),
    invites: z
      .array(
        z.object({
          inviteId: z.string().uuid(),
          recipientId: z.string().uuid(),
          recipientPolicy: z.enum(['EVERYONE', 'FOLLOWING', 'NOBODY']).optional(),
        }),
      )
      .min(1)
      .max(20),
  })
  .strict();

const statusUpdateSchema = z
  .object({
    updates: z
      .array(
        z.object({
          inviteId: z.string().uuid(),
          partyId: z.string().uuid(),
          recipientId: z.string().uuid(),
          hostId: z.string().uuid(),
          dmConversationId: z.string().uuid().nullable().optional(),
          dmMessageId: z.string().uuid().nullable().optional(),
          notificationId: z.string().uuid().nullable().optional(),
          status: z.enum(['PENDING', 'ACCEPTED', 'IGNORED', 'EXPIRED', 'ROOM_ENDED']),
        }),
      )
      .min(1)
      .max(50),
  })
  .strict();

const broadcastSchema = z
  .object({
    partyId: z.string().uuid().optional(),
    event: z.enum([
      'watch:state',
      'watch:chat',
      'watch:chat-cleared',
      'watch:reaction',
      'watch:effect',
      'watch:member-joined',
      'watch:member-left',
      'watch:member-media',
      'watch:hand-updated',
      'watch:queue-updated',
      'watch:settings-updated',
      'watch:privacy-updated',
      'watch:host-transferred',
      'watch:kicked',
      'watch:muted-by-host',
      'watch:room-ended',
      'watch:invite-updated',
      'watch:lobby-event',
    ]),
    payload: z.record(z.string(), z.unknown()),
    targetUserIds: z.array(z.string().uuid()).max(50).optional(),
    broadcastLobby: z.boolean().optional(),
  })
  .strict();

export type WatchInternalHooks = {
  onDmSent?: ((payload: SentDmEventPayload) => void) | undefined;
  onWatchBroadcast?: ((event: { partyId: string; event: WatchRealtimeEventType; payload: Record<string, unknown>; targetUserIds?: string[]; broadcastLobby?: boolean }) => void) | undefined;
  onWatchInviteUpdated?: ((item: WatchInviteStatusUpdateItem) => void) | undefined;
};

export const registerWatchInternalRoutes = (
  app: FastifyInstance,
  deps: {
    prisma?: PrismaClient | undefined;
    dmReader?: DmReadService | undefined;
    dmMutations?: DmMutationService | undefined;
    notifications?: NotificationService | undefined;
    hooks?: WatchInternalHooks | undefined;
  },
): void => {
  app.post('/internal/watch/invites/deliver', { schema: { body: deliverSchema } }, async (request, reply) => {
    const senderId = caller(request.headers['x-genx-user-id']);
    if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const body = deliverSchema.parse(request.body);
    const out = await deliverWatchInvites(
      {
        prisma: deps.prisma,
        dmReader: deps.dmReader,
        dmMutations: deps.dmMutations,
        notifications: deps.notifications,
        onDmSent: deps.hooks?.onDmSent,
      },
      senderId,
      body,
    );
    return reply.code(200).send(out);
  });

  app.post('/internal/watch/invites/status', { schema: { body: statusUpdateSchema } }, async (request, reply) => {
    const actorId = caller(request.headers['x-genx-user-id']);
    if (!actorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const body = statusUpdateSchema.parse(request.body);
    const out = await updateWatchInviteCards(
      {
        prisma: deps.prisma,
        dmReader: deps.dmReader,
        onInviteStatusUpdated: deps.hooks?.onWatchInviteUpdated,
      },
      body.updates,
    );
    return reply.code(200).send(out);
  });

  app.post('/internal/watch/broadcast', { schema: { body: broadcastSchema } }, async (request, reply) => {
    const actorId = caller(request.headers['x-genx-user-id']);
    if (!actorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const body = broadcastSchema.parse(request.body);
    deps.hooks?.onWatchBroadcast?.({
      partyId: body.partyId ?? '',
      event: body.event,
      payload: body.payload,
      ...(body.targetUserIds ? { targetUserIds: body.targetUserIds } : {}),
      ...(body.broadcastLobby ? { broadcastLobby: true } : {}),
    });
    return reply.code(200).send({ ok: true });
  });
};
