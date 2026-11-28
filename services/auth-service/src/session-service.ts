import { randomUUID } from 'node:crypto';
import type { AccountType, AuthRepository, AuthenticatedUser, NewSession } from './repository.js';
import { TokenService, type RefreshToken } from './tokens.js';

export type SessionPair = {
  accessToken: string;
  refreshToken: RefreshToken;
  userId: string;
  sessionId: string;
  accountType: AccountType;
  expiresAt: Date | null;
};

export type SessionClientMeta = {
  userAgent?: string | undefined;
  ip?: string | undefined;
};

export class SessionService {
  constructor(private readonly repository: AuthRepository, private readonly tokens: TokenService) {}
  async login(
    email: string,
    password: string,
    secondFactor?: (user: AuthenticatedUser) => Promise<boolean>,
    meta?: SessionClientMeta,
  ): Promise<SessionPair | null> {
    const user = await this.repository.authenticate(email, password);
    if (user && secondFactor && !await secondFactor(user)) throw new Error('SECOND_FACTOR_REQUIRED');
    return user ? this.issueForUser(user, meta) : null;
  }
  async refresh(rawRefreshToken: string, meta?: SessionClientMeta): Promise<SessionPair> {
    const refreshToken = this.tokens.createRefreshToken();
    const session = this.newSession(refreshToken, meta);
    const user = await this.repository.rotateSession(this.tokens.digestRefreshToken(rawRefreshToken), session);
    if (user.accountType === 'ANONYMOUS') {
      throw new Error('ANONYMOUS_NO_SLIDING_REFRESH');
    }
    return {
      accessToken: await this.tokens.issueAccessToken({
        subject: user.id,
        sessionId: session.id,
        isTeen: user.isTeen,
        accountType: 'NORMAL',
        expiresAt: null,
      }),
      refreshToken,
      userId: user.id,
      sessionId: session.id,
      accountType: 'NORMAL',
      expiresAt: null,
    };
  }
  async issueForUser(user: AuthenticatedUser, meta?: SessionClientMeta): Promise<SessionPair> {
    const accountType: AccountType = user.accountType ?? 'NORMAL';
    const expiresAt = accountType === 'ANONYMOUS' ? (user.expiresAt ?? new Date(Date.now() + 24 * 60 * 60 * 1000)) : null;
    if (accountType === 'ANONYMOUS' && expiresAt && expiresAt <= new Date()) {
      throw new Error('ANONYMOUS_SESSION_EXPIRED');
    }
    const refreshToken = this.tokens.createRefreshToken(expiresAt ?? undefined);
    const session = { ...this.newSession(refreshToken, meta), userId: user.id };
    await this.repository.createSession(session);
    return {
      accessToken: await this.tokens.issueAccessToken({
        subject: user.id,
        sessionId: session.id,
        isTeen: accountType === 'ANONYMOUS' ? false : user.isTeen,
        accountType,
        expiresAt,
      }),
      refreshToken,
      userId: user.id,
      sessionId: session.id,
      accountType,
      expiresAt,
    };
  }
  private newSession(token: RefreshToken, meta?: SessionClientMeta): Omit<NewSession, 'userId'> {
    return {
      id: randomUUID(),
      familyId: token.familyId,
      refreshTokenHash: token.digest,
      expiresAt: token.expiresAt,
      lastActiveAt: new Date(),
      userAgent: meta?.userAgent ?? null,
      ip: meta?.ip ?? null,
    };
  }
}
