import { randomUUID } from 'node:crypto';
import type { WatchInviteDmMeta, WatchInviteStatus } from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import type { DmReadService } from './dm-read-queries.js';
import type { DmMutationService, SentDmEventPayload } from './dm-service.js';
import type { NotificationService } from './notification-v2.js';
import {
  BlockedInteractionError,
  DmRateLimitError,
  InvalidRecipientError,
  RequestCooldownError,
} from './dm-types.js';
import { MessageRequestPendingError } from './repository.js';

export type WatchInviteDeliveryItemInput = {
  inviteId: string;
  recipientId: string;
  recipientPolicy?: 'EVERYONE' | 'FOLLOWING' | 'NOBODY' | undefined;
};

export type DeliverWatchInvitesInput = {
  partyId: string;
  roomTitle: string;
  videoTitle: string;
  videoId?: string | null | undefined;
  hostUsername: string;
  hostDisplayName: string;
  expiresAt: string;
  invites: WatchInviteDeliveryItemInput[];
};

export type WatchInviteDeliveryOutcome = {
  inviteId: string;
  recipientId: string;
  delivered: boolean;
  reason?: string | undefined;
  dmConversationId?: string | undefined;
  dmMessageId?: string | undefined;
  notificationId?: string | undefined;
};

export type WatchInviteStatusUpdateItem = {
  inviteId: string;
  partyId: string;
  recipientId: string;
  hostId: string;
  dmConversationId?: string | null | undefined;
  dmMessageId?: string | null | undefined;
  notificationId?: string | null | undefined;
  status: WatchInviteStatus;
};

export async function deliverWatchInvites(
  deps: {
    prisma?: PrismaClient | undefined;
    dmReader?: DmReadService | undefined;
    dmMutations?: DmMutationService | undefined;
    notifications?: NotificationService | undefined;
    onDmSent?: ((payload: SentDmEventPayload) => void) | undefined;
  },
  senderId: string,
  input: DeliverWatchInvitesInput,
): Promise<{ results: WatchInviteDeliveryOutcome[] }> {
  const { prisma, dmReader, dmMutations, notifications, onDmSent } = deps;
  const results: WatchInviteDeliveryOutcome[] = [];
  if (!prisma || !dmReader || !dmMutations) {
    return {
      results: input.invites.map((inv) => ({
        inviteId: inv.inviteId,
        recipientId: inv.recipientId,
        delivered: false,
        reason: 'MESSAGING_UNAVAILABLE',
      })),
    };
  }

  const tables = await dmReader.getTables();
  for (const item of input.invites) {
    if (item.recipientId === senderId) {
      results.push({ inviteId: item.inviteId, recipientId: item.recipientId, delivered: false, reason: 'SELF_INVITE' });
      continue;
    }
    const blocked = await dmReader.isBlockedPair(tables, senderId, item.recipientId).catch(() => false);
    if (blocked) {
      results.push({ inviteId: item.inviteId, recipientId: item.recipientId, delivered: false, reason: 'BLOCKED' });
      continue;
    }
    if (item.recipientPolicy === 'NOBODY') {
      results.push({ inviteId: item.inviteId, recipientId: item.recipientId, delivered: false, reason: 'INVITE_POLICY_NOBODY' });
      continue;
    }
    if (item.recipientPolicy === 'FOLLOWING' && tables.relTbl) {
      const follows = await prisma
        .$queryRawUnsafe<Array<{ ok: number }>>(
          `SELECT 1 AS ok FROM ${tables.relTbl} WHERE "sourceUserId" = $1::uuid AND "targetUserId" = $2::uuid AND status = 'FOLLOWING' LIMIT 1`,
          item.recipientId,
          senderId,
        )
        .catch(() => []);
      if (follows.length === 0) {
        results.push({ inviteId: item.inviteId, recipientId: item.recipientId, delivered: false, reason: 'INVITE_POLICY_FOLLOWING' });
        continue;
      }
    }

    const meta: WatchInviteDmMeta = {
      inviteId: item.inviteId,
      partyId: input.partyId,
      roomTitle: input.roomTitle,
      videoTitle: input.videoTitle,
      videoId: input.videoId ?? null,
      hostId: senderId,
      hostName: input.hostDisplayName,
      hostUsername: input.hostUsername,
      status: 'PENDING',
      expiresAt: input.expiresAt,
    };

    try {
      const sent = await dmMutations.sendMessage(senderId, {
        recipientId: item.recipientId,
        type: 'WATCH_INVITE',
        text: `${input.hostDisplayName} invited you to watch together`,
        mediaMeta: meta,
        idempotencyKey: item.inviteId,
      });
      onDmSent?.(sent);

      let notificationId: string | undefined;
      if (notifications) {
        const nid = randomUUID();
        const now = new Date();
        await prisma.notification
          .create({
            data: {
              id: nid,
              recipientId: item.recipientId,
              groupKey: `watch_invite:${item.inviteId}`,
              type: 'WATCH_INVITE',
              targetType: 'WATCH_PARTY',
              previewText: input.roomTitle.slice(0, 120),
              actorId: senderId,
              count: 1,
              metadata: meta as unknown as Record<string, never>,
              latestEventAt: now,
            },
          })
          .then(async () => {
            notificationId = nid;
            await notifications.notifyCreatedId(item.recipientId, nid);
          })
          .catch(() => undefined);
      }

      results.push({
        inviteId: item.inviteId,
        recipientId: item.recipientId,
        delivered: true,
        dmConversationId: sent.message.conversationId,
        dmMessageId: sent.message.id,
        notificationId,
      });
    } catch (error: unknown) {
      const reason =
        error instanceof BlockedInteractionError
          ? 'BLOCKED'
          : error instanceof RequestCooldownError
            ? 'REQUEST_COOLDOWN'
            : error instanceof MessageRequestPendingError
              ? 'MESSAGE_REQUEST_PENDING'
              : error instanceof InvalidRecipientError
                ? 'INVALID_RECIPIENT'
                : error instanceof DmRateLimitError
                  ? 'RATE_LIMITED'
                  : 'DELIVERY_FAILED';
      results.push({ inviteId: item.inviteId, recipientId: item.recipientId, delivered: false, reason });
    }
  }
  return { results };
}

export async function updateWatchInviteCards(
  deps: {
    prisma?: PrismaClient | undefined;
    dmReader?: DmReadService | undefined;
    onInviteStatusUpdated?: ((item: WatchInviteStatusUpdateItem) => void) | undefined;
  },
  updates: WatchInviteStatusUpdateItem[],
): Promise<{ updated: number }> {
  const { prisma, dmReader, onInviteStatusUpdated } = deps;
  let updated = 0;
  const tables = prisma && dmReader ? await dmReader.getTables().catch(() => null) : null;

  for (const item of updates) {
    if (prisma && tables?.msgTbl) {
      if (item.dmMessageId) {
        await prisma
          .$executeRawUnsafe(
            `UPDATE ${tables.msgTbl}
             SET "mediaMeta" = jsonb_set(COALESCE("mediaMeta", '{}'::jsonb), '{status}', to_jsonb($2::text), true)
             WHERE id::text = $1`,
            item.dmMessageId,
            item.status,
          )
          .catch(() => undefined);
      } else {
        await prisma
          .$executeRawUnsafe(
            `UPDATE ${tables.msgTbl}
             SET "mediaMeta" = jsonb_set(COALESCE("mediaMeta", '{}'::jsonb), '{status}', to_jsonb($2::text), true)
             WHERE type = 'WATCH_INVITE' AND "mediaMeta"->>'inviteId' = $1`,
            item.inviteId,
            item.status,
          )
          .catch(() => undefined);
      }
    }
    if (prisma && tables?.notifTbl) {
      await prisma
        .$executeRawUnsafe(
          `UPDATE ${tables.notifTbl}
           SET metadata = jsonb_set(COALESCE(metadata, '{}'::jsonb), '{status}', to_jsonb($2::text), true)
           WHERE type = 'WATCH_INVITE' AND (id::text = $1 OR metadata->>'inviteId' = $3)`,
          item.notificationId ?? '00000000-0000-0000-0000-000000000000',
          item.status,
          item.inviteId,
        )
        .catch(() => undefined);
    }
    onInviteStatusUpdated?.(item);
    updated += 1;
  }
  return { updated };
}
