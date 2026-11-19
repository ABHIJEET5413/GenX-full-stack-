import { PrismaClient, type Prisma } from '@prisma/client';
import type { UserRepository, ProfileUpdate, Profile, RelationshipStatus, RelationshipPage, RelationshipPreference } from './repository.js';
import { RelationshipBlockedError } from './repository.js';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}
  async isReady(): Promise<boolean> { try { await this.prisma.$queryRaw`SELECT 1`; return true; } catch { return false; } }
  async updateProfile(userId: string, input: ProfileUpdate): Promise<void> {
    const profile = { displayName: input.displayName, bio: input.bio ?? null, isPrivate: input.isPrivate };
    await this.prisma.profile.upsert({ where: { userId }, create: { userId, ...profile }, update: profile });
  }
  async getProfile(userId: string): Promise<Profile | null> {
    return this.prisma.profile.findUnique({ where: { userId }, select: { userId: true, displayName: true, bio: true, isPrivate: true } });
  }
  async getProfileForViewer(viewerUserId: string, targetUserId: string): Promise<Profile | null> {
    const profile = await this.getProfile(targetUserId);
    if (!profile) return null;
    const blocked = await this.prisma.block.findFirst({ where: { OR: [{ sourceUserId: viewerUserId, targetUserId }, { sourceUserId: targetUserId, targetUserId: viewerUserId }] } });
    if (blocked) return null;
    if (!profile.isPrivate || viewerUserId === targetUserId) return profile;
    const follows = await this.prisma.relationship.findUnique({ where: { sourceUserId_targetUserId: { sourceUserId: viewerUserId, targetUserId } }, select: { status: true } });
    return follows?.status === 'FOLLOWING' ? profile : null;
  }
  async follow(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<RelationshipStatus> {
    if (sourceUserId === targetUserId) throw new RelationshipBlockedError();
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const blocked = await database.block.findFirst({ where: { OR: [{ sourceUserId, targetUserId }, { sourceUserId: targetUserId, targetUserId: sourceUserId }] } });
      if (blocked) throw new RelationshipBlockedError();
      const target = await database.profile.findUnique({ where: { userId: targetUserId }, select: { isPrivate: true } });
      const status: RelationshipStatus = target?.isPrivate ? 'PENDING' : 'FOLLOWING';
      await database.relationship.upsert({ where: { sourceUserId_targetUserId: { sourceUserId, targetUserId } }, create: { sourceUserId, targetUserId, status }, update: {} });
      await database.outboxEvent.create({ data: { topic: `social.relationship.${status.toLowerCase()}.v1`, aggregateId: sourceUserId, payload: { sourceUserId, targetUserId, idempotencyKey } } });
      return status;
    });
  }
  async block(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      await database.block.upsert({ where: { sourceUserId_targetUserId: { sourceUserId, targetUserId } }, create: { sourceUserId, targetUserId }, update: {} });
      await database.relationship.deleteMany({ where: { OR: [{ sourceUserId, targetUserId }, { sourceUserId: targetUserId, targetUserId: sourceUserId }] } });
      await database.outboxEvent.create({ data: { topic: 'social.user.blocked.v1', aggregateId: sourceUserId, payload: { sourceUserId, targetUserId, idempotencyKey } } });
    });
  }
  async listFollowers(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.relationship.findMany({ where: { targetUserId: userId, status: 'FOLLOWING', ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, sourceUserId: { lt: key.userId } }] } : {}) }, orderBy: [{ createdAt: 'desc' }, { sourceUserId: 'desc' }], take: limit + 1 });
    return this.page(rows.map((row) => ({ userId: row.sourceUserId, status: row.status as RelationshipStatus, createdAt: row.createdAt })), limit);
  }
  async listFollowing(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.relationship.findMany({ where: { sourceUserId: userId, status: 'FOLLOWING', ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, targetUserId: { lt: key.userId } }] } : {}) }, orderBy: [{ createdAt: 'desc' }, { targetUserId: 'desc' }], take: limit + 1 });
    return this.page(rows.map((row) => ({ userId: row.targetUserId, status: row.status as RelationshipStatus, createdAt: row.createdAt })), limit);
  }
  async setPreference(sourceUserId: string, targetUserId: string, preference: RelationshipPreference, idempotencyKey: string): Promise<void> {
    if (sourceUserId === targetUserId) throw new RelationshipBlockedError();
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const blocked = await database.block.findFirst({ where: { OR: [{ sourceUserId, targetUserId }, { sourceUserId: targetUserId, targetUserId: sourceUserId }] } });
      if (blocked) throw new RelationshipBlockedError();
      await database.relationshipPreference.upsert({ where: { sourceUserId_targetUserId_preference: { sourceUserId, targetUserId, preference } }, create: { sourceUserId, targetUserId, preference }, update: {} });
      await database.outboxEvent.create({ data: { topic: `social.relationship.preference.${preference.toLowerCase()}.v1`, aggregateId: sourceUserId, payload: { sourceUserId, targetUserId, preference, idempotencyKey } } });
    });
  }
  private page(items: { userId: string; status: RelationshipStatus; createdAt: Date }[], limit: number): RelationshipPage {
    const page = items.slice(0, limit); const last = page.at(-1);
    return { items: page, ...(items.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.userId])).toString('base64url') } : {}) };
  }
  private decodeCursor(cursor: string): { createdAt: Date; userId: string } {
    try { const [timestamp, userId] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[]; if (typeof timestamp !== 'string' || typeof userId !== 'string') throw new Error(); const createdAt = new Date(timestamp); if (Number.isNaN(createdAt.valueOf())) throw new Error(); return { createdAt, userId }; } catch { throw new Error('INVALID_CURSOR'); }
  }
}
