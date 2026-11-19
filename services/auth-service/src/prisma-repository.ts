import { PrismaClient, type Prisma } from '@prisma/client';
import argon2 from 'argon2';
import type { RegisterRequest } from '@genx/shared-types';
import { DuplicateAccountError, RefreshTokenReuseError, type AuthRepository, type AuthenticatedUser, type NewSession, type RegisteredUser } from './repository.js';

const isUniqueConstraint = (error: unknown): error is { code: string } =>
  typeof error === 'object' && error !== null && 'code' in error && (error as { code: unknown }).code === 'P2002';

export class PrismaAuthRepository implements AuthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  async register(input: RegisterRequest): Promise<RegisteredUser> {
    const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    try {
      return await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
        const user = await database.user.create({
          data: { email: input.email, username: input.username, passwordCredential: { create: { passwordHash } } },
          select: { id: true, email: true, username: true }
        });
        await database.outboxEvent.create({
          data: { topic: 'identity.user.registered.v1', aggregateId: user.id, payload: { userId: user.id, email: user.email, username: user.username } }
        });
        return user;
      });
    } catch (error: unknown) {
      if (isUniqueConstraint(error)) throw new DuplicateAccountError();
      throw error;
    }
  }

  async authenticate(email: string, password: string): Promise<AuthenticatedUser | null> {
    const user = await this.prisma.user.findUnique({ where: { email }, include: { passwordCredential: true } });
    if (!user?.passwordCredential || !await argon2.verify(user.passwordCredential.passwordHash, password)) return null;
    return { id: user.id, email: user.email, username: user.username };
  }

  async createSession(session: NewSession): Promise<void> { await this.prisma.session.create({ data: session }); }

  async rotateSession(previousHash: string, next: Omit<NewSession, 'userId'>): Promise<AuthenticatedUser> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const previous = await database.session.findUnique({ where: { refreshTokenHash: previousHash }, include: { user: true } });
      if (!previous || previous.expiresAt <= new Date()) throw new RefreshTokenReuseError();
      if (previous.revokedAt) {
        await database.session.updateMany({ where: { familyId: previous.familyId, revokedAt: null }, data: { revokedAt: new Date() } });
        throw new RefreshTokenReuseError();
      }
      await database.session.update({ where: { id: previous.id }, data: { revokedAt: new Date() } });
      await database.session.create({ data: { ...next, userId: previous.userId, familyId: previous.familyId } });
      return { id: previous.user.id, email: previous.user.email, username: previous.user.username };
    });
  }

  async verifyEmail(userId: string): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      await database.user.update({ where: { id: userId }, data: { status: 'ACTIVE' } });
      await database.outboxEvent.create({ data: { topic: 'identity.user.email-verified.v1', aggregateId: userId, payload: { userId } } });
    });
  }
}
