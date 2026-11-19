import type { RegisterRequest } from '@genx/shared-types';

export type RegisteredUser = { id: string; email: string; username: string };
export type AuthenticatedUser = RegisteredUser;
export type NewSession = { id: string; userId: string; familyId: string; refreshTokenHash: string; expiresAt: Date };

export interface AuthRepository {
  register(input: RegisterRequest): Promise<RegisteredUser>;
  authenticate(email: string, password: string): Promise<AuthenticatedUser | null>;
  createSession(session: NewSession): Promise<void>;
  rotateSession(previousHash: string, next: Omit<NewSession, 'userId'>): Promise<AuthenticatedUser>;
  verifyEmail(userId: string): Promise<void>;
  isReady(): Promise<boolean>;
}

export class DuplicateAccountError extends Error {
  constructor() { super('An account already uses that email or username'); }
}
export class RefreshTokenReuseError extends Error { constructor() { super('Refresh token reuse detected'); } }

export class UnavailableAuthRepository implements AuthRepository {
  async register(): Promise<RegisteredUser> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async authenticate(): Promise<AuthenticatedUser | null> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async createSession(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async rotateSession(): Promise<AuthenticatedUser> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async verifyEmail(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async isReady(): Promise<boolean> { return false; }
}
