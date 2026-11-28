import { randomUUID } from 'node:crypto';
import type { CallEndReason, CallLifecycleState } from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import type { DmReadService } from './dm-read-queries.js';
import type { DmMessageView } from './dm-types.js';
import {
  toPublicAvatar,
  type CallNotifStatus,
  type CallParticipantInfo,
  type CallRecord,
  type CallSignalKind,
  type CallStateStore,
  type InviteDeniedCode,
} from './call-state-types.js';
import { CallTimelineStore } from './call-timeline-store.js';
import type { NotificationService } from './notification-v2.js';

type CallTables = {
  sessionTbl: string;
  participantTbl: string;
  signalTbl: string;
};

type SqlCallRow = {
  id: string;
  initiatorId: string;
  calleeId: string | null;
  conversationId: string | null;
  mode: string;
  status: string;
  startedAt: Date | null;
  createdAt: Date;
  answeredAt: Date | null;
  endedAt: Date | null;
  endReason: string | null;
  lastHeartbeatAt: Date | null;
};

const normalizeLifecycle = (raw: string): CallLifecycleState =>
  raw === 'ACTIVE' || raw === 'ENDED' ? raw : 'RINGING';

const toCallRecord = (row: SqlCallRow): CallRecord | null => {
  if (!row.calleeId) return null;
  const mode: 'AUDIO' | 'VIDEO' = row.mode === 'VIDEO' ? 'VIDEO' : 'AUDIO';
  return {
    id: row.id,
    callerId: row.initiatorId,
    calleeId: row.calleeId,
    conversationId: row.conversationId,
    mode,
    type: mode === 'VIDEO' ? 'video' : 'audio',
    status: normalizeLifecycle(row.status),
    startedAt: new Date(row.startedAt ?? row.createdAt),
    answeredAt: row.answeredAt ? new Date(row.answeredAt) : null,
    endedAt: row.endedAt ? new Date(row.endedAt) : null,
    endReason: (row.endReason as CallEndReason | null) ?? null,
    lastHeartbeatAt: row.lastHeartbeatAt ? new Date(row.lastHeartbeatAt) : null,
  };
};

export class PrismaCallStateStore implements CallStateStore {
  private callTablesPromise: Promise<CallTables> | null = null;
  private readonly timeline: CallTimelineStore;

  constructor(
    private readonly prisma: PrismaClient,
    private readonly reader: DmReadService,
    notifications?: NotificationService,
  ) {
    this.timeline = new CallTimelineStore(prisma, reader, notifications);
  }

  private getCallTables(): Promise<CallTables> {
    if (!this.callTablesPromise) {
      this.callTablesPromise = this.resolveCallTables().catch((err) => {
        this.callTablesPromise = null;
        throw err;
      });
    }
    return this.callTablesPromise;
  }

  private async resolveCallTables(): Promise<CallTables> {
    const rows = await this.prisma.$queryRawUnsafe<Array<Record<string, string | null>>>(
      `SELECT
         COALESCE(CASE WHEN to_regclass('calls."CallSession"') IS NOT NULL THEN 'calls."CallSession"' END,
                  CASE WHEN to_regclass('public."CallSession"') IS NOT NULL THEN 'public."CallSession"' END) AS s,
         COALESCE(CASE WHEN to_regclass('calls."CallParticipant"') IS NOT NULL THEN 'calls."CallParticipant"' END,
                  CASE WHEN to_regclass('public."CallParticipant"') IS NOT NULL THEN 'public."CallParticipant"' END) AS p,
         COALESCE(CASE WHEN to_regclass('calls."CallSignal"') IS NOT NULL THEN 'calls."CallSignal"' END,
                  CASE WHEN to_regclass('public."CallSignal"') IS NOT NULL THEN 'public."CallSignal"' END) AS g`,
    );
    const r = rows[0];
    if (!r?.s || !r.p || !r.g) throw new Error('CALL_TABLES_UNAVAILABLE');
    return { sessionTbl: r.s, participantTbl: r.p, signalTbl: r.g };
  }

  async getParticipantInfos(userIds: string[]): Promise<Map<string, CallParticipantInfo>> {
    const tables = await this.reader.getTables();
    const unique = [...new Set(userIds.filter(Boolean))];
    const map = new Map<string, CallParticipantInfo>();
    if (unique.length === 0 || !tables.userTbl) return map;
    const profJoin = tables.profileTbl ? `LEFT JOIN ${tables.profileTbl} prof ON prof."userId" = u.id` : '';
    const mediaJoin =
      tables.profileTbl && tables.mediaTbl
        ? `LEFT JOIN ${tables.mediaTbl} ma ON ma.id = prof."avatarMediaId" AND ma.status = 'READY'`
        : '';
    const rows = await this.prisma.$queryRawUnsafe<
      Array<{ id: string; username: string; name: string | null; avatarObjectKey: string | null }>
    >(
      `SELECT u.id::text AS id, u.username,
              COALESCE(${tables.profileTbl ? "NULLIF(TRIM(prof.\"displayName\"), '')," : ''} NULLIF(TRIM(u.name), ''), u.username) AS name,
              ${tables.profileTbl && tables.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey"
       FROM ${tables.userTbl} u ${profJoin} ${mediaJoin}
       WHERE u.id::text = ANY($1::text[])`,
      unique,
    );
    for (const r of rows) {
      map.set(r.id, {
        id: r.id,
        username: r.username,
        name: r.name ?? r.username,
        avatarObjectKey: r.avatarObjectKey ?? null,
        avatarUrl: toPublicAvatar(r.avatarObjectKey ?? null),
      });
    }
    return map;
  }

  async verifyInviteAllowed(input: { callerId: string; calleeId: string; conversationId: string }): Promise<
    | { ok: true; caller: CallParticipantInfo; callee: CallParticipantInfo }
    | { ok: false; code: InviteDeniedCode }
  > {
    if (input.callerId === input.calleeId) return { ok: false, code: 'INVALID_RECIPIENT' };
    const tables = await this.reader.getTables();
    if (await this.reader.isBlockedPair(tables, input.callerId, input.calleeId)) {
      return { ok: false, code: 'RELATIONSHIP_BLOCKED' };
    }
    if (tables.userTbl) {
      const users = await this.prisma.$queryRawUnsafe<Array<{ id: string; accountType: string; status: string }>>(
        `SELECT id::text AS id, "accountType"::text AS "accountType", status FROM ${tables.userTbl} WHERE id::text = ANY($1::text[])`,
        [input.callerId, input.calleeId],
      );
      if (users.length < 2 || users.some((u) => u.accountType === 'ANONYMOUS' || u.status === 'DELETED')) {
        return { ok: false, code: 'FORBIDDEN_ANONYMOUS' };
      }
    }
    const convRows = await this.prisma.$queryRawUnsafe<Array<{ status: string; members: number }>>(
      `SELECT c.status,
              (SELECT COUNT(*)::int FROM ${tables.memberTbl} cm
               WHERE cm."conversationId" = c.id AND cm."userId"::text = ANY($2::text[])) AS members
       FROM ${tables.convTbl} c WHERE c.id::text = $1 LIMIT 1`,
      input.conversationId,
      [input.callerId, input.calleeId],
    );
    const conv = convRows[0];
    if (!conv || Number(conv.members) < 2) return { ok: false, code: 'CONVERSATION_ACCESS_DENIED' };
    if (conv.status !== 'ACTIVE') return { ok: false, code: 'CONVERSATION_NOT_ACTIVE' };
    const infos = await this.getParticipantInfos([input.callerId, input.calleeId]);
    const caller = infos.get(input.callerId);
    const callee = infos.get(input.calleeId);
    if (!caller || !callee) return { ok: false, code: 'INVALID_RECIPIENT' };
    return { ok: true, caller, callee };
  }

  private selectSql(tbls: CallTables): string {
    return `SELECT cs.id::text AS id, cs."initiatorId"::text AS "initiatorId",
                   (SELECT cp."userId"::text FROM ${tbls.participantTbl} cp WHERE cp."callId" = cs.id AND cp."userId" <> cs."initiatorId" LIMIT 1) AS "calleeId",
                   cs."conversationId"::text AS "conversationId", cs.mode, cs.status, cs."startedAt", cs."createdAt",
                   cs."answeredAt", cs."endedAt", cs."endReason", cs."lastHeartbeatAt"
            FROM ${tbls.sessionTbl} cs`;
  }

  async getCall(callId: string): Promise<CallRecord | null> {
    const tbls = await this.getCallTables();
    const rows = await this.prisma.$queryRawUnsafe<SqlCallRow[]>(`${this.selectSql(tbls)} WHERE cs.id::text = $1 LIMIT 1`, callId);
    return rows[0] ? toCallRecord(rows[0]) : null;
  }

  async findOpenCallForUser(userId: string): Promise<CallRecord | null> {
    return (await this.listOpenCallsForUser(userId))[0] ?? null;
  }

  async listOpenCallsForUser(userId: string): Promise<CallRecord[]> {
    const tbls = await this.getCallTables();
    const rows = await this.prisma.$queryRawUnsafe<SqlCallRow[]>(
      `${this.selectSql(tbls)}
       WHERE cs.status IN ('INITIATED', 'RINGING', 'ACTIVE')
         AND (cs."initiatorId"::text = $1
              OR EXISTS (SELECT 1 FROM ${tbls.participantTbl} cp WHERE cp."callId" = cs.id AND cp."userId"::text = $1))
       ORDER BY cs."createdAt" DESC LIMIT 10`,
      userId,
    );
    return rows.map(toCallRecord).filter((r): r is CallRecord => Boolean(r));
  }

  async expireStaleCalls(ringTimeoutMs: number, heartbeatTimeoutMs: number, now: Date): Promise<CallRecord[]> {
    const tbls = await this.getCallTables();
    const rows = await this.prisma.$queryRawUnsafe<SqlCallRow[]>(
      `WITH expired AS (
         UPDATE ${tbls.sessionTbl}
         SET status = 'ENDED', "endedAt" = $1,
             "endReason" = CASE WHEN status IN ('INITIATED', 'RINGING') THEN 'MISSED' ELSE 'DISCONNECTED' END
         WHERE (status IN ('INITIATED', 'RINGING') AND "createdAt" <= $2)
            OR (status = 'ACTIVE' AND COALESCE("lastHeartbeatAt", "answeredAt", "createdAt") <= $3)
         RETURNING id, "initiatorId", "conversationId", mode, status, "startedAt", "createdAt", "answeredAt", "endedAt", "endReason", "lastHeartbeatAt"
       )
       SELECT e.id::text AS id, e."initiatorId"::text AS "initiatorId",
              (SELECT cp."userId"::text FROM ${tbls.participantTbl} cp WHERE cp."callId" = e.id AND cp."userId" <> e."initiatorId" LIMIT 1) AS "calleeId",
              e."conversationId"::text AS "conversationId", e.mode, e.status, e."startedAt", e."createdAt",
              e."answeredAt", e."endedAt", e."endReason", e."lastHeartbeatAt"
       FROM expired e`,
      now,
      new Date(now.valueOf() - ringTimeoutMs),
      new Date(now.valueOf() - heartbeatTimeoutMs),
    );
    if (rows.length > 0) {
      await this.prisma.$executeRawUnsafe(
        `UPDATE ${tbls.participantTbl} SET "leftAt" = COALESCE("leftAt", $1) WHERE "callId"::text = ANY($2::text[])`,
        now,
        rows.map((r) => r.id),
      );
    }
    return rows.map(toCallRecord).filter((r): r is CallRecord => Boolean(r));
  }

  async createRingingCall(input: {
    callId: string;
    callerId: string;
    calleeId: string;
    conversationId: string;
    mode: 'AUDIO' | 'VIDEO';
    now: Date;
  }): Promise<CallRecord> {
    const tbls = await this.getCallTables();
    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(
        `INSERT INTO ${tbls.sessionTbl} (id, "initiatorId", "conversationId", mode, status, "startedAt", "lastHeartbeatAt", "createdAt")
         VALUES ($1::uuid, $2::uuid, $3::uuid, $4, 'RINGING', $5, $5, $5)`,
        input.callId,
        input.callerId,
        input.conversationId,
        input.mode,
        input.now,
      );
      await tx.$executeRawUnsafe(
        `INSERT INTO ${tbls.participantTbl} ("callId", "userId", state, "joinedAt")
         VALUES ($1::uuid, $2::uuid, 'JOINED', $4), ($1::uuid, $3::uuid, 'INVITED', NULL)`,
        input.callId,
        input.callerId,
        input.calleeId,
        input.now,
      );
    });
    return {
      id: input.callId,
      callerId: input.callerId,
      calleeId: input.calleeId,
      conversationId: input.conversationId,
      mode: input.mode,
      type: input.mode === 'VIDEO' ? 'video' : 'audio',
      status: 'RINGING',
      startedAt: input.now,
      answeredAt: null,
      endedAt: null,
      endReason: null,
      lastHeartbeatAt: input.now,
    };
  }

  async transitionToActive(callId: string, acceptorId: string, now: Date) {
    const tbls = await this.getCallTables();
    const updated = await this.prisma.$executeRawUnsafe(
      `UPDATE ${tbls.sessionTbl} SET status = 'ACTIVE', "answeredAt" = COALESCE("answeredAt", $2), "lastHeartbeatAt" = $2
       WHERE id::text = $1 AND status IN ('INITIATED', 'RINGING')`,
      callId,
      now,
    );
    if (updated > 0) {
      await this.prisma.$executeRawUnsafe(
        `UPDATE ${tbls.participantTbl} SET state = 'JOINED', "joinedAt" = COALESCE("joinedAt", $3) WHERE "callId"::text = $1 AND "userId"::text = $2`,
        callId,
        acceptorId,
        now,
      );
    }
    return { transitioned: updated > 0, call: await this.getCall(callId) };
  }

  async transitionToEnded(callId: string, reason: CallEndReason, endedAt: Date) {
    const tbls = await this.getCallTables();
    const updated = await this.prisma.$executeRawUnsafe(
      `UPDATE ${tbls.sessionTbl} SET status = 'ENDED', "endedAt" = COALESCE("endedAt", $2), "endReason" = COALESCE("endReason", $3)
       WHERE id::text = $1 AND status <> 'ENDED'`,
      callId,
      endedAt,
      reason,
    );
    if (updated > 0) {
      await this.prisma.$executeRawUnsafe(
        `UPDATE ${tbls.participantTbl} SET "leftAt" = COALESCE("leftAt", $2) WHERE "callId"::text = $1`,
        callId,
        endedAt,
      );
    }
    return { transitioned: updated > 0, call: await this.getCall(callId) };
  }

  async touchHeartbeat(callId: string, userId: string, now: Date): Promise<boolean> {
    const tbls = await this.getCallTables();
    const count = await this.prisma.$executeRawUnsafe(
      `UPDATE ${tbls.sessionTbl} cs SET "lastHeartbeatAt" = $3
       WHERE cs.id::text = $1 AND cs.status IN ('RINGING', 'ACTIVE')
         AND EXISTS (SELECT 1 FROM ${tbls.participantTbl} cp WHERE cp."callId" = cs.id AND cp."userId"::text = $2)`,
      callId,
      userId,
      now,
    );
    return count > 0;
  }

  async appendSignal(input: { callId: string; senderId: string; kind: CallSignalKind; payload: Record<string, unknown>; now: Date }) {
    const tbls = await this.getCallTables();
    await this.prisma.$executeRawUnsafe(
      `INSERT INTO ${tbls.signalTbl} (id, "callId", "senderId", kind, payload, "createdAt") VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5::jsonb, $6)`,
      randomUUID(),
      input.callId,
      input.senderId,
      input.kind,
      JSON.stringify(input.payload),
      input.now,
    );
  }

  upsertCallNotification(input: { call: CallRecord; caller: CallParticipantInfo; status: CallNotifStatus; now: Date; markRead: boolean }) {
    return this.timeline.upsertCallNotification(input);
  }

  insertCallTimelineMessage(input: { call: CallRecord; caller: CallParticipantInfo; durationSec: number; now: Date }): Promise<DmMessageView | null> {
    return this.timeline.insertCallTimelineMessage(input);
  }
}
