import type { RegisterRequest } from '@genx/shared-types';

export type RegisteredUser = { id: string; email: string; username: string; isTeen: boolean };
export type AuthenticatedUser = RegisteredUser;
export type NewSession = { id: string; userId: string; familyId: string; refreshTokenHash: string; expiresAt: Date };
export type DeviceSession = { id: string; createdAt: Date; expiresAt: Date; revokedAt: Date | null };

export type OAuthAccountInput = {
  provider: 'google' | 'github';
  providerAccountId: string;
  email: string;
};
export type PasskeyChallengeInput = {
  userId?: string;
  challenge: string;
  type: 'REGISTER' | 'LOGIN';
  expiresAt: Date;
};
export type PasskeyRegistrationInput = {
  userId: string;
  credentialId: string;
  publicKey: string;
  deviceName?: string;
};
export type PasskeyCredentialRecord = {
  id: string;
  userId: string;
  credentialId: string;
  publicKey: string;
  counter: number;
  deviceName: string | null;
  createdAt: Date;
};
export type PasskeyLoginLookup = {
  credential: PasskeyCredentialRecord;
  user: AuthenticatedUser;
};
export type PasskeyLoginFinishInput = {
  challenge: string;
  credentialId: string;
  userId: string;
  previousCounter: number;
  nextCounter: number;
};
export type LoginAlertInput = {
  userId: string;
  sessionId: string;
  method?: 'PASSWORD' | 'OAUTH' | 'PASSKEY';
  userAgent?: string;
};

export interface AuthRepository {
  register(input: RegisterRequest): Promise<RegisteredUser>;
  authenticate(email: string, password: string): Promise<AuthenticatedUser | null>;
  createSession(session: NewSession): Promise<void>;
  rotateSession(previousHash: string, next: Omit<NewSession, 'userId'>): Promise<AuthenticatedUser>;
  verifyEmail(userId: string): Promise<void>;
  listSessions(userId: string): Promise<DeviceSession[]>;
  revokeSession(userId: string, sessionId: string): Promise<boolean>;
  saveTotpSecret(userId: string, encryptedSecret: string): Promise<void>;
  getTotpSecret(userId: string): Promise<{ encryptedSecret: string; verified: boolean } | null>;
  verifyTotp(userId: string): Promise<void>;
  isReady(): Promise<boolean>;
  findOrCreateOAuthUser?(input: OAuthAccountInput): Promise<AuthenticatedUser>;
  createPasskeyChallenge?(input: PasskeyChallengeInput): Promise<void>;
  registerPasskeyCredential?(input: PasskeyRegistrationInput): Promise<PasskeyCredentialRecord>;
  listPasskeyCredentialsByEmail?(email: string): Promise<{ userId: string; credentialIds: string[] } | null>;
  getPasskeyCredential?(credentialId: string): Promise<PasskeyLoginLookup | null>;
  completePasskeyLogin?(input: PasskeyLoginFinishInput): Promise<boolean>;
  recordLoginAlert?(input: LoginAlertInput): Promise<void>;
}

export class DuplicateAccountError extends Error {
  constructor() { super('An account already uses that email or username'); }
}
export class RefreshTokenReuseError extends Error { constructor() { super('Refresh token reuse detected'); } }
export class DuplicatePasskeyError extends Error { constructor() { super('Passkey credential is already registered'); } }
export class InvalidPasskeyChallengeError extends Error { constructor() { super('Passkey challenge is missing or expired'); } }

export class UnavailableAuthRepository implements AuthRepository {
  async register(): Promise<RegisteredUser> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async authenticate(): Promise<AuthenticatedUser | null> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async createSession(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async rotateSession(): Promise<AuthenticatedUser> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async verifyEmail(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async listSessions(): Promise<DeviceSession[]> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async revokeSession(): Promise<boolean> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async saveTotpSecret(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async getTotpSecret(): Promise<{ encryptedSecret: string; verified: boolean } | null> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async verifyTotp(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async isReady(): Promise<boolean> { return false; }
  async findOrCreateOAuthUser(): Promise<AuthenticatedUser> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async createPasskeyChallenge(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async registerPasskeyCredential(): Promise<PasskeyCredentialRecord> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async listPasskeyCredentialsByEmail(): Promise<{ userId: string; credentialIds: string[] } | null> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async getPasskeyCredential(): Promise<PasskeyLoginLookup | null> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async completePasskeyLogin(): Promise<boolean> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async recordLoginAlert(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
}
