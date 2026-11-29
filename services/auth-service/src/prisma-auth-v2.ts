import argon2 from 'argon2';
import { isAtLeastAge } from '@genx/shared-types';
import { Prisma, type PrismaClient, type User } from './generated/prisma/index.js';
import {
  AccountNotAnonymousError,
  AnonymousExpiredError,
  DuplicateAccountError,
  type AuthUserDto,
  type AuthenticateIdentifierResult,
  type CompleteAccountUpgradeInput,
  type NormalSignupInput,
} from './repository.js';

const NORMAL_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const DUMMY_ARGON2_HASH =
  '$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$R2VuWER1bW15SGFzaEZvclRpbWluZ1Byb3RlY3Rpb24';

const isUniqueError = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

export const toAuthUserDto = (user: User): AuthUserDto => {
  const effectiveDob = user.dob ?? user.birthDate ?? null;
  const accountType = user.accountType === 'ANONYMOUS' ? 'ANONYMOUS' : 'NORMAL';
  const isTeen = accountType === 'NORMAL' && effectiveDob ? !isAtLeastAge(effectiveDob, 18) : false;
  return {
    id: user.id,
    username: user.username,
    accountType,
    name: user.name ?? null,
    email: user.email ?? null,
    emailVerified: user.emailVerified,
    dob: effectiveDob,
    expiresAt: user.expiresAt ?? null,
    createdAt: user.createdAt,
    isTeen,
  };
};

export class PrismaAuthV2Store {
  constructor(private readonly prisma: PrismaClient) {}
  toUserDto(user: User): AuthUserDto { return toAuthUserDto(user); }

  async signupNormal(input: NormalSignupInput): Promise<AuthUserDto> {
    const username = input.username.trim().toLowerCase();
    const email = input.email.trim().toLowerCase();
    const name = input.name.trim();

    try {
      const user = await this.prisma.$transaction(async (tx) => {
        const existing = await tx.user.findFirst({
          where: {
            OR: [
              { username: { equals: username, mode: 'insensitive' } },
              { email: { equals: email, mode: 'insensitive' } },
            ],
          },
          select: { id: true },
        });
        if (existing) throw new DuplicateAccountError();

        const created = await tx.user.create({
          data: {
            name,
            username,
            dob: input.dob,
            birthDate: input.dob,
            email,
            emailVerified: false,
            accountType: 'NORMAL',
            expiresAt: null,
            status: 'ACTIVE',
            passwordCredential: {
              create: { passwordHash: input.passwordHash },
            },
          },
        });
        await this.ensureUserProfileRow(tx, created.id, name, created.username);
        return created;
      });

      return toAuthUserDto(user);
    } catch (error) {
      if (error instanceof DuplicateAccountError || isUniqueError(error)) {
        throw new DuplicateAccountError();
      }
      throw error;
    }
  }

  async createAnonymousUser(input: { username: string; expiresAt: Date }): Promise<AuthUserDto> {
    const username = input.username.trim().toLowerCase();
    try {
      const user = await this.prisma.$transaction(async (tx) => {
        const existing = await tx.user.findFirst({
          where: { username: { equals: username, mode: 'insensitive' } },
          select: { id: true },
        });
        if (existing) throw new DuplicateAccountError();

        return tx.user.create({
          data: {
            username,
            accountType: 'ANONYMOUS',
            expiresAt: input.expiresAt,
            email: null,
            emailVerified: false,
            status: 'ACTIVE',
          },
        });
      });
      return toAuthUserDto(user);
    } catch (error) {
      if (error instanceof DuplicateAccountError || isUniqueError(error)) {
        throw new DuplicateAccountError();
      }
      throw error;
    }
  }

  async authenticateIdentifier(identifier: string, password: string): Promise<AuthenticateIdentifierResult> {
    const trimmed = identifier.trim();
    if (!trimmed || !password) return { status: 'INVALID' };
    const normalized = trimmed.toLowerCase();
    const isEmailLookup = normalized.includes('@');

    const user = await this.prisma.user.findFirst({
      where: isEmailLookup
        ? { email: { equals: normalized, mode: 'insensitive' } }
        : { username: { equals: normalized, mode: 'insensitive' } },
      include: { passwordCredential: true },
    });

    const hash = user?.passwordCredential?.passwordHash ?? DUMMY_ARGON2_HASH;
    const valid = await argon2.verify(hash, password).catch(() => false);
    if (!user || !user.passwordCredential || !valid) {
      return { status: 'INVALID' };
    }
    if (user.accountType === 'ANONYMOUS' && user.expiresAt && user.expiresAt.getTime() <= Date.now()) {
      return { status: 'INVALID' };
    }
    return { status: 'OK', user: toAuthUserDto(user) };
  }

  async completeAnonymousAccount(input: CompleteAccountUpgradeInput): Promise<AuthUserDto> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const name = input.name.trim();

    try {
      const updated = await this.prisma.$transaction(async (tx) => {
        const existing = await tx.user.findUnique({ where: { id: input.userId } });
        if (!existing) throw new AnonymousExpiredError();
        if (existing.accountType !== 'ANONYMOUS') throw new AccountNotAnonymousError();
        if (!existing.expiresAt || existing.expiresAt.getTime() <= Date.now()) {
          throw new AnonymousExpiredError();
        }

        const emailOwner = await tx.user.findFirst({
          where: {
            email: { equals: normalizedEmail, mode: 'insensitive' },
            id: { not: input.userId },
          },
          select: { id: true },
        });
        if (emailOwner) throw new DuplicateAccountError();

        const upgraded = await tx.user.update({
          where: { id: input.userId },
          data: {
            name,
            dob: input.dob,
            birthDate: input.dob,
            email: normalizedEmail,
            accountType: 'NORMAL',
            expiresAt: null,
            status: 'ACTIVE',
          },
        });

        await tx.passwordCredential.upsert({
          where: { userId: input.userId },
          create: { userId: input.userId, passwordHash: input.passwordHash },
          update: { passwordHash: input.passwordHash },
        });

        await tx.session.updateMany({
          where: { userId: input.userId, revokedAt: null },
          data: { expiresAt: new Date(Date.now() + NORMAL_SESSION_TTL_MS) },
        });

        await this.ensureUserProfileRow(tx, upgraded.id, name, upgraded.username);

        return upgraded;
      });

      return toAuthUserDto(updated);
    } catch (error) {
      if (
        error instanceof AnonymousExpiredError ||
        error instanceof AccountNotAnonymousError ||
        error instanceof DuplicateAccountError
      ) {
        throw error;
      }
      if (isUniqueError(error)) {
        throw new DuplicateAccountError();
      }
      throw error;
    }
  }

  async findUserById(userId: string): Promise<AuthUserDto | null> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return user ? toAuthUserDto(user) : null;
  }

  async revokeSessionByRefreshHash(refreshTokenHash: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { refreshTokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async deleteExpiredAnonymousUsers(now = new Date()): Promise<{ deletedCount: number; deletedUserIds: string[] }> {
    const expired = await this.prisma.user.findMany({
      where: { accountType: 'ANONYMOUS', expiresAt: { lte: now } },
      select: { id: true },
    });
    if (expired.length === 0) return { deletedCount: 0, deletedUserIds: [] };
    const ids = expired.map((u) => u.id);
    const deleted = await this.prisma.user.deleteMany({
      where: { id: { in: ids }, accountType: 'ANONYMOUS' },
    });
    return { deletedCount: deleted.count, deletedUserIds: ids };
  }

  private async ensureUserProfileRow(
    tx: { $queryRawUnsafe?: PrismaClient['$queryRawUnsafe']; $executeRawUnsafe?: PrismaClient['$executeRawUnsafe'] },
    userId: string,
    displayName: string,
    username: string,
  ): Promise<void> {
    if (typeof tx.$queryRawUnsafe !== 'function' || typeof tx.$executeRawUnsafe !== 'function') return;
    const regs = await tx.$queryRawUnsafe<Array<{ profileTbl: string | null }>>(
      `SELECT COALESCE(
         CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
         CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END
       ) AS "profileTbl"`,
    );
    const profileTbl = regs[0]?.profileTbl;
    if (!profileTbl) return;
    await tx.$executeRawUnsafe(
      `INSERT INTO ${profileTbl} ("userId", "displayName", "isPrivate", "createdAt", "updatedAt")
       VALUES ($1::uuid, $2, false, NOW(), NOW())
       ON CONFLICT ("userId") DO NOTHING`,
      userId,
      displayName.trim() || username,
    );
  }
}