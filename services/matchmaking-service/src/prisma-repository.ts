import { randomUUID } from 'node:crypto';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import {
  AlreadyRevealedError,
  SessionAccessError,
  SessionNotFoundError,
  type BlindDateMessageView,
  type BlindDateSessionView,
  type BlindDateStatus,
  type MatchmakingRepository,
  type QueueEntry,
} from './repository.js';
import type { MatchmakingQueue } from './queue.js';

type SessionWithParticipants = Prisma.BlindDateSessionGetPayload<{
  include: { participants: true };
}>;

export class PrismaMatchmakingRepository implements MatchmakingRepository {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly queue: MatchmakingQueue,
  ) {}

  async isReady(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return this.queue.isHealthy();
    } catch {
      return false;
    }
  }

  private toView(row: SessionWithParticipants): BlindDateSessionView {
    return {
      id: row.id,
      status: row.status as BlindDateStatus,
      compatibilityScore: row.compatibilityScore,
      participantIds: row.participants.map((p) => p.userId),
      revealedUserIds: row.participants.filter((p) => p.revealed).map((p) => p.userId),
      createdAt: row.createdAt.toISOString(),
    };
  }

  async joinQueue(
    prefs: QueueEntry,
    idempotencyKey: string,
  ): Promise<BlindDateSessionView | { queued: true }> {
    const prior = await this.prisma.matchmakingOperation.findUnique({
      where: { userId_idempotencyKey: { userId: prefs.userId, idempotencyKey } },
    });
    if (prior?.sessionId) {
      const session = await this.prisma.blindDateSession.findUniqueOrThrow({
        where: { id: prior.sessionId },
        include: { participants: true },
      });
      return this.toView(session);
    }
    if (prior) return { queued: true };

    const matchResult = await this.queue.findMatch(prefs);

    if (!matchResult.matched) {
      await this.prisma.matchmakingOperation.create({
        data: {
          id: randomUUID(),
          userId: prefs.userId,
          idempotencyKey,
          action: 'QUEUE',
        },
      });
      return { queued: true };
    }

    const session = await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const sessionId = randomUUID();
      const row = await db.blindDateSession.create({
        data: {
          id: sessionId,
          status: 'CHATTING',
          compatibilityScore: matchResult.compatibility.score,
          participants: {
            createMany: {
              data: [
                { userId: prefs.userId },
                { userId: matchResult.partnerId },
              ],
            },
          },
        },
        include: { participants: true },
      });

      await db.matchmakingOperation.create({
        data: {
          id: randomUUID(),
          userId: prefs.userId,
          idempotencyKey,
          sessionId,
          action: 'MATCHED',
        },
      });

      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'matchmaking.blind-date.matched.v1',
          payload: {
            sessionId,
            participantIds: [prefs.userId, matchResult.partnerId],
            compatibilityScore: matchResult.compatibility.score,
            idempotencyKey,
          } as Prisma.InputJsonValue,
        },
      });

      return row;
    });

    return this.toView(session);
  }

  async getSession(userId: string, sessionId: string): Promise<BlindDateSessionView> {
    const session = await this.prisma.blindDateSession.findUnique({
      where: { id: sessionId },
      include: { participants: true },
    });
    if (!session) throw new SessionNotFoundError();
    if (!session.participants.some((p) => p.userId === userId)) throw new SessionAccessError();
    return this.toView(session);
  }

  async sendChat(
    userId: string,
    sessionId: string,
    body: string,
    idempotencyKey: string,
  ): Promise<BlindDateMessageView> {
    const session = await this.prisma.blindDateSession.findUnique({
      where: { id: sessionId },
      include: { participants: true },
    });
    if (!session) throw new SessionNotFoundError();
    if (!session.participants.some((p) => p.userId === userId)) throw new SessionAccessError();
    if (session.status === 'EXPIRED' || session.status === 'SKIPPED') {
      throw new SessionAccessError('Session is no longer active');
    }

    const prior = await this.prisma.matchmakingOperation.findUnique({
      where: { userId_idempotencyKey: { userId, idempotencyKey } },
    });
    if (prior) {
      const existing = await this.prisma.blindDateMessage.findFirst({
        where: { sessionId, senderId: userId },
        orderBy: { createdAt: 'desc' },
      });
      if (existing) return { id: existing.id, senderId: existing.senderId, body: existing.body, createdAt: existing.createdAt.toISOString() };
    }

    const msg = await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const created = await db.blindDateMessage.create({
        data: { id: randomUUID(), sessionId, senderId: userId, body },
      });
      await db.matchmakingOperation.create({
        data: { id: randomUUID(), userId, idempotencyKey, sessionId, action: 'CHAT' },
      });
      return created;
    });

    return { id: msg.id, senderId: msg.senderId, body: msg.body, createdAt: msg.createdAt.toISOString() };
  }

  async reveal(
    userId: string,
    sessionId: string,
    idempotencyKey: string,
  ): Promise<BlindDateSessionView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.matchmakingOperation.findUnique({
        where: { userId_idempotencyKey: { userId, idempotencyKey } },
      });
      if (prior) {
        const s = await db.blindDateSession.findUniqueOrThrow({
          where: { id: sessionId },
          include: { participants: true },
        });
        return this.toView(s);
      }

      const session = await db.blindDateSession.findUnique({
        where: { id: sessionId },
        include: { participants: true },
      });
      if (!session) throw new SessionNotFoundError();
      const participant = session.participants.find((p) => p.userId === userId);
      if (!participant) throw new SessionAccessError();
      if (participant.revealed) throw new AlreadyRevealedError();

      await db.blindDateParticipant.update({
        where: { sessionId_userId: { sessionId, userId } },
        data: { revealed: true },
      });

      const otherRevealed = session.participants.some((p) => p.userId !== userId && p.revealed);
      const newStatus = otherRevealed ? 'MUTUAL_REVEAL' : 'PARTIAL_REVEAL';

      const updated = await db.blindDateSession.update({
        where: { id: sessionId },
        data: { status: newStatus },
        include: { participants: true },
      });

      await db.matchmakingOperation.create({
        data: { id: randomUUID(), userId, idempotencyKey, sessionId, action: 'REVEAL' },
      });

      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'matchmaking.blind-date.revealed.v1',
          payload: {
            sessionId,
            participantIds: session.participants.map((p) => p.userId),
            status: newStatus,
            idempotencyKey,
          } as Prisma.InputJsonValue,
        },
      });

      return this.toView(updated);
    });
  }

  async skipSession(
    userId: string,
    sessionId: string,
    idempotencyKey: string,
  ): Promise<BlindDateSessionView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.matchmakingOperation.findUnique({
        where: { userId_idempotencyKey: { userId, idempotencyKey } },
      });
      if (prior) {
        const s = await db.blindDateSession.findUniqueOrThrow({
          where: { id: sessionId },
          include: { participants: true },
        });
        return this.toView(s);
      }

      const session = await db.blindDateSession.findUnique({
        where: { id: sessionId },
        include: { participants: true },
      });
      if (!session) throw new SessionNotFoundError();
      if (!session.participants.some((p) => p.userId === userId)) throw new SessionAccessError();

      const updated = await db.blindDateSession.update({
        where: { id: sessionId },
        data: { status: 'SKIPPED' },
        include: { participants: true },
      });

      await db.matchmakingOperation.create({
        data: { id: randomUUID(), userId, idempotencyKey, sessionId, action: 'SKIP' },
      });

      return this.toView(updated);
    });
  }
}
