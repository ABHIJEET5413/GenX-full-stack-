import { randomUUID } from 'node:crypto';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import argon2 from 'argon2';
import type { RegisterRequest } from '@genx/shared-types';
import { PrismaAuthV2Store } from './prisma-auth-v2.js';
import {
  DuplicateAccountError,
  DuplicatePasskeyError,
  InvalidPasskeyChallengeError,
  RefreshTokenReuseError,
  type AuthRepository,
  type AuthUserDto,
  type AuthenticatedUser,
  type AuthenticateIdentifierResult,
  type CompleteAccountUpgradeInput,
  type DeviceSession,
  type GoogleAuthRepoInput,
  type GoogleAuthRepoResult,
  type LoginAlertInput,
  type NewSession,
  type NormalSignupInput,
  type OAuthAccountInput,
  type PasskeyChallengeInput,
  type PasskeyCredentialRecord,
  type PasskeyLoginFinishInput,
  type PasskeyLoginLookup,
  type PasskeyRegistrationInput,
  type RegisteredUser
} from './repository.js';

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

const oauthUsername = (email: string): string => {
  const local = email.split('@')[0]?.toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 18) ?? '';
  const prefix = local.length >= 2 ? local : 'genx';
  return `${prefix}_${randomUUID().replaceAll('-', '').slice(0, 8)}`;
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

  async createSession(session: NewSession): Promise<void> { await this.prisma.session.create({ data: session }); }

  async rotateSession(previousHash: string, next: Omit<NewSession, 'userId'>): Promise<AuthenticatedUser> {
    const result = await this.prisma.$transaction(async (database: Prisma.TransactionClient): Promise<AuthenticatedUser | 'REUSED'> => {
      const previous = await database.session.findUnique({ where: { refreshTokenHash: previousHash }, include: { user: true } });
      if (!previous || previous.expiresAt <= new Date()) throw new RefreshTokenReuseError();
      if (previous.revokedAt) {
        await database.session.updateMany({ where: { familyId: previous.familyId, revokedAt: null }, data: { revokedAt: new Date() } });
        return 'REUSED';
      }
      await database.session.update({ where: { id: previous.id }, data: { revokedAt: new Date() } });
      await database.session.create({ data: { ...next, userId: previous.userId, familyId: previous.familyId } });
      return toAuthenticatedUser(previous.user);
    });
    if (result === 'REUSED') throw new RefreshTokenReuseError();
    return result;
  }

  async verifyEmail(userId: string): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      await database.user.update({ where: { id: userId }, data: { status: 'ACTIVE' } });
      await database.outboxEvent.create({ data: { topic: 'identity.user.email-verified.v1', aggregateId: userId, payload: { userId } } });
    });
  }

  async listSessions(userId: string): Promise<DeviceSession[]> {
    return this.prisma.session.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, select: { id: true, createdAt: true, expiresAt: true, revokedAt: true } });
  }

  async revokeSession(userId: string, sessionId: string): Promise<boolean> {
    const result = await this.prisma.session.updateMany({ where: { id: sessionId, userId, revokedAt: null }, data: { revokedAt: new Date() } });
    return result.count === 1;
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

  async findOrCreateOAuthUser(input: OAuthAccountInput): Promise<AuthenticatedUser> {
    const email = input.email.trim().toLowerCase();
    try {
      return await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
        const linked = await database.oAuthAccount.findUnique({
          where: { provider_providerAccountId: { provider: input.provider, providerAccountId: input.providerAccountId } },
          include: { user: true }
        });
        if (linked) return toAuthenticatedUser(linked.user);

        const existingUser = await database.user.findUnique({ where: { email } });
        if (existingUser) {
          await database.oAuthAccount.create({
            data: { userId: existingUser.id, provider: input.provider, providerAccountId: input.providerAccountId, email }
          });
          if (existingUser.status !== 'ACTIVE') {
            await database.user.update({ where: { id: existingUser.id }, data: { status: 'ACTIVE' } });
            await database.outboxEvent.create({
              data: { topic: 'identity.user.email-verified.v1', aggregateId: existingUser.id, payload: { userId: existingUser.id } }
            });
          }
          return toAuthenticatedUser(existingUser);
        }

        const created = await database.user.create({
          data: {
            email,
            username: oauthUsername(email),
            birthDate: new Date('1900-01-01T00:00:00.000Z'),
            status: 'ACTIVE',
            oauthAccounts: { create: { provider: input.provider, providerAccountId: input.providerAccountId, email } }
          },
          select: { id: true, email: true, username: true, birthDate: true }
        });
        await database.outboxEvent.create({
          data: { topic: 'identity.user.registered.v1', aggregateId: created.id, payload: { userId: created.id, email: created.email, username: created.username } }
        });
        return toAuthenticatedUser(created);
      });
    } catch (error: unknown) {
      if (isUniqueConstraint(error)) throw new DuplicateAccountError();
      throw error;
    }
  }

  async createPasskeyChallenge(input: PasskeyChallengeInput): Promise<void> {
    await this.prisma.passkeyChallenge.create({
      data: { userId: input.userId ?? null, challenge: input.challenge, type: input.type, expiresAt: input.expiresAt }
    });
  }

  async registerPasskeyCredential(input: PasskeyRegistrationInput): Promise<PasskeyCredentialRecord> {
    try {
      return await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
        const challenge = await database.passkeyChallenge.findFirst({
          where: { userId: input.userId, type: 'REGISTER', expiresAt: { gt: new Date() } },
          orderBy: { createdAt: 'desc' }
        });
        if (!challenge) throw new InvalidPasskeyChallengeError();
        const consumed = await database.passkeyChallenge.deleteMany({ where: { id: challenge.id } });
        if (consumed.count !== 1) throw new InvalidPasskeyChallengeError();

        const credential = await database.passkeyCredential.create({
          data: { userId: input.userId, credentialId: input.credentialId, publicKey: input.publicKey, deviceName: input.deviceName ?? null }
        });
        await database.outboxEvent.create({
          data: {
            topic: 'identity.passkey.registered.v1',
            aggregateId: input.userId,
            payload: { userId: input.userId, credentialId: credential.credentialId, deviceName: credential.deviceName }
          }
        });
        return credential;
      });
    } catch (error: unknown) {
      if (isUniqueConstraint(error)) throw new DuplicatePasskeyError();
      throw error;
    }
  }

  async listPasskeyCredentialsByEmail(email: string): Promise<{ userId: string; credentialIds: string[] } | null> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      select: { id: true, passkeyCredentials: { select: { credentialId: true } } }
    });
    if (!user) return null;
    return { userId: user.id, credentialIds: user.passkeyCredentials.map((item) => item.credentialId) };
  }

  async getPasskeyCredential(credentialId: string): Promise<PasskeyLoginLookup | null> {
    const record = await this.prisma.passkeyCredential.findUnique({ where: { credentialId }, include: { user: true } });
    if (!record) return null;
    const { user, ...credential } = record;
    return { credential, user: toAuthenticatedUser(user) };
  }

  async completePasskeyLogin(input: PasskeyLoginFinishInput): Promise<boolean> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const challengeRow = await database.passkeyChallenge.findUnique({ where: { challenge: input.challenge } });
      if (!challengeRow || challengeRow.type !== 'LOGIN' || challengeRow.expiresAt <= new Date()) return false;
      if (challengeRow.userId !== null && challengeRow.userId !== input.userId) return false;
      const consumed = await database.passkeyChallenge.deleteMany({ where: { id: challengeRow.id } });
      if (consumed.count !== 1) return false;
      const updated = await database.passkeyCredential.updateMany({
        where: { credentialId: input.credentialId, userId: input.userId, counter: input.previousCounter },
        data: { counter: input.nextCounter }
      });
      return updated.count === 1;
    });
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
  verifyEmailOtp(input: { email?: string; userId?: string; code: string }): Promise<AuthUserDto> { return this.v2.verifyEmailOtp(input); }
  resendEmailOtp(input: { email?: string; userId?: string; otpCodeHash: string; otpExpiresAt: Date }): Promise<{ email: string } | null> {
    return this.v2.resendEmailOtp(input);
  }
  createAnonymousUser(input: { username: string; expiresAt: Date }): Promise<AuthUserDto> { return this.v2.createAnonymousUser(input); }
  authenticateIdentifier(identifier: string, password: string): Promise<AuthenticateIdentifierResult> {
    return this.v2.authenticateIdentifier(identifier, password);
  }
  verifyAndUpgradeGoogle(input: GoogleAuthRepoInput): Promise<GoogleAuthRepoResult> { return this.v2.verifyAndUpgradeGoogle(input); }
  completeGoogleOnboarding(input: { userId: string; username: string; dob: Date; name?: string }): Promise<AuthUserDto> {
    return this.v2.completeGoogleOnboarding(input);
  }
  issueCompleteAccountOtp(input: { userId: string; email: string; otpCodeHash: string; otpExpiresAt: Date }): Promise<void> {
    return this.v2.issueCompleteAccountOtp(input);
  }
  completeAnonymousAccount(input: CompleteAccountUpgradeInput): Promise<AuthUserDto> {
    return this.v2.completeAnonymousAccount(input);
  }
  findUserById(userId: string): Promise<AuthUserDto | null> { return this.v2.findUserById(userId); }
  revokeSessionByRefreshHash(refreshTokenHash: string): Promise<void> { return this.v2.revokeSessionByRefreshHash(refreshTokenHash); }
  deleteExpiredAnonymousUsers(now?: Date): Promise<{ deletedCount: number; deletedUserIds: string[] }> {
    return this.v2.deleteExpiredAnonymousUsers(now);
  }
}
