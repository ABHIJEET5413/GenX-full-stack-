import { describe, expect, it } from 'vitest';
import type { AuthRepository, NewSession } from './repository.js';
import { RefreshTokenReuseError } from './repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';

class SessionFake implements AuthRepository {
  sessions = new Map<string, NewSession>();
  async isReady() { return true; }
  async register() { return { id: 'u1', email: 'a@b.com', username: 'a', isTeen: false }; }
  async authenticate() { return { id: 'u1', email: 'a@b.com', username: 'a', isTeen: false }; }
  async createSession(session: NewSession) { this.sessions.set(session.refreshTokenHash, session); }
  async rotateSession(hash: string, next: Omit<NewSession, 'userId'>) { const old = this.sessions.get(hash); if (!old) throw new RefreshTokenReuseError(); this.sessions.delete(hash); this.sessions.set(next.refreshTokenHash, { ...next, userId: old.userId }); return { id: old.userId, email: 'a@b.com', username: 'a', isTeen: false }; }
  async verifyEmail() {}
  async listSessions() { return []; }
  async revokeSession() { return false; }
  async saveTotpSecret() {}
  async getTotpSecret() { return null; }
  async verifyTotp() {}
}
describe('session service', () => { it('rotates an opaque refresh token', async () => { const service = new SessionService(new SessionFake(), new TokenService('a-long-development-secret-that-is-not-for-production')); const login = await service.login('a@b.com', 'correct-horse-battery'); expect(login).not.toBeNull(); const refreshed = await service.refresh(login!.refreshToken.value); expect(refreshed.refreshToken.value).not.toBe(login!.refreshToken.value); }); });
