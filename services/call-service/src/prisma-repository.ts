import { randomUUID } from 'node:crypto';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import { buildCursorPage, decodeCursor } from '@genx/cursor';
import {
  CallAccessError,
  CallBusyError,
  CallNotFoundError,
  type CallPage,
  type CallRepository,
  type CallSessionRecord,
  type CallSignalInput,
  type CallSignalRecord,
  type CreateCallInput,
  type RespondCallInput,
} from './repository.js';

type CallCursor = { createdAt: string; id: string };
const RING_STALE_MS = 45_000;
const HEARTBEAT_STALE_MS = 30_000;

export class PrismaCallRepository implements CallRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  private async expireStaleSessions(db: Prisma.TransactionClient): Promise<void> {
    const now = new Date();
    const ringCutoff = new Date(now.valueOf() - RING_STALE_MS);
    const hbCutoff = new Date(now.valueOf() - HEARTBEAT_STALE_MS);
    await db.callSession.updateMany({
      where: { status: 'RINGING', createdAt: { lt: ringCutoff } },
      data: { status: 'ENDED', endReason: 'MISSED', endedAt: now },
    });
    await db.callSession.updateMany({
      where: {
        status: 'ACTIVE',
        OR: [
          { lastHeartbeatAt: { lt: hbCutoff } },
          { lastHeartbeatAt: null, answeredAt: { lt: hbCutoff } },
        ],
      },
      data: { status: 'ENDED', endReason: 'DISCONNECTED', endedAt: now },
    });
  }

  async createCall(initiatorId: string, input: CreateCallInput): Promise<CallSessionRecord> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.callOperation.findUnique({ where: { userId_idempotencyKey: { userId: initiatorId, idempotencyKey: input.idempotencyKey } } });
      if (prior) return db.callSession.findUniqueOrThrow({ where: { id: prior.callId }, include: { participants: true } });

      await this.expireStaleSessions(db);
      const uniqueIds = [...new Set([initiatorId, ...input.participantIds])];

      const callerBusy = await db.callSession.findFirst({
        where: { status: { in: ['RINGING', 'ACTIVE'] }, participants: { some: { userId: initiatorId } } },
        select: { id: true },
      });
      if (callerBusy) throw new CallBusyError('CALLER_BUSY', 'You are already on another call.');

      if (input.mode !== 'GROUP') {
        const peerIds = uniqueIds.filter((uid) => uid !== initiatorId);
        const calleeBusy = await db.callSession.findFirst({
          where: { status: { in: ['RINGING', 'ACTIVE'] }, participants: { some: { userId: { in: peerIds } } } },
          select: { id: true },
        });
        if (calleeBusy) throw new CallBusyError('CALLEE_BUSY', 'User is on another call.');
      }

      const now = new Date();
      const callId = randomUUID();
      const created = await db.callSession.create({
        data: {
          id: callId,
          initiatorId,
          conversationId: input.conversationId ?? null,
          mode: input.mode,
          status: 'RINGING',
          startedAt: now,
          livekitRoomName: input.mode === 'GROUP' ? `genx-call-${callId}` : null,
          participants: {
            createMany: {
              data: uniqueIds.map((uid) => ({
                userId: uid,
                state: uid === initiatorId ? 'JOINED' : 'INVITED',
                joinedAt: uid === initiatorId ? now : null,
              })),
            },
          },
        },
        include: { participants: true },
      });
      await db.callOperation.create({ data: { id: randomUUID(), userId: initiatorId, idempotencyKey: input.idempotencyKey, callId: created.id, action: 'START' } });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'calls.call.started.v1',
          aggregateId: created.id,
          payload: { callId: created.id, initiatorId, mode: input.mode, participantIds: uniqueIds, idempotencyKey: input.idempotencyKey },
        },
      });
      return created;
    });
  }

  async respond(userId: string, callId: string, input: RespondCallInput): Promise<CallSessionRecord> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.callOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) return db.callSession.findUniqueOrThrow({ where: { id: prior.callId }, include: { participants: true } });

      const call = await db.callSession.findUnique({ where: { id: callId }, include: { participants: true } });
      if (!call) throw new CallNotFoundError();
      if (!call.participants.some((p) => p.userId === userId)) throw new CallAccessError();
      if (call.status === 'ENDED' || call.status === 'DECLINED') return call;

      const now = new Date();
      if (input.action === 'ACCEPT') {
        await db.callParticipant.update({ where: { callId_userId: { callId, userId } }, data: { state: 'JOINED', joinedAt: now } });
        if (call.status === 'RINGING' || call.status === 'INITIATED') {
          await db.callSession.update({
            where: { id: callId },
            data: { status: 'ACTIVE', startedAt: call.startedAt ?? now, answeredAt: call.answeredAt ?? now, lastHeartbeatAt: now },
          });
        }
      } else if (input.action === 'DECLINE') {
        await db.callParticipant.update({ where: { callId_userId: { callId, userId } }, data: { state: 'DECLINED', leftAt: now } });
        if (call.mode !== 'GROUP') {
          await db.callSession.update({ where: { id: callId }, data: { status: 'ENDED', endReason: 'DECLINED', endedAt: now } });
        }
      } else if (input.action === 'CANCEL') {
        await db.callParticipant.update({ where: { callId_userId: { callId, userId } }, data: { state: 'LEFT', leftAt: now } });
        await db.callSession.update({ where: { id: callId }, data: { status: 'ENDED', endReason: 'CANCELED', endedAt: now } });
      } else {
        await db.callParticipant.update({ where: { callId_userId: { callId, userId } }, data: { state: 'LEFT', leftAt: now } });
        const endReason =
          input.reason ??
          (call.status === 'RINGING' ? (call.initiatorId === userId ? 'CANCELED' : 'DECLINED') : 'COMPLETED');
        await db.callSession.update({ where: { id: callId }, data: { status: 'ENDED', endReason, endedAt: now } });
      }

      await db.callOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, callId, action: input.action } });
      await db.outboxEvent.create({
        data: { id: randomUUID(), topic: 'calls.call.ended.v1', aggregateId: callId, payload: { callId, actorId: userId, action: input.action, idempotencyKey: input.idempotencyKey } },
      });
      return db.callSession.findUniqueOrThrow({ where: { id: callId }, include: { participants: true } });
    });
  }

  async heartbeat(userId: string, callId: string): Promise<void> {
    const member = await this.prisma.callParticipant.findUnique({ where: { callId_userId: { callId, userId } } });
    if (!member) throw new CallAccessError();
    await this.prisma.callSession.updateMany({
      where: { id: callId, status: 'ACTIVE' },
      data: { lastHeartbeatAt: new Date() },
    });
  }

  async beaconEnd(userId: string, callId: string, reason?: string): Promise<CallSessionRecord> {
    return this.respond(userId, callId, {
      action: 'END',
      reason: (reason as RespondCallInput['reason']) ?? 'DISCONNECTED',
      idempotencyKey: randomUUID(),
    });
  }

  async addSignal(userId: string, callId: string, input: CallSignalInput): Promise<CallSignalRecord> {
    const member = await this.prisma.callParticipant.findUnique({ where: { callId_userId: { callId, userId } } });
    if (!member) throw new CallAccessError();
    const signal = await this.prisma.callSignal.create({
      data: { id: randomUUID(), callId, senderId: userId, kind: input.kind, payload: input.payload as Prisma.InputJsonValue },
    });
    return { ...signal, payload: signal.payload as Record<string, unknown> };
  }

  async listSignals(userId: string, callId: string, after?: string): Promise<CallSignalRecord[]> {
    const member = await this.prisma.callParticipant.findUnique({ where: { callId_userId: { callId, userId } } });
    if (!member) throw new CallAccessError();
    const afterDate = after ? new Date(after) : undefined;
    const rows = await this.prisma.callSignal.findMany({
      where: { callId, ...(afterDate && !Number.isNaN(afterDate.valueOf()) ? { createdAt: { gt: afterDate } } : {}) },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: 100,
    });
    return rows.map((r) => ({ ...r, payload: r.payload as Record<string, unknown> }));
  }

  async getCall(userId: string, callId: string): Promise<CallSessionRecord | null> {
    const call = await this.prisma.callSession.findUnique({ where: { id: callId }, include: { participants: true } });
    if (!call) return null;
    if (!call.participants.some((p) => p.userId === userId)) throw new CallAccessError();
    return call;
  }

  async listHistory(userId: string, cursor: string | undefined, limit: number): Promise<CallPage> {
    const key = cursor ? decodeCursor<CallCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.callSession.findMany({
      where: {
        participants: { some: { userId } },
        ...(key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      include: { participants: true },
    });
    const page = buildCursorPage(rows, limit, (c) => ({ createdAt: c.createdAt.toISOString(), id: c.id }));
    return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
  }
}
