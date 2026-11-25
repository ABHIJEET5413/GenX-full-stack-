import { randomUUID } from 'node:crypto';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import { buildCursorPage, decodeCursor } from '@genx/cursor';
import {
  StreamForbiddenError,
  StreamNotFoundError,
  type LiveChatPage,
  type LiveChatRecord,
  type LiveRepository,
  type LiveStreamPage,
  type LiveStreamRecord,
} from './repository.js';

type StreamCursor = { startedAt: string; id: string };
type ChatCursor = { createdAt: string; id: string };

export class PrismaLiveRepository implements LiveRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  async startStream(hostId: string, title: string, idempotencyKey: string): Promise<LiveStreamRecord> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.liveOperation.findUnique({ where: { userId_idempotencyKey: { userId: hostId, idempotencyKey } } });
      if (prior) return db.liveStream.findUniqueOrThrow({ where: { id: prior.streamId } });
      const streamId = randomUUID();
      const stream = await db.liveStream.create({
        data: { id: streamId, hostId, title, status: 'LIVE', livekitRoomName: `genx-live-${streamId}` },
      });
      await db.liveOperation.create({ data: { id: randomUUID(), userId: hostId, idempotencyKey, streamId, action: 'START' } });
      await db.outboxEvent.create({ data: { id: randomUUID(), topic: 'live.stream.started.v1', aggregateId: streamId, payload: { streamId, hostId, title, idempotencyKey } } });
      return stream;
    });
  }

  async listActive(cursor: string | undefined, limit: number): Promise<LiveStreamPage> {
    const key = cursor ? decodeCursor<StreamCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.startedAt) : undefined;
    const rows = await this.prisma.liveStream.findMany({
      where: { status: 'LIVE', ...(key && keyDate ? { OR: [{ startedAt: { lt: keyDate } }, { startedAt: keyDate, id: { lt: key.id } }] } : {}) },
      orderBy: [{ startedAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });
    const page = buildCursorPage(rows, limit, (s) => ({ startedAt: s.startedAt.toISOString(), id: s.id }));
    return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
  }

  async endStream(hostId: string, streamId: string, replayUrl: string, idempotencyKey: string): Promise<LiveStreamRecord> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.liveOperation.findUnique({ where: { userId_idempotencyKey: { userId: hostId, idempotencyKey } } });
      if (prior) return db.liveStream.findUniqueOrThrow({ where: { id: prior.streamId } });
      const stream = await db.liveStream.findUnique({ where: { id: streamId } });
      if (!stream) throw new StreamNotFoundError();
      if (stream.hostId !== hostId) throw new StreamForbiddenError();
      const updated = await db.liveStream.update({
        where: { id: streamId },
        data: { status: 'ENDED', endedAt: new Date(), replayUrl },
      });
      await db.liveOperation.create({ data: { id: randomUUID(), userId: hostId, idempotencyKey, streamId, action: 'END' } });
      await db.outboxEvent.create({ data: { id: randomUUID(), topic: 'live.stream.ended.v1', aggregateId: streamId, payload: { streamId, hostId, replayUrl, idempotencyKey } } });
      return updated;
    });
  }

  async joinViewer(streamId: string): Promise<LiveStreamRecord> {
    const existing = await this.prisma.liveStream.findUnique({ where: { id: streamId } });
    if (!existing || existing.status !== 'LIVE') throw new StreamNotFoundError();
    return this.prisma.liveStream.update({ where: { id: streamId }, data: { viewerCount: { increment: 1 } } });
  }

  async postChat(senderId: string, streamId: string, body: string, idempotencyKey: string): Promise<LiveChatRecord> {
    const existing = await this.prisma.liveChatMessage.findUnique({ where: { senderId_idempotencyKey: { senderId, idempotencyKey } } });
    if (existing) return existing;
    const stream = await this.prisma.liveStream.findUnique({ where: { id: streamId }, select: { status: true } });
    if (!stream || stream.status !== 'LIVE') throw new StreamNotFoundError();
    return this.prisma.liveChatMessage.create({ data: { id: randomUUID(), streamId, senderId, body, idempotencyKey } });
  }

  async listChat(streamId: string, cursor: string | undefined, limit: number): Promise<LiveChatPage> {
    const key = cursor ? decodeCursor<ChatCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.liveChatMessage.findMany({
      where: { streamId, ...(key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });
    const page = buildCursorPage(rows, limit, (c) => ({ createdAt: c.createdAt.toISOString(), id: c.id }));
    return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
  }
}
