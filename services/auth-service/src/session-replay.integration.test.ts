import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaAuthRepository } from './prisma-repository.js';
import { RefreshTokenReuseError } from './repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';

const databaseUrl = process.env.AUTH_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);

suite('refresh-token replay protection', () => {
  const email = `integration-${randomUUID()}@example.test`;
  const sessions = new SessionService(new PrismaAuthRepository(prisma!), new TokenService('a-long-development-secret-that-is-not-for-production'));
  beforeAll(async () => { await prisma!.user.create({ data: { email, username: `user${randomUUID().slice(0, 8)}`, birthDate: new Date('1990-01-01'), passwordCredential: { create: { passwordHash: '$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$bad' } } } }); });
  afterAll(async () => { await prisma!.$disconnect(); });
  it('revokes the entire family when a rotated token is replayed', async () => {
    const repository = new PrismaAuthRepository(prisma!);
    const user = await prisma!.user.findUniqueOrThrow({ where: { email } });
    const tokens = new TokenService('a-long-development-secret-that-is-not-for-production');
    const first = tokens.createRefreshToken();
    await repository.createSession({ id: randomUUID(), userId: user.id, familyId: first.familyId, refreshTokenHash: first.digest, expiresAt: first.expiresAt });
    await sessions.refresh(first.value);
    await expect(sessions.refresh(first.value)).rejects.toBeInstanceOf(RefreshTokenReuseError);
    expect(await prisma!.session.count({ where: { familyId: first.familyId, revokedAt: null } })).toBe(0);
  });
});
