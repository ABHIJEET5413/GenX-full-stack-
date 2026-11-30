import { randomUUID } from 'node:crypto';
import type { PrismaClient } from './generated/prisma/index.js';
import type { DmReadService } from './dm-read-queries.js';
import { sanitizeDmText } from './dm-preview.js';
import {
  BlockedInteractionError,
  DmRateLimitError,
  InvalidRecipientError,
  RequestCooldownError,
  SharedPostNotFoundError,
  type DmConversationStatus,
  type DmMediaAttachment,
  type DmMessageType,
  type DmMessageView,
} from './dm-types.js';
import { InMemoryRateLimiter } from '@genx/resilience';
import {
  ConversationAccessError,
  MessageOwnerError,
  MessageRequestPendingError,
  MessageUnavailableError,
  ReplyTargetError,
} from './repository.js';

export type SendDirectInput = {
  conversationId?: string | undefined;
  recipientId?: string | undefined;
  type: DmMessageType;
  text?: string | undefined;
  body?: string | undefined;
  mediaUrls?: DmMediaAttachment[] | undefined;
  mediaMeta?: Record<string, unknown> | undefined;
  sharedPostId?: string | undefined;
  replyToMessageId?: string | undefined;
  idempotencyKey?: string | undefined;
};

export type SentDmEventPayload = {
  message: DmMessageView;
  messageByRecipient?: Record<string, DmMessageView>;
  conversationStatus: DmConversationStatus;
  memberIds: string[];
  recipientIds: string[];
};

export type DmNotificationHook = {
  onMessageSent(input: {
    recipientId: string;
    senderId: string;
    conversationId: string;
    previewText: string;
  }): Promise<void>;
  onConversationRead(viewerId: string, conversationId: string): Promise<void>;
};

const COOLDOWN_DAYS = 30;
const NEW_CONV_MAX_PER_DAY = 20;
const MSG_MAX_PER_MIN = 60;

export class DmMutationService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly reader: DmReadService,
    private readonly rateLimiter: InMemoryRateLimiter = new InMemoryRateLimiter(),
    private readonly notifHook?: DmNotificationHook,
  ) {}

  private async ensureNormalNonBlockedPeer(senderId: string, peerId: string): Promise<void> {
    if (senderId === peerId) throw new InvalidRecipientError('Cannot message yourself');
    const tables = await this.reader.getTables();
    if (await this.reader.isBlockedPair(tables, senderId, peerId)) {
      throw new BlockedInteractionError();
    }
    if (tables.userTbl) {
      const rows = await this.prisma.$queryRawUnsafe<Array<{ accountType: string; status: string }>>(
        `SELECT "accountType"::text AS "accountType", status FROM ${tables.userTbl} WHERE id::text = $1`,
        peerId,
      );
      const target = rows[0];
      if (!target || target.accountType === 'ANONYMOUS' || target.status === 'DELETED') {
        throw new InvalidRecipientError('User is unavailable for messaging');
      }
    }
  }

  private async recipientFollowsSender(recipientId: string, senderId: string): Promise<boolean> {
    const tables = await this.reader.getTables();
    if (!tables.relTbl) return false;
    const rows = await this.prisma.$queryRawUnsafe<Array<{ ok: number }>>(
      `SELECT 1 AS ok FROM ${tables.relTbl}
       WHERE "sourceUserId"::text = $1 AND "targetUserId"::text = $2 AND status = 'FOLLOWING'
       LIMIT 1`,
      recipientId,
      senderId,
    );
    return rows.length > 0;
  }

  private async findExistingDirectConversation(userA: string, userB: string): Promise<{ id: string; status: DmConversationStatus } | null> {
    const tables = await this.reader.getTables();
    const rows = await this.prisma.$queryRawUnsafe<Array<{ id: string; status: DmConversationStatus }>>(
      `SELECT c.id::text AS id, c.status
       FROM ${tables.convTbl} c
       JOIN ${tables.memberTbl} a ON a."conversationId" = c.id AND a."userId"::text = $1
       JOIN ${tables.memberTbl} b ON b."conversationId" = c.id AND b."userId"::text = $2
       WHERE c.status IN ('ACTIVE', 'PENDING')
         AND (SELECT COUNT(*) FROM ${tables.memberTbl} allm WHERE allm."conversationId" = c.id) = 2
       ORDER BY c."lastMessageAt" DESC
       LIMIT 1`,
      userA,
      userB,
    );
    return rows[0] ?? null;
  }

  async resolveOrCreateDirect(senderId: string, recipientId: string): Promise<{ conversationId: string; status: DmConversationStatus; created: boolean }> {
    const tables = await this.reader.getTables();
    const [, existing, cooldown, accepted] = await Promise.all([
      this.ensureNormalNonBlockedPeer(senderId, recipientId),
      this.findExistingDirectConversation(senderId, recipientId),
      tables.reqTbl
        ? this.prisma.$queryRawUnsafe<Array<{ ok: number }>>(
            `SELECT 1 AS ok FROM ${tables.reqTbl}
             WHERE "requesterId"::text = $1 AND "recipientId"::text = $2
               AND status = 'DECLINED' AND "declineCooldownUntil" IS NOT NULL AND "declineCooldownUntil" > NOW()
             LIMIT 1`,
            senderId,
            recipientId,
          )
        : Promise.resolve([]),
      this.recipientFollowsSender(recipientId, senderId),
    ]);
    if (existing) {
      return { conversationId: existing.id, status: existing.status, created: false };
    }
    if (cooldown.length > 0) throw new RequestCooldownError();

    const rate = this.rateLimiter.consume(`dm:new:${senderId}`, NEW_CONV_MAX_PER_DAY, 86_400_000);
    if (!rate.allowed) throw new DmRateLimitError(rate.retryAfterSeconds);

    const convId = randomUUID();
    const status: DmConversationStatus = accepted ? 'ACTIVE' : 'PENDING';
    const senderRole = accepted ? 'MEMBER' : 'SENDER';
    const recipientRole = accepted ? 'MEMBER' : 'RECIPIENT';
    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(
        `INSERT INTO ${tables.convTbl} (id, "createdAt", "lastMessageAt", status) VALUES ($1::uuid, $2, $2, $3)`,
        convId,
        now,
        status,
      );
      await tx.$executeRawUnsafe(
        `INSERT INTO ${tables.memberTbl} ("conversationId", "userId", "joinedAt", "lastMessageAt", "lastReadAt", role)
         VALUES ($1::uuid, $2::uuid, $4, $4, $4, $3), ($1::uuid, $5::uuid, $4, $4, NULL, $6)`,
        convId,
        senderId,
        senderRole,
        now,
        recipientId,
        recipientRole,
      );
      if (!accepted && tables.reqTbl) {
        await tx.$executeRawUnsafe(
          `INSERT INTO ${tables.reqTbl} (id, "conversationId", "requesterId", "recipientId", status, "createdAt")
           VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid, 'PENDING', $5)`,
          randomUUID(),
          convId,
          senderId,
          recipientId,
          now,
        );
      }
    });
    return { conversationId: convId, status, created: true };
  }

  async sendMessage(senderId: string, input: SendDirectInput): Promise<SentDmEventPayload> {
    const rate = this.rateLimiter.consume(`dm:msg:${senderId}`, MSG_MAX_PER_MIN, 60_000);
    if (!rate.allowed) throw new DmRateLimitError(rate.retryAfterSeconds);

    const tables = await this.reader.getTables();
    let conversationId = input.conversationId;
    if (!conversationId) {
      if (!input.recipientId) throw new ConversationAccessError();
      const created = await this.resolveOrCreateDirect(senderId, input.recipientId);
      conversationId = created.conversationId;
    }

    const detail = await this.reader.getConversationDetail(senderId, conversationId);
    if (detail.status === 'PENDING') {
      if (detail.myRole !== 'SENDER') throw new MessageRequestPendingError();
      const hasMedia = (input.mediaUrls?.length ?? 0) > 0;
      const isAllowedType = input.type === 'TEXT' || input.type === 'WATCH_INVITE' || (input.type === 'POST_SHARE' && Boolean(input.sharedPostId));
      if (!isAllowedType || hasMedia) {
        throw new MessageRequestPendingError();
      }
      if (detail.sentByMeCount >= 1) {
        throw new MessageRequestPendingError();
      }
    }

    if (input.sharedPostId && tables.postTbl) {
      const profJoin = tables.profileTbl ? `LEFT JOIN ${tables.profileTbl} prof ON prof."userId" = p."authorId"` : '';
      const followsExpr = tables.relTbl
        ? `EXISTS (SELECT 1 FROM ${tables.relTbl} rel WHERE rel."sourceUserId"::text = $2 AND rel."targetUserId" = p."authorId" AND rel.status = 'FOLLOWING')`
        : 'false';
      const postRows = await this.prisma.$queryRawUnsafe<Array<{ authorId: string; isPrivate: boolean; follows: boolean }>>(
        `SELECT p."authorId"::text AS "authorId",
                ${tables.profileTbl ? 'COALESCE(prof."isPrivate", false)' : 'false'} AS "isPrivate",
                ${followsExpr} AS follows
         FROM ${tables.postTbl} p
         ${profJoin}
         WHERE p.id::text = $1 AND p.status = 'PUBLISHED'
         LIMIT 1`,
        input.sharedPostId,
        senderId,
      );
      const found = postRows[0];
      if (!found || (found.isPrivate && found.authorId !== senderId && !found.follows)) {
        throw new SharedPostNotFoundError();
      }
    }

    if (input.replyToMessageId) {
      const parentRows = await this.prisma.$queryRawUnsafe<Array<{ conversationId: string; unsentAt: Date | null }>>(
        `SELECT "conversationId"::text AS "conversationId", "unsentAt" FROM ${tables.msgTbl} WHERE id::text = $1`,
        input.replyToMessageId,
      );
      const parent = parentRows[0];
      if (!parent || parent.conversationId !== conversationId || parent.unsentAt) throw new ReplyTargetError();
    }

    const cleanBody = sanitizeDmText(input.text ?? input.body);
    const idempotencyKey = input.idempotencyKey ?? randomUUID();
    const msgId = randomUUID();
    const now = new Date();
    const mediaPayload = input.mediaUrls?.length ? JSON.stringify(input.mediaUrls) : null;
    const metaPayload = input.mediaMeta ? JSON.stringify(input.mediaMeta) : null;

    const existingOp = await this.prisma.messageOperation.findUnique({
      where: { senderId_idempotencyKey: { senderId, idempotencyKey } },
      select: { messageId: true },
    });
    if (existingOp) {
      const page = await this.reader.listMessages(senderId, conversationId, undefined, 25);
      const found = page.items.find((m) => m.id === existingOp.messageId);
      if (found) {
        return {
          message: found,
          conversationStatus: detail.status,
          memberIds: [senderId, detail.peer.id],
          recipientIds: [detail.peer.id],
        };
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(
        `INSERT INTO ${tables.msgTbl} (
           id, "conversationId", "senderId", type, body, "mediaUrls", "mediaMeta",
           "sharedPostId", "replyToMessageId", "createdAt"
         ) VALUES (
           $1::uuid, $2::uuid, $3::uuid, $4, $5, $6::jsonb, $7::jsonb,
           $8::uuid, $9::uuid, $10
         )`,
        msgId,
        conversationId,
        senderId,
        input.type,
        cleanBody,
        mediaPayload,
        metaPayload,
        input.sharedPostId ?? null,
        input.replyToMessageId ?? null,
        now,
      );
      await tx.$executeRawUnsafe(
        `UPDATE ${tables.convTbl} SET "lastMessageAt" = $2 WHERE id::text = $1`,
        conversationId,
        now,
      );
      await tx.$executeRawUnsafe(
        `UPDATE ${tables.memberTbl} SET "lastMessageAt" = $2 WHERE "conversationId"::text = $1`,
        conversationId,
        now,
      );
      await tx.$executeRawUnsafe(
        `UPDATE ${tables.memberTbl} SET "lastReadAt" = $3 WHERE "conversationId"::text = $1 AND "userId"::text = $2`,
        conversationId,
        senderId,
        now,
      );
      await tx.messageOperation.create({ data: { senderId, idempotencyKey, messageId: msgId } });
      if (detail.status === 'ACTIVE' && input.type !== 'WATCH_INVITE' && tables.notifTbl && !this.notifHook) {
        await tx.$executeRawUnsafe(
          `INSERT INTO ${tables.notifTbl} (id, "recipientId", "groupKey", type, "conversationId", "actorId", count, "latestEventAt")
           VALUES ($1::uuid, $2::uuid, $3, 'MESSAGE_RECEIVED', $4::uuid, $5::uuid, 1, $6)
           ON CONFLICT ("recipientId", "groupKey")
           DO UPDATE SET count = ${tables.notifTbl}.count + 1, "actorId" = EXCLUDED."actorId", "latestEventAt" = EXCLUDED."latestEventAt", "readAt" = NULL`,
          randomUUID(),
          detail.peer.id,
          `dm:${conversationId}`,
          conversationId,
          senderId,
          now,
        );
      }
      if (tables.outboxTbl) {
        await tx.outboxEvent.create({
          data: {
            topic: detail.status === 'PENDING' ? 'messaging.message-request.created.v1' : 'messaging.message.sent.v1',
            aggregateId: msgId,
            payload: { messageId: msgId, conversationId, senderId, status: detail.status, idempotencyKey },
          },
        });
      }
    });

    let created: DmMessageView;
    let messageByRecipient: Record<string, DmMessageView> | undefined;
    if (input.sharedPostId) {
      const latest = await this.reader.listMessages(senderId, conversationId, undefined, 5);
      created = latest.items.find((m) => m.id === msgId) ?? latest.items[0]!;
      const peerLatest = await this.reader.listMessages(detail.peer.id, conversationId, undefined, 5).catch(() => null);
      const peerMsg = peerLatest?.items.find((m) => m.id === msgId);
      if (peerMsg) {
        messageByRecipient = { [senderId]: created, [detail.peer.id]: peerMsg };
      }
    } else {
      created = {
        id: msgId,
        conversationId,
        senderId,
        type: input.type,
        body: cleanBody,
        text: cleanBody,
        mediaUrls: input.mediaUrls ?? [],
        mediaMeta: input.mediaMeta ?? null,
        sharedPostId: null,
        sharedPost: null,
        replyToMessageId: input.replyToMessageId ?? null,
        attachmentMediaId: null,
        attachmentType: null,
        linkPreviewUrl: null,
        linkPreviewTitle: null,
        linkPreviewDescription: null,
        createdAt: now.toISOString(),
        editedAt: null,
        unsentAt: null,
        reactions: [],
      };
    }
    if (detail.status === 'ACTIVE' && input.type !== 'WATCH_INVITE' && this.notifHook) {
      const previewText =
        input.type === 'IMAGE'
          ? 'Sent a photo'
          : input.type === 'VIDEO'
            ? 'Sent a video'
            : input.type === 'GIF'
              ? 'Sent a GIF'
              : input.type === 'AUDIO'
                ? 'Sent a voice message'
                : input.type === 'POST_SHARE'
                  ? 'Sent a post'
                  : (cleanBody ?? 'Sent an attachment');
      await this.notifHook
        .onMessageSent({ recipientId: detail.peer.id, senderId, conversationId, previewText })
        .catch(() => undefined);
    }

    return {
      message: created,
      ...(messageByRecipient ? { messageByRecipient } : {}),
      conversationStatus: detail.status,
      memberIds: [senderId, detail.peer.id],
      recipientIds: [detail.peer.id],
    };
  }

  async markRead(viewerId: string, conversationId: string): Promise<{ emitSeen: boolean; memberIds: string[]; readAt: string }> {
    const detail = await this.reader.getConversationDetail(viewerId, conversationId);
    const tables = await this.reader.getTables();
    const now = new Date();
    if (detail.status === 'ACTIVE') {
      await this.prisma.$executeRawUnsafe(
        `UPDATE ${tables.memberTbl} SET "lastReadAt" = $3 WHERE "conversationId"::text = $1 AND "userId"::text = $2`,
        conversationId,
        viewerId,
        now,
      );
      if (this.notifHook) {
        await this.notifHook.onConversationRead(viewerId, conversationId).catch(() => undefined);
      }
      return { emitSeen: true, memberIds: [viewerId, detail.peer.id], readAt: now.toISOString() };
    }
    return { emitSeen: false, memberIds: [viewerId, detail.peer.id], readAt: now.toISOString() };
  }

  async markUnread(viewerId: string, conversationId: string): Promise<void> {
    await this.reader.getConversationDetail(viewerId, conversationId);
    const tables = await this.reader.getTables();
    const latest = await this.prisma.$queryRawUnsafe<Array<{ createdAt: Date }>>(
      `SELECT "createdAt" FROM ${tables.msgTbl}
       WHERE "conversationId"::text = $1 AND "senderId"::text <> $2 AND "unsentAt" IS NULL
       ORDER BY "createdAt" DESC, id DESC LIMIT 1`,
      conversationId,
      viewerId,
    );
    const targetReadAt = latest[0] ? new Date(new Date(latest[0].createdAt).valueOf() - 1000) : null;
    await this.prisma.$executeRawUnsafe(
      `UPDATE ${tables.memberTbl} SET "lastReadAt" = $3 WHERE "conversationId"::text = $1 AND "userId"::text = $2`,
      conversationId,
      viewerId,
      targetReadAt,
    );
  }

  async acceptRequest(recipientId: string, conversationId: string): Promise<{ memberIds: string[]; peerId: string; systemMessage: DmMessageView }> {
    const detail = await this.reader.getConversationDetail(recipientId, conversationId);
    if (detail.status !== 'PENDING' || detail.myRole !== 'RECIPIENT') {
      throw new ConversationAccessError();
    }
    const tables = await this.reader.getTables();
    const now = new Date();
    const sysId = randomUUID();
    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(
        `UPDATE ${tables.convTbl} SET status = 'ACTIVE', "lastMessageAt" = $2 WHERE id::text = $1`,
        conversationId,
        now,
      );
      await tx.$executeRawUnsafe(
        `UPDATE ${tables.memberTbl}
         SET role = 'MEMBER',
             "lastMessageAt" = $2,
             "lastReadAt" = CASE WHEN "userId"::text = $3 THEN $2 ELSE "lastReadAt" END
         WHERE "conversationId"::text = $1`,
        conversationId,
        now,
        recipientId,
      );
      if (tables.reqTbl) {
        await tx.$executeRawUnsafe(
          `UPDATE ${tables.reqTbl} SET status = 'ACCEPTED', "respondedAt" = $2 WHERE "conversationId"::text = $1`,
          conversationId,
          now,
        );
      }
      await tx.$executeRawUnsafe(
        `INSERT INTO ${tables.msgTbl} (id, "conversationId", "senderId", type, body, "createdAt")
         VALUES ($1::uuid, $2::uuid, $3::uuid, 'SYSTEM', 'REQUEST_ACCEPTED', $4)`,
        sysId,
        conversationId,
        recipientId,
        now,
      );
    });
    const page = await this.reader.listMessages(recipientId, conversationId, undefined, 5);
    const sysMsg = page.items.find((m) => m.id === sysId) ?? page.items[0]!;
    return { memberIds: [recipientId, detail.peer.id], peerId: detail.peer.id, systemMessage: sysMsg };
  }

  async deleteConversation(userId: string, conversationId: string): Promise<{ declined: boolean }> {
    const detail = await this.reader.getConversationDetail(userId, conversationId);
    const tables = await this.reader.getTables();
    const now = new Date();
    const cooldown = new Date(now.valueOf() + COOLDOWN_DAYS * 86_400_000);
    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(
        `UPDATE ${tables.memberTbl} SET "deletedAt" = $3 WHERE "conversationId"::text = $1 AND "userId"::text = $2`,
        conversationId,
        userId,
        now,
      );
      if (detail.status === 'PENDING' && detail.myRole === 'RECIPIENT' && tables.reqTbl) {
        await tx.$executeRawUnsafe(
          `UPDATE ${tables.convTbl} SET status = 'DECLINED' WHERE id::text = $1`,
          conversationId,
        );
        await tx.$executeRawUnsafe(
          `UPDATE ${tables.reqTbl}
           SET status = 'DECLINED', "respondedAt" = $2, "declineCooldownUntil" = $3
           WHERE "conversationId"::text = $1`,
          conversationId,
          now,
          cooldown,
        );
      }
    });
    return { declined: detail.status === 'PENDING' && detail.myRole === 'RECIPIENT' };
  }

  async unsendById(userId: string, messageId: string): Promise<{ conversationId: string; memberIds: string[]; unsentAt: string }> {
    const tables = await this.reader.getTables();
    const rows = await this.prisma.$queryRawUnsafe<Array<{ conversationId: string; senderId: string; unsentAt: Date | null }>>(
      `SELECT "conversationId"::text AS "conversationId", "senderId"::text AS "senderId", "unsentAt"
       FROM ${tables.msgTbl} WHERE id::text = $1`,
      messageId,
    );
    const msg = rows[0];
    if (!msg) throw new MessageUnavailableError();
    if (msg.senderId !== userId) throw new MessageOwnerError();
    const detail = await this.reader.getConversationDetail(userId, msg.conversationId);
    const now = msg.unsentAt ? new Date(msg.unsentAt) : new Date();
    if (!msg.unsentAt) {
      await this.prisma.$executeRawUnsafe(
        `UPDATE ${tables.msgTbl}
         SET body = NULL, "mediaUrls" = NULL, "mediaMeta" = NULL, "sharedPostId" = NULL,
             "attachmentMediaId" = NULL, "attachmentType" = NULL, "linkPreviewUrl" = NULL, "unsentAt" = $2
         WHERE id::text = $1`,
        messageId,
        now,
      );
    }
    return { conversationId: msg.conversationId, memberIds: [userId, detail.peer.id], unsentAt: now.toISOString() };
  }

  async toggleReactionById(
    userId: string,
    messageId: string,
    emoji: string,
  ): Promise<{
    conversationId: string;
    memberIds: string[];
    reactions: Array<{ userId: string; emoji: string; createdAt: string }>;
  }> {
    const tables = await this.reader.getTables();
    const rows = await this.prisma.$queryRawUnsafe<Array<{ conversationId: string; unsentAt: Date | null }>>(
      `SELECT "conversationId"::text AS "conversationId", "unsentAt" FROM ${tables.msgTbl} WHERE id::text = $1`,
      messageId,
    );
    const msg = rows[0];
    if (!msg || msg.unsentAt) throw new MessageUnavailableError();
    const detail = await this.reader.getConversationDetail(userId, msg.conversationId);
    if (!tables.reactionTbl) return { conversationId: msg.conversationId, memberIds: [userId, detail.peer.id], reactions: [] };

    const exists = await this.prisma.$queryRawUnsafe<Array<{ ok: number }>>(
      `SELECT 1 AS ok FROM ${tables.reactionTbl} WHERE "messageId"::text = $1 AND "userId"::text = $2 AND emoji = $3`,
      messageId,
      userId,
      emoji,
    );
    if (exists.length > 0) {
      await this.prisma.$executeRawUnsafe(
        `DELETE FROM ${tables.reactionTbl} WHERE "messageId"::text = $1 AND "userId"::text = $2 AND emoji = $3`,
        messageId,
        userId,
        emoji,
      );
    } else {
      await this.prisma.$executeRawUnsafe(
        `INSERT INTO ${tables.reactionTbl} ("messageId", "userId", emoji) VALUES ($1::uuid, $2::uuid, $3)`,
        messageId,
        userId,
        emoji,
      );
    }
    const updated = await this.prisma.$queryRawUnsafe<Array<{ userId: string; emoji: string; createdAt: Date }>>(
      `SELECT "userId"::text AS "userId", emoji, "createdAt" FROM ${tables.reactionTbl}
       WHERE "messageId"::text = $1 ORDER BY "createdAt" ASC`,
      messageId,
    );
    return {
      conversationId: msg.conversationId,
      memberIds: [userId, detail.peer.id],
      reactions: updated.map((r) => ({ userId: r.userId, emoji: r.emoji, createdAt: new Date(r.createdAt).toISOString() })),
    };
  }
}
