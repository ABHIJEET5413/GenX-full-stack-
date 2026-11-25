import { randomUUID } from 'node:crypto';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import { buildCursorPage, decodeCursor } from '@genx/cursor';
import {
  computeEffectivePositionMs,
  PartyHostOnlyError,
  PartyNotFoundError,
  PartyVersionConflictError,
  type CreateWatchPartyInput,
  type WatchChatPage,
  type WatchPartyChatRecord,
  type WatchPartyPage,
  type WatchPartyRecord,
  type WatchPartyState,
  type WatchPartySyncInput,
  type WatchRepository,
} from './repository.js';

type WatchCursor = { createdAt: string; id: string };

export class PrismaWatchRepository implements WatchRepository {
  constructor(private readonly prisma: PrismaClient, private readonly nowMs: () => number = () => Date.now()) {}

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  private toRecord(p: {
    id: string; hostId: string; title: string; sourceType: string; sourceUrl: string;
    status: string; positionMs: number; playbackRate: number; serverTimestampMs: bigint; version: number; createdAt: Date;
  }): WatchPartyRecord {
    return { ...p, serverTimestampMs: Number(p.serverTimestampMs) };
  }

  private toState(p: {
    id: string; hostId: string; title: string; sourceType: string; sourceUrl: string;
    status: string; positionMs: number; playbackRate: number; serverTimestampMs: bigint; version: number; createdAt: Date;
    _count: { members: number };
  }): WatchPartyState {
    const rec = this.toRecord(p);
    return { ...rec, effectivePositionMs: computeEffectivePositionMs(rec, this.nowMs()), memberCount: p._count.members };
  }

  async createParty(hostId: string, input: CreateWatchPartyInput): Promise<WatchPartyState> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.watchOperation.findUnique({ where: { userId_idempotencyKey: { userId: hostId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const existing = await db.watchParty.findUniqueOrThrow({ where: { id: prior.partyId }, include: { _count: { select: { members: true } } } });
        return this.toState(existing);
      }
      const partyId = randomUUID();
      const party = await db.watchParty.create({
        data: {
          id: partyId, hostId, title: input.title, sourceType: input.sourceType, sourceUrl: input.sourceUrl,
          status: 'PAUSED', positionMs: 0, playbackRate: 1, serverTimestampMs: BigInt(this.nowMs()), version: 1,
          members: { create: { userId: hostId } },
        },
        include: { _count: { select: { members: true } } },
      });
      await db.watchOperation.create({ data: { id: randomUUID(), userId: hostId, idempotencyKey: input.idempotencyKey, partyId, action: 'CREATE' } });
      return this.toState(party);
    });
  }

  async listParties(cursor: string | undefined, limit: number): Promise<WatchPartyPage> {
    const key = cursor ? decodeCursor<WatchCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.watchParty.findMany({
      where: key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {},
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });
    const page = buildCursorPage(rows.map((r) => this.toRecord(r)), limit, (p) => ({ createdAt: p.createdAt.toISOString(), id: p.id }));
    return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
  }

  async getParty(partyId: string): Promise<WatchPartyState | null> {
    const party = await this.prisma.watchParty.findUnique({ where: { id: partyId }, include: { _count: { select: { members: true } } } });
    return party ? this.toState(party) : null;
  }

  async joinParty(userId: string, partyId: string): Promise<WatchPartyState> {
    const exists = await this.prisma.watchParty.findUnique({ where: { id: partyId }, select: { id: true } });
    if (!exists) throw new PartyNotFoundError();
    await this.prisma.watchPartyMember.upsert({ where: { partyId_userId: { partyId, userId } }, create: { partyId, userId }, update: {} });
    const party = await this.prisma.watchParty.findUniqueOrThrow({ where: { id: partyId }, include: { _count: { select: { members: true } } } });
    return this.toState(party);
  }

  async syncPlayback(hostId: string, partyId: string, input: WatchPartySyncInput): Promise<WatchPartyState> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.watchOperation.findUnique({ where: { userId_idempotencyKey: { userId: hostId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const existing = await db.watchParty.findUniqueOrThrow({ where: { id: prior.partyId }, include: { _count: { select: { members: true } } } });
        return this.toState(existing);
      }
      const party = await db.watchParty.findUnique({ where: { id: partyId } });
      if (!party) throw new PartyNotFoundError();
      if (party.hostId !== hostId) throw new PartyHostOnlyError();

      const updated = await db.watchParty.updateMany({
        where: { id: partyId, version: input.expectedVersion },
        data: { status: input.status, positionMs: input.positionMs, playbackRate: input.playbackRate, serverTimestampMs: BigInt(this.nowMs()), version: input.expectedVersion + 1 },
      });
      if (updated.count === 0) throw new PartyVersionConflictError();

      await db.watchOperation.create({ data: { id: randomUUID(), userId: hostId, idempotencyKey: input.idempotencyKey, partyId, action: 'SYNC' } });
      await db.outboxEvent.create({
        data: { id: randomUUID(), topic: 'watch.party.synced.v1', aggregateId: partyId, payload: { partyId, actorId: hostId, status: input.status, positionMs: input.positionMs, version: input.expectedVersion + 1, idempotencyKey: input.idempotencyKey } },
      });
      const fresh = await db.watchParty.findUniqueOrThrow({ where: { id: partyId }, include: { _count: { select: { members: true } } } });
      return this.toState(fresh);
    });
  }

  async postChat(senderId: string, partyId: string, body: string, idempotencyKey: string): Promise<WatchPartyChatRecord> {
    const existing = await this.prisma.watchPartyChat.findUnique({ where: { senderId_idempotencyKey: { senderId, idempotencyKey } } });
    if (existing) return existing;
    const party = await this.prisma.watchParty.findUnique({ where: { id: partyId }, select: { id: true } });
    if (!party) throw new PartyNotFoundError();
    return this.prisma.watchPartyChat.create({ data: { id: randomUUID(), partyId, senderId, body, idempotencyKey } });
  }

  async listChat(partyId: string, cursor: string | undefined, limit: number): Promise<WatchChatPage> {
    const key = cursor ? decodeCursor<WatchCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.watchPartyChat.findMany({
      where: { partyId, ...(key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });
    const page = buildCursorPage(rows, limit, (c) => ({ createdAt: c.createdAt.toISOString(), id: c.id }));
    return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
  }
}
