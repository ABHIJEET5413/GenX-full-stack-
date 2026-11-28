import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import argon2 from 'argon2';
import type { RegisterRequest } from '@genx/shared-types';
import { PrismaAuthV2Store } from './prisma-auth-v2.js';
import { checkUsernameAvailableTx, getUsernameChangeQuotaTx, updateUsernameAndNameTx } from './username-service.js';
import {
  DuplicateAccountError,
  RefreshTokenReuseError,
  type AuthRepository,
  type AuthUserDto,
  type AuthenticatedUser,
  type AuthenticateIdentifierResult,
  type CompleteAccountUpgradeInput,
  type DeviceSession,
  type LoginAlertInput,
  type NewSession,
  type NormalSignupInput,
  type RegisteredUser,
  type SessionValidationResult,
  type UsernameAvailabilityResult,
  type UsernameChangeQuota,
} from './repository.js';

const SLIDING_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const DUMMY_ARGON2_HASH =
  '$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$R2VuWER1bW15SGFzaEZvclRpbWluZ1Byb3RlY3Rpb24';

const isUniqueConstraint = (error: unknown): error is { code: string } =>
  typeof error === 'object' && error !== null && 'code' in error && (error as { code: unknown }).code === 'P2002';

const age = (birthDate: Date, now = new Date()): number => {
  let years = now.getUTCFullYear() - birthDate.getUTCFullYear();
  if (now.getUTCMonth() < birthDate.getUTCMonth() || (now.getUTCMonth() === birthDate.getUTCMonth() && now.getUTCDate() < birthDate.getUTCDate())) years -= 1;
  return years;
};

const toAuthenticatedUser = (user: {
  id: string;
  email: string | null;
  username: string;
  birthDate: Date | null;
  dob?: Date | null;
  accountType?: 'ANONYMOUS' | 'NORMAL';
  expiresAt?: Date | null;
}): AuthenticatedUser => {
  const effectiveBirthDate = user.dob ?? user.birthDate;
  const accountType = user.accountType ?? 'NORMAL';
  return {
    id: user.id,
    email: user.email ?? '',
    username: user.username,
    isTeen: accountType === 'NORMAL' && effectiveBirthDate ? age(effectiveBirthDate) < 18 : false,
    accountType,
    expiresAt: accountType === 'ANONYMOUS' ? (user.expiresAt ?? null) : null,
  };
};

export class PrismaAuthRepository implements AuthRepository {
  private readonly v2: PrismaAuthV2Store;

  constructor(private readonly prisma: PrismaClient) {
    this.v2 = new PrismaAuthV2Store(prisma);
  }

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  async register(input: RegisterRequest): Promise<RegisteredUser> {
    const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    try {
      return await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
        const user = await database.user.create({
          data: { email: input.email, username: input.username, birthDate: input.dateOfBirth, passwordCredential: { create: { passwordHash } } },
          select: { id: true, email: true, username: true, birthDate: true }
        });
        await database.outboxEvent.create({
          data: { topic: 'identity.user.registered.v1', aggregateId: user.id, payload: { userId: user.id, email: user.email, username: user.username } }
        });
        return toAuthenticatedUser(user);
      });
    } catch (error: unknown) {
      if (isUniqueConstraint(error)) throw new DuplicateAccountError();
      throw error;
    }
  }

  async authenticate(email: string, password: string): Promise<AuthenticatedUser | null> {
    const user = await this.prisma.user.findUnique({ where: { email: email.trim().toLowerCase() }, include: { passwordCredential: true } });
    const hash = user?.passwordHash ?? user?.passwordCredential?.passwordHash;
    if (!user || user.accountType === 'ANONYMOUS' || !hash || !await argon2.verify(hash, password)) return null;
    return toAuthenticatedUser(user);
  }

  async createSession(session: NewSession): Promise<void> {
    await this.prisma.session.create({
      data: {
        id: session.id,
        userId: session.userId,
        familyId: session.familyId,
        refreshTokenHash: session.refreshTokenHash,
        expiresAt: session.expiresAt,
        lastActiveAt: session.lastActiveAt ?? new Date(),
        userAgent: session.userAgent ?? null,
        ip: session.ip ?? null,
      },
    });
  }

  async rotateSession(previousHash: string, next: Omit<NewSession, 'userId'>): Promise<AuthenticatedUser> {
    const result = await this.prisma.$transaction(async (database: Prisma.TransactionClient): Promise<AuthenticatedUser | 'REUSED'> => {
      const previous = await database.session.findUnique({ where: { refreshTokenHash: previousHash }, include: { user: true } });
      if (!previous) throw new RefreshTokenReuseError();
      const now = Date.now();
      const inactiveExpired = previous.user.accountType !== 'ANONYMOUS' && now >= previous.lastActiveAt.getTime() + SLIDING_TTL_MS;
      if (previous.expiresAt.getTime() <= now || inactiveExpired) throw new RefreshTokenReuseError();
      if (previous.revokedAt) {
        await database.session.updateMany({ where: { familyId: previous.familyId, revokedAt: null }, data: { revokedAt: new Date() } });
        return 'REUSED';
      }
      await database.session.update({ where: { id: previous.id }, data: { revokedAt: new Date() } });
      await database.session.create({
        data: {
          ...next,
          userId: previous.userId,
          familyId: previous.familyId,
          lastActiveAt: next.lastActiveAt ?? new Date(),
          userAgent: next.userAgent ?? previous.userAgent ?? null,
          ip: next.ip ?? previous.ip ?? null,
        },
      });
      return toAuthenticatedUser(previous.user);
    });
    if (result === 'REUSED') throw new RefreshTokenReuseError();
    return result;
  }

  async listSessions(userId: string): Promise<DeviceSession[]> {
    const cutoff = new Date(Date.now() - SLIDING_TTL_MS);
    return this.prisma.session.findMany({
      where: {
        userId,
        revokedAt: null,
        lastActiveAt: { gt: cutoff },
      },
      orderBy: [{ lastActiveAt: 'desc' }, { createdAt: 'desc' }],
      select: { id: true, userAgent: true, ip: true, createdAt: true, lastActiveAt: true, expiresAt: true, revokedAt: true },
    });
  }

  async revokeSession(userId: string, sessionId: string): Promise<boolean> {
    const result = await this.prisma.session.updateMany({ where: { id: sessionId, userId, revokedAt: null }, data: { revokedAt: new Date() } });
    return result.count === 1;
  }

  async revokeSessionById(sessionId: string): Promise<void> {
    await this.prisma.session.updateMany({ where: { id: sessionId, revokedAt: null }, data: { revokedAt: new Date() } });
  }

  async revokeAllSessions(userId: string, exceptSessionId?: string): Promise<number> {
    const res = await this.prisma.session.updateMany({
      where: { userId, revokedAt: null, ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}) },
      data: { revokedAt: new Date() },
    });
    return res.count;
  }

  async validateAndTouchSession(
    sessionId: string,
    meta: { ip?: string | undefined; userAgent?: string | undefined; now?: Date | undefined; touchThrottleMs?: number | undefined },
  ): Promise<SessionValidationResult> {
    const now = meta.now ?? new Date();
    const throttleMs = meta.touchThrottleMs ?? 10 * 60 * 1000;
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });
    if (!session || session.revokedAt) {
      return { status: 'EXPIRED', reason: 'SESSION_EXPIRED' };
    }
    if (session.user.accountType === 'ANONYMOUS') {
      if (!session.user.expiresAt || session.user.expiresAt.getTime() <= now.getTime()) {
        return { status: 'EXPIRED', reason: 'ANONYMOUS_EXPIRED' };
      }
      return {
        status: 'VALID',
        sessionId: session.id,
        user: this.v2.toUserDto(session.user),
        lastActiveAt: session.lastActiveAt,
        expiresAt: session.user.expiresAt,
        refreshTokenHash: session.refreshTokenHash,
      };
    }

    const inactiveDeadline = session.lastActiveAt.getTime() + SLIDING_TTL_MS;
    if (now.getTime() >= inactiveDeadline) {
      return { status: 'EXPIRED', reason: 'SESSION_EXPIRED' };
    }

    let effectiveLastActive = session.lastActiveAt;
    let effectiveExpires = session.expiresAt;
    if (now.getTime() - session.lastActiveAt.getTime() >= throttleMs) {
      effectiveLastActive = now;
      effectiveExpires = new Date(now.getTime() + SLIDING_TTL_MS);
      await this.prisma.$transaction([
        this.prisma.session.updateMany({
          where: { id: session.id, revokedAt: null },
          data: {
            lastActiveAt: effectiveLastActive,
            expiresAt: effectiveExpires,
            ...(meta.userAgent ? { userAgent: meta.userAgent } : {}),
            ...(meta.ip ? { ip: meta.ip } : {}),
          },
        }),
        this.prisma.user.updateMany({
          where: { id: session.userId },
          data: { lastActiveAt: effectiveLastActive },
        }),
      ]);
    }
    return {
      status: 'VALID',
      sessionId: session.id,
      user: this.v2.toUserDto(session.user),
      lastActiveAt: effectiveLastActive,
      expiresAt: effectiveExpires,
      refreshTokenHash: session.refreshTokenHash,
    };
  }

  async changePassword(userId: string, currentPassword: string, newPasswordHash: string, currentSessionId?: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { passwordCredential: true },
    });
    const existingHash = user?.passwordCredential?.passwordHash ?? user?.passwordHash ?? DUMMY_ARGON2_HASH;
    const valid = await argon2.verify(existingHash, currentPassword).catch(() => false);
    if (!user || user.accountType === 'ANONYMOUS' || !valid) return false;
    await this.prisma.$transaction([
      this.prisma.passwordCredential.upsert({
        where: { userId },
        create: { userId, passwordHash: newPasswordHash },
        update: { passwordHash: newPasswordHash },
      }),
      this.prisma.user.update({ where: { id: userId }, data: { passwordHash: null } }),
      this.prisma.session.updateMany({
        where: { userId, revokedAt: null, ...(currentSessionId ? { id: { not: currentSessionId } } : {}) },
        data: { revokedAt: new Date() },
      }),
    ]);
    return true;
  }

  async deleteExpiredOrRevokedSessions(now = new Date()): Promise<number> {
    const sevenDaysAgo = new Date(now.getTime() - SLIDING_TTL_MS);
    const res = await this.prisma.session.deleteMany({
      where: {
        OR: [{ revokedAt: { lte: sevenDaysAgo } }, { expiresAt: { lte: sevenDaysAgo } }],
      },
    });
    return res.count;
  }

  async saveTotpSecret(userId: string, encryptedSecret: string): Promise<void> {
    await this.prisma.totpCredential.upsert({ where: { userId }, create: { userId, encryptedSecret }, update: { encryptedSecret, verifiedAt: null } });
  }

  async getTotpSecret(userId: string): Promise<{ encryptedSecret: string; verified: boolean } | null> {
    const value = await this.prisma.totpCredential.findUnique({ where: { userId }, select: { encryptedSecret: true, verifiedAt: true } });
    return value ? { encryptedSecret: value.encryptedSecret, verified: value.verifiedAt !== null } : null;
  }

  async verifyTotp(userId: string): Promise<void> {
    await this.prisma.totpCredential.update({ where: { userId }, data: { verifiedAt: new Date() } });
  }

  async recordLoginAlert(input: LoginAlertInput): Promise<void> {
    await this.prisma.outboxEvent.create({
      data: {
        topic: 'identity.login.alert.v1',
        aggregateId: input.userId,
        payload: {
          userId: input.userId,
          sessionId: input.sessionId,
          ...(input.method ? { method: input.method } : {}),
          ...(input.userAgent ? { userAgent: input.userAgent } : {})
        }
      }
    });
  }

  signupNormal(input: NormalSignupInput): Promise<AuthUserDto> { return this.v2.signupNormal(input); }
  createAnonymousUser(input: { username: string; expiresAt: Date }): Promise<AuthUserDto> { return this.v2.createAnonymousUser(input); }
  authenticateIdentifier(identifier: string, password: string): Promise<AuthenticateIdentifierResult> {
    return this.v2.authenticateIdentifier(identifier, password);
  }
  completeAnonymousAccount(input: CompleteAccountUpgradeInput): Promise<AuthUserDto> {
    return this.v2.completeAnonymousAccount(input);
  }
  findUserById(userId: string): Promise<AuthUserDto | null> { return this.v2.findUserById(userId); }
  revokeSessionByRefreshHash(refreshTokenHash: string): Promise<void> { return this.v2.revokeSessionByRefreshHash(refreshTokenHash); }
  deleteExpiredAnonymousUsers(now?: Date): Promise<{ deletedCount: number; deletedUserIds: string[] }> {
    return this.v2.deleteExpiredAnonymousUsers(now);
  }
  checkUsernameAvailable(rawUsername: string, viewerUserId?: string): Promise<UsernameAvailabilityResult> {
    return checkUsernameAvailableTx(this.prisma, rawUsername, viewerUserId);
  }
  getUsernameChangeQuota(userId: string): Promise<UsernameChangeQuota> {
    return getUsernameChangeQuotaTx(this.prisma, userId);
  }
  updateUsernameAndName(userId: string, name: string, username: string) {
    return updateUsernameAndNameTx(this.prisma, userId, name, username);
  }
}
