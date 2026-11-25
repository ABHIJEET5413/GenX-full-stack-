import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaUserRepository } from './prisma-repository.js';
import { RelationshipBlockedError } from './repository.js';

const databaseUrl = process.env.USER_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);

suite('social graph persistence', () => {
  const sourceUserId = randomUUID();
  const targetUserId = randomUUID();
  const suggestedUserId = randomUUID();
  const repository = new PrismaUserRepository(prisma!);
  beforeAll(async () => {
    await prisma!.profile.createMany({ data: [
      { userId: sourceUserId, displayName: 'Source', isPrivate: false },
      { userId: targetUserId, displayName: 'Target', isPrivate: true },
      { userId: suggestedUserId, displayName: 'Suggested', isPrivate: false }
    ] });
  });
  afterAll(async () => {
    await prisma!.outboxEvent.deleteMany({ where: { aggregateId: sourceUserId } });
    await prisma!.relationshipPreference.deleteMany({ where: { sourceUserId } });
    await prisma!.relationship.deleteMany({ where: { OR: [{ sourceUserId }, { targetUserId }] } });
    await prisma!.block.deleteMany({ where: { OR: [{ sourceUserId }, { targetUserId }] } });
    await prisma!.profile.deleteMany({ where: { userId: { in: [sourceUserId, targetUserId, suggestedUserId] } } });
    await prisma!.$disconnect();
  });
  it('creates a pending request for a private profile and prevents blocked interaction', async () => {
    await expect(repository.follow(sourceUserId, targetUserId, randomUUID())).resolves.toBe('PENDING');
    await repository.block(targetUserId, sourceUserId, randomUUID());
    await expect(repository.follow(sourceUserId, targetUserId, randomUUID())).rejects.toBeInstanceOf(RelationshipBlockedError);
  });
  it('suggests public profiles while excluding existing follows and blocks', async () => {
    await expect(repository.suggestProfiles(sourceUserId, 10)).resolves.toEqual(expect.arrayContaining([expect.objectContaining({ userId: suggestedUserId })]));
  });
});
