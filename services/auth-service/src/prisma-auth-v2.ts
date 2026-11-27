import { randomUUID } from 'node:crypto';
import argon2 from 'argon2';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import {
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  verifyOtpCodeHash,
} from './otp.js';
import {
  AccountNotAnonymousError,
  AnonymousExpiredError,
  DobRequiredError,
  DuplicateAccountError,
  InvalidOtpError,
  OtpExpiredError,
  OtpMaxAttemptsError,
  OtpResendCooldownError,
  type AuthUserDto,
  type AuthenticateIdentifierResult,
  type CompleteAccountUpgradeInput,
  type GoogleAuthRepoInput,
  type GoogleAuthRepoResult,
  type NormalSignupInput,
} from './repository.js';

const isUniqueConstraint = (error: unknown): error is { code: string } =>
  typeof error === 'object' && error !== null && 'code' in error && (error as { code: unknown }).code === 'P2002';

export const computeAge = (birthDate: Date, now = new Date()): number => {
  let years = now.getUTCFullYear() - birthDate.getUTCFullYear();
  if (
    now.getUTCMonth() < birthDate.getUTCMonth() ||
    (now.getUTCMonth() === birthDate.getUTCMonth() && now.getUTCDate() < birthDate.getUTCDate())
  ) {
    years -= 1;
  }
  return years;
};

type UserRow = {
  id: string;
  username: string;
  accountType: 'ANONYMOUS' | 'NORMAL';
  name: string | null;
  email: string | null;
  emailVerified: boolean;
  dob: Date | null;
  birthDate: Date | null;
  googleId: string | null;
  expiresAt: Date | null;
  createdAt: Date;
};

export const userSelectV2 = {
  id: true,
  username: true,
  accountType: true,
  name: true,
  email: true,
  emailVerified: true,
  dob: true,
  birthDate: true,
  googleId: true,
  expiresAt: true,
  createdAt: true,
} as const;

export const toAuthUserDto = (user: UserRow): AuthUserDto => {
  const effectiveDob = user.dob ?? user.birthDate ?? null;
  const accountType = user.accountType;
  return {
    id: user.id,
    username: user.username,
    accountType,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    dob: effectiveDob,
    googleLinked: Boolean(user.googleId),
    needsOnboarding: accountType === 'NORMAL' && !effectiveDob,
    expiresAt: accountType === 'ANONYMOUS' ? user.expiresAt : null,
    createdAt: user.createdAt,
    isTeen: accountType === 'NORMAL' && effectiveDob ? computeAge(effectiveDob) < 18 : false,
  };
};

const generatedGoogleUsername = (): string => `user_${randomUUID().replaceAll('-', '').slice(0, 12)}`;

export class PrismaAuthV2Store {
  constructor(private readonly prisma: PrismaClient) {}

  async signupNormal(input: NormalSignupInput): Promise<AuthUserDto> {
    const email = input.email.trim().toLowerCase();
    const username = input.username.trim().toLowerCase();
    try {
      return await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
        const user = await db.user.create({
          data: {
            accountType: 'NORMAL',
            name: input.name.trim(),
            username,
            dob: input.dob,
            birthDate: input.dob,
            email,
            emailVerified: false,
            passwordHash: input.passwordHash,
            expiresAt: null,
            status: 'PENDING_VERIFICATION',
          },
          select: userSelectV2,
        });
        await db.emailOtp.create({
          data: { userId: user.id, codeHash: input.otpCodeHash, expiresAt: input.otpExpiresAt, attempts: 0 },
        });
        await db.outboxEvent.create({
          data: {
            topic: 'identity.user.registered.v1',
            aggregateId: user.id,
            payload: { userId: user.id, email: user.email, username: user.username, accountType: 'NORMAL' },
          },
        });
        return toAuthUserDto(user);
      });
    } catch (error: unknown) {
      if (isUniqueConstraint(error)) throw new DuplicateAccountError();
      throw error;
    }
  }

  async verifyEmailOtp(input: { email?: string; userId?: string; code: string }): Promise<AuthUserDto> {
    const user = input.userId
      ? await this.prisma.user.findUnique({ where: { id: input.userId }, select: userSelectV2 })
      : input.email
        ? await this.prisma.user.findUnique({ where: { email: input.email.trim().toLowerCase() }, select: userSelectV2 })
        : null;
    if (!user) throw new InvalidOtpError();

    const otp = await this.prisma.emailOtp.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
    if (!otp || otp.expiresAt <= new Date()) throw new OtpExpiredError();
    if (otp.attempts >= OTP_MAX_ATTEMPTS) throw new OtpMaxAttemptsError();

    const valid = await verifyOtpCodeHash(otp.codeHash, input.code);
    if (!valid) {
      const updated = await this.prisma.emailOtp.update({
        where: { id: otp.id },
        data: { attempts: { increment: 1 } },
        select: { attempts: true },
      });
      if (updated.attempts >= OTP_MAX_ATTEMPTS) throw new OtpMaxAttemptsError();
      throw new InvalidOtpError();
    }

    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const updatedUser = await db.user.update({
        where: { id: user.id },
        data: { emailVerified: true, status: 'ACTIVE' },
        select: userSelectV2,
      });
      await db.emailOtp.deleteMany({ where: { userId: user.id } });
      await db.outboxEvent.create({
        data: { topic: 'identity.user.email-verified.v1', aggregateId: user.id, payload: { userId: user.id } },
      });
      return toAuthUserDto(updatedUser);
    });
  }

  async resendEmailOtp(input: {
    email?: string;
    userId?: string;
    otpCodeHash: string;
    otpExpiresAt: Date;
  }): Promise<{ email: string } | null> {
    if (input.userId) {
      const targetEmail = input.email?.trim().toLowerCase();
      if (!targetEmail) return null;
      const user = await this.prisma.user.findUnique({
        where: { id: input.userId },
        select: { id: true, accountType: true, expiresAt: true },
      });
      if (!user || user.accountType !== 'ANONYMOUS') throw new AccountNotAnonymousError();
      if (user.expiresAt && user.expiresAt <= new Date()) throw new AnonymousExpiredError();
      const conflict = await this.prisma.user.findFirst({
        where: { email: targetEmail, id: { not: user.id } },
        select: { id: true },
      });
      if (conflict) throw new DuplicateAccountError();
      await this.enforceCooldownAndReplaceOtp(user.id, input.otpCodeHash, input.otpExpiresAt);
      return { email: targetEmail };
    }

    const email = input.email?.trim().toLowerCase();
    if (!email) return null;
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, emailVerified: true, accountType: true },
    });
    if (!user || user.accountType !== 'NORMAL' || user.emailVerified) return null;
    await this.enforceCooldownAndReplaceOtp(user.id, input.otpCodeHash, input.otpExpiresAt);
    return { email };
  }

  private async enforceCooldownAndReplaceOtp(userId: string, codeHash: string, expiresAt: Date): Promise<void> {
    const latest = await this.prisma.emailOtp.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });
    if (latest) {
      const elapsedMs = Date.now() - latest.createdAt.getTime();
      if (elapsedMs < OTP_RESEND_COOLDOWN_MS) {
        throw new OtpResendCooldownError(Math.max(1, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsedMs) / 1000)));
      }
    }
    await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      await db.emailOtp.deleteMany({ where: { userId } });
      await db.emailOtp.create({ data: { userId, codeHash, expiresAt, attempts: 0 } });
    });
  }

  async createAnonymousUser(input: { username: string; expiresAt: Date }): Promise<AuthUserDto> {
    const username = input.username.trim().toLowerCase();
    try {
      const user = await this.prisma.user.create({
        data: {
          accountType: 'ANONYMOUS',
          username,
          email: null,
          emailVerified: false,
          dob: null,
          birthDate: null,
          passwordHash: null,
          googleId: null,
          expiresAt: input.expiresAt,
          status: 'ACTIVE',
        },
        select: userSelectV2,
      });
      return toAuthUserDto(user);
    } catch (error: unknown) {
      if (isUniqueConstraint(error)) throw new DuplicateAccountError();
      throw error;
    }
  }

  async authenticateIdentifier(identifier: string, password: string): Promise<AuthenticateIdentifierResult> {
    const trimmed = identifier.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: trimmed.includes('@') ? { email: trimmed } : { username: trimmed },
      select: { ...userSelectV2, passwordHash: true, passwordCredential: { select: { passwordHash: true } } },
    });
    if (!user || user.accountType === 'ANONYMOUS') return { status: 'INVALID' };
    const storedHash = user.passwordHash ?? user.passwordCredential?.passwordHash;
    if (!storedHash || !(await argon2.verify(storedHash, password))) return { status: 'INVALID' };
    if (!user.emailVerified) {
      return { status: 'EMAIL_NOT_VERIFIED', userId: user.id, email: user.email ?? '' };
    }
    return { status: 'OK', user: toAuthUserDto(user) };
  }

  async verifyAndUpgradeGoogle(input: GoogleAuthRepoInput): Promise<GoogleAuthRepoResult> {
    const email = input.email.trim().toLowerCase();
    try {
      return await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
        if (input.currentUserId) {
          const anon = await db.user.findUnique({ where: { id: input.currentUserId }, select: userSelectV2 });
          if (anon && anon.accountType === 'ANONYMOUS') {
            if (anon.expiresAt && anon.expiresAt <= new Date()) throw new AnonymousExpiredError();
            if (!input.dob) throw new DobRequiredError(input.name ?? anon.name ?? undefined);
            const conflict = await db.user.findFirst({
              where: { id: { not: anon.id }, OR: [{ googleId: input.googleId }, { email }] },
              select: { id: true },
            });
            if (conflict) throw new DuplicateAccountError();
            const resolvedName = (input.name ?? anon.name ?? email.split('@')[0] ?? 'GenX User').trim();
            const upgraded = await db.user.update({
              where: { id: anon.id },
              data: {
                accountType: 'NORMAL',
                email,
                emailVerified: true,
                googleId: input.googleId,
                name: resolvedName,
                dob: input.dob,
                birthDate: input.dob,
                expiresAt: null,
                status: 'ACTIVE',
              },
              select: userSelectV2,
            });
            await db.emailOtp.deleteMany({ where: { userId: anon.id } });
            await db.outboxEvent.create({
              data: { topic: 'identity.user.upgraded.v1', aggregateId: anon.id, payload: { userId: anon.id, method: 'GOOGLE' } },
            });
            return { user: toAuthUserDto(upgraded), upgraded: true, needsOnboarding: false };
          }
        }

        const byGoogle = await db.user.findUnique({ where: { googleId: input.googleId }, select: userSelectV2 });
        if (byGoogle) {
          const dto = toAuthUserDto(byGoogle);
          return { user: dto, upgraded: false, needsOnboarding: dto.needsOnboarding };
        }

        const byEmail = await db.user.findUnique({ where: { email }, select: userSelectV2 });
        if (byEmail && input.emailVerified) {
          const linked = await db.user.update({
            where: { id: byEmail.id },
            data: {
              googleId: input.googleId,
              emailVerified: true,
              status: 'ACTIVE',
              ...(byEmail.name ? {} : input.name ? { name: input.name } : {}),
            },
            select: userSelectV2,
          });
          const dto = toAuthUserDto(linked);
          return { user: dto, upgraded: false, needsOnboarding: dto.needsOnboarding };
        }

        const created = await db.user.create({
          data: {
            accountType: 'NORMAL',
            username: generatedGoogleUsername(),
            email,
            emailVerified: true,
            googleId: input.googleId,
            name: input.name ?? null,
            dob: input.dob ?? null,
            birthDate: input.dob ?? null,
            expiresAt: null,
            status: 'ACTIVE',
          },
          select: userSelectV2,
        });
        await db.outboxEvent.create({
          data: {
            topic: 'identity.user.registered.v1',
            aggregateId: created.id,
            payload: { userId: created.id, email: created.email, username: created.username, accountType: 'NORMAL' },
          },
        });
        const dto = toAuthUserDto(created);
        return { user: dto, upgraded: false, needsOnboarding: dto.needsOnboarding };
      });
    } catch (error: unknown) {
      if (isUniqueConstraint(error)) throw new DuplicateAccountError();
      throw error;
    }
  }

  async completeGoogleOnboarding(input: { userId: string; username: string; dob: Date; name?: string }): Promise<AuthUserDto> {
    try {
      const updated = await this.prisma.user.update({
        where: { id: input.userId },
        data: {
          username: input.username.trim().toLowerCase(),
          dob: input.dob,
          birthDate: input.dob,
          ...(input.name ? { name: input.name.trim() } : {}),
        },
        select: userSelectV2,
      });
      return toAuthUserDto(updated);
    } catch (error: unknown) {
      if (isUniqueConstraint(error)) throw new DuplicateAccountError();
      throw error;
    }
  }

  async issueCompleteAccountOtp(input: { userId: string; email: string; otpCodeHash: string; otpExpiresAt: Date }): Promise<void> {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { id: input.userId },
      select: { id: true, accountType: true, expiresAt: true },
    });
    if (!user || user.accountType !== 'ANONYMOUS') throw new AccountNotAnonymousError();
    if (user.expiresAt && user.expiresAt <= new Date()) throw new AnonymousExpiredError();

    const conflict = await this.prisma.user.findFirst({
      where: { email, id: { not: user.id } },
      select: { id: true },
    });
    if (conflict) throw new DuplicateAccountError();

    await this.enforceCooldownAndReplaceOtp(user.id, input.otpCodeHash, input.otpExpiresAt);
  }

  async completeAnonymousAccount(input: CompleteAccountUpgradeInput): Promise<AuthUserDto> {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { id: input.userId }, select: userSelectV2 });
    if (!user || user.accountType !== 'ANONYMOUS') throw new AccountNotAnonymousError();
    if (user.expiresAt && user.expiresAt <= new Date()) throw new AnonymousExpiredError();

    const otp = await this.prisma.emailOtp.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
    if (!otp || otp.expiresAt <= new Date()) throw new OtpExpiredError();
    if (otp.attempts >= OTP_MAX_ATTEMPTS) throw new OtpMaxAttemptsError();

    const valid = await verifyOtpCodeHash(otp.codeHash, input.otpCode, email);
    if (!valid) {
      const updated = await this.prisma.emailOtp.update({
        where: { id: otp.id },
        data: { attempts: { increment: 1 } },
        select: { attempts: true },
      });
      if (updated.attempts >= OTP_MAX_ATTEMPTS) throw new OtpMaxAttemptsError();
      throw new InvalidOtpError();
    }

    try {
      return await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
        const current = await db.user.findUnique({ where: { id: input.userId }, select: userSelectV2 });
        if (!current || current.accountType !== 'ANONYMOUS') throw new AccountNotAnonymousError();
        if (current.expiresAt && current.expiresAt <= new Date()) throw new AnonymousExpiredError();

        const upgraded = await db.user.update({
          where: { id: input.userId },
          data: {
            accountType: 'NORMAL',
            emailVerified: true,
            expiresAt: null,
            name: input.name.trim(),
            dob: input.dob,
            birthDate: input.dob,
            email,
            passwordHash: input.passwordHash,
            status: 'ACTIVE',
          },
          select: userSelectV2,
        });
        await db.emailOtp.deleteMany({ where: { userId: input.userId } });
        await db.session.updateMany({
          where: { userId: input.userId, revokedAt: null },
          data: { expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
        });
        await db.outboxEvent.create({
          data: {
            topic: 'identity.user.upgraded.v1',
            aggregateId: upgraded.id,
            payload: { userId: upgraded.id, email: upgraded.email, username: upgraded.username, method: 'EMAIL_OTP' },
          },
        });
        return toAuthUserDto(upgraded);
      });
    } catch (error: unknown) {
      if (isUniqueConstraint(error)) throw new DuplicateAccountError();
      throw error;
    }
  }

  async findUserById(userId: string): Promise<AuthUserDto | null> {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: userSelectV2 });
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
      where: { accountType: 'ANONYMOUS', expiresAt: { lt: now } },
      select: { id: true },
      take: 500,
    });
    if (expired.length === 0) return { deletedCount: 0, deletedUserIds: [] };
    const deletedUserIds = expired.map((row) => row.id);
    const deletedCount = await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      await db.outboxEvent.deleteMany({
        where: { aggregateId: { in: deletedUserIds } },
      });
      const result = await db.user.deleteMany({
        where: { id: { in: deletedUserIds }, accountType: 'ANONYMOUS', expiresAt: { lt: now } },
      });
      return result.count;
    });
    return { deletedCount, deletedUserIds };
  }
}
