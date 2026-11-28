import { randomUUID } from 'node:crypto';
import type { DmCallEventMetadata } from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import type { DmReadService } from './dm-read-queries.js';
import type { DmMessageView } from './dm-types.js';
import type { CallNotifStatus, CallParticipantInfo, CallRecord } from './call-state-types.js';

export class CallTimelineStore {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly reader: DmReadService,
  ) {}

  async upsertCallNotification(input: {
    call: CallRecord;
    caller: CallParticipantInfo;
    status: CallNotifStatus;
    now: Date;
    markRead: boolean;
  }): Promise<void> {
    const tables = await this.reader.getTables();
    if (!tables.notifTbl) return;
    const metadata = JSON.stringify({
      callId: input.call.id,
      mode: input.call.mode,
      status: input.status,
      callerName: input.caller.name,
      callerUsername: input.caller.username,
      conversationId: input.call.conversationId ?? '',
    });
    const readExpr = input.markRead ? '$7::timestamptz' : 'NULL';
    await this.prisma.$executeRawUnsafe(
      `INSERT INTO ${tables.notifTbl} (id, "recipientId", "groupKey", type, "conversationId", "actorId", count, metadata, "latestEventAt", "readAt")
       VALUES ($1::uuid, $2::uuid, $3, 'CALL', $4::uuid, $5::uuid, 1, $6::jsonb, $7, ${readExpr})
       ON CONFLICT ("recipientId", "groupKey")
       DO UPDATE SET metadata = EXCLUDED.metadata,
                     "latestEventAt" = CASE WHEN EXCLUDED.metadata->>'status' = 'MISSED' THEN EXCLUDED."latestEventAt" ELSE ${tables.notifTbl}."latestEventAt" END,
                     "readAt" = ${readExpr}`,
      randomUUID(),
      input.call.calleeId,
      `call:${input.call.id}`,
      input.call.conversationId,
      input.caller.id,
      metadata,
      input.now,
    );
  }

  async insertCallTimelineMessage(input: {
    call: CallRecord;
    caller: CallParticipantInfo;
    durationSec: number;
    now: Date;
  }): Promise<DmMessageView | null> {
    if (!input.call.conversationId) return null;
    const tables = await this.reader.getTables();
    const existing = await this.prisma.$queryRawUnsafe<Array<{ id: string }>>(
      `SELECT id::text AS id FROM ${tables.msgTbl}
       WHERE "conversationId"::text = $1 AND type = 'SYSTEM' AND "mediaMeta"->>'callId' = $2
       LIMIT 1`,
      input.call.conversationId,
      input.call.id,
    );
    if (existing.length > 0) return null;

    const meta: DmCallEventMetadata = {
      kind: 'CALL_RECORD',
      callId: input.call.id,
      mode: input.call.mode,
      endReason: input.call.endReason ?? 'COMPLETED',
      durationSec: input.durationSec,
      callerId: input.caller.id,
      callerName: input.caller.name,
    };
    const body = `CALL_RECORD:${JSON.stringify(meta)}`;
    const msgId = randomUUID();
    const keepCalleeUnread = meta.endReason === 'MISSED' || meta.endReason === 'CANCELED';

    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(
        `INSERT INTO ${tables.msgTbl} (id, "conversationId", "senderId", type, body, "mediaMeta", "createdAt")
         VALUES ($1::uuid, $2::uuid, $3::uuid, 'SYSTEM', $4, $5::jsonb, $6)`,
        msgId,
        input.call.conversationId,
        input.caller.id,
        body,
        JSON.stringify(meta),
        input.now,
      );
      await tx.$executeRawUnsafe(
        `UPDATE ${tables.convTbl} SET "lastMessageAt" = $2 WHERE id::text = $1`,
        input.call.conversationId,
        input.now,
      );
      await tx.$executeRawUnsafe(
        `UPDATE ${tables.memberTbl} SET "lastMessageAt" = $2 WHERE "conversationId"::text = $1`,
        input.call.conversationId,
        input.now,
      );
      await tx.$executeRawUnsafe(
        `UPDATE ${tables.memberTbl} SET "lastReadAt" = $3
         WHERE "conversationId"::text = $1 AND ${keepCalleeUnread ? '"userId"::text = $2' : 'true'}`,
        input.call.conversationId,
        input.caller.id,
        input.now,
      );
    });

    return {
      id: msgId,
      conversationId: input.call.conversationId,
      senderId: input.caller.id,
      type: 'SYSTEM',
      body,
      text: body,
      mediaUrls: [],
      mediaMeta: meta,
      sharedPostId: null,
      sharedPost: null,
      replyToMessageId: null,
      attachmentMediaId: null,
      attachmentType: null,
      linkPreviewUrl: null,
      linkPreviewTitle: null,
      linkPreviewDescription: null,
      createdAt: input.now.toISOString(),
      editedAt: null,
      unsentAt: null,
      reactions: [],
    };
  }
}
