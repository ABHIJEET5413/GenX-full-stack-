import { randomUUID } from 'node:crypto';
import type { AuthRepository, AuthenticatedUser, NewSession } from './repository.js';
import { TokenService, type RefreshToken } from './tokens.js';

export type SessionPair = { accessToken: string; refreshToken: RefreshToken; userId: string; sessionId: string };

export class SessionService {
  constructor(private readonly repository: AuthRepository, private readonly tokens: TokenService) {}
  async login(email: string, password: string, secondFactor?: (user: AuthenticatedUser) => Promise<boolean>): Promise<SessionPair | null> {
    const user = await this.repository.authenticate(email, password);
    if (user && secondFactor && !await secondFactor(user)) throw new Error('SECOND_FACTOR_REQUIRED');
    return user ? this.issueForUser(user) : null;
  }
  async refresh(rawRefreshToken: string): Promise<SessionPair> {
    const refreshToken = this.tokens.createRefreshToken();
    const session = this.newSession(refreshToken);
    const user = await this.repository.rotateSession(this.tokens.digestRefreshToken(rawRefreshToken), session);
    return {
      accessToken: await this.tokens.issueAccessToken({ subject: user.id, sessionId: session.id, isTeen: user.isTeen }),
      refreshToken,
      userId: user.id,
      sessionId: session.id
    };
  }
  async issueForUser(user: AuthenticatedUser): Promise<SessionPair> {
    const refreshToken = this.tokens.createRefreshToken();
    const session = { ...this.newSession(refreshToken), userId: user.id };
    await this.repository.createSession(session);
    return {
      accessToken: await this.tokens.issueAccessToken({ subject: user.id, sessionId: session.id, isTeen: user.isTeen }),
      refreshToken,
      userId: user.id,
      sessionId: session.id
    };
  }
  private newSession(token: RefreshToken): Omit<NewSession, 'userId'> { return { id: randomUUID(), familyId: token.familyId, refreshTokenHash: token.digest, expiresAt: token.expiresAt }; }
}
