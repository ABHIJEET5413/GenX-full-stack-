import type { AccountType as SharedAccountType, RegisterRequest } from '@genx/shared-types';

export type AccountType = SharedAccountType;
export type RegisteredUser = {
  id: string;
  email: string;
  username: string;
  isTeen: boolean;
  accountType?: AccountType;
  expiresAt?: Date | null;
};
export type AuthenticatedUser = RegisteredUser;

export type AuthUserDto = {
  id: string;
  username: string;
  accountType: AccountType;
  name: string | null;
  email: string | null;
  emailVerified: boolean;
  dob: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  isTeen: boolean;
};

export type NormalSignupInput = {
  name: string;
  username: string;
  dob: Date;
  email: string;
  passwordHash: string;
};

export type AuthenticateIdentifierResult =
  | { status: 'OK'; user: AuthUserDto }
  | { status: 'INVALID' };

export type CompleteAccountUpgradeInput = {
  userId: string;
  name: string;
  dob: Date;
  email: string;
  passwordHash: string;
};

export type NewSession = {
  id: string;
  userId: string;
  familyId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  lastActiveAt?: Date | undefined;
  userAgent?: string | null | undefined;
  ip?: string | null | undefined;
};
export type DeviceSession = {
  id: string;
  userAgent: string | null;
  ip: string | null;
  createdAt: Date;
  lastActiveAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
};

export type SessionValidationResult =
  | {
      status: 'VALID';
      sessionId: string;
      user: AuthUserDto;
      lastActiveAt: Date;
      expiresAt: Date;
      refreshTokenHash: string;
    }
  | { status: 'EXPIRED'; reason: 'ANONYMOUS_EXPIRED' | 'SESSION_EXPIRED' };

export type LoginAlertInput = {
  userId: string;
  sessionId: string;
  method?: 'PASSWORD';
  userAgent?: string;
};

export type UsernameAvailabilityResult = { valid: boolean; available: boolean; reason?: 'INVALID' | 'TAKEN' };
export type UsernameChangeQuota = { remaining: number; nextAllowedAt: Date | null };

export interface AuthRepository {
  register(input: RegisterRequest): Promise<RegisteredUser>;
  authenticate(email: string, password: string): Promise<AuthenticatedUser | null>;
  createSession(session: NewSession): Promise<void>;
  rotateSession(previousHash: string, next: Omit<NewSession, 'userId'>): Promise<AuthenticatedUser>;
  listSessions(userId: string): Promise<DeviceSession[]>;
  revokeSession(userId: string, sessionId: string): Promise<boolean>;
  revokeSessionById?(sessionId: string): Promise<void>;
  revokeAllSessions?(userId: string, exceptSessionId?: string): Promise<number>;
  revokeSessionByRefreshHash?(refreshTokenHash: string): Promise<void>;
  validateAndTouchSession?(
    sessionId: string,
    meta: { ip?: string | undefined; userAgent?: string | undefined; now?: Date | undefined; touchThrottleMs?: number | undefined },
  ): Promise<SessionValidationResult>;
  changePassword?(userId: string, currentPassword: string, newPasswordHash: string, currentSessionId?: string): Promise<boolean>;
  saveTotpSecret(userId: string, encryptedSecret: string): Promise<void>;
  getTotpSecret(userId: string): Promise<{ encryptedSecret: string; verified: boolean } | null>;
  verifyTotp(userId: string): Promise<void>;
  isReady(): Promise<boolean>;
  recordLoginAlert?(input: LoginAlertInput): Promise<void>;
  signupNormal?(input: NormalSignupInput): Promise<AuthUserDto>;
  createAnonymousUser?(input: { username: string; expiresAt: Date }): Promise<AuthUserDto>;
  authenticateIdentifier?(identifier: string, password: string): Promise<AuthenticateIdentifierResult>;
  completeAnonymousAccount?(input: CompleteAccountUpgradeInput): Promise<AuthUserDto>;
  findUserById?(userId: string): Promise<AuthUserDto | null>;
  deleteExpiredAnonymousUsers?(now?: Date): Promise<{ deletedCount: number; deletedUserIds: string[] }>;
  deleteExpiredOrRevokedSessions?(now?: Date): Promise<number>;
  checkUsernameAvailable?(rawUsername: string, viewerUserId?: string): Promise<UsernameAvailabilityResult>;
  getUsernameChangeQuota?(userId: string): Promise<UsernameChangeQuota>;
  updateUsernameAndName?(
    userId: string,
    name: string,
    username: string,
  ): Promise<{ user: AuthUserDto; usernameChanged: boolean; remainingChanges: number; nextAllowedAt: Date | null }>;
}

export class UsernameTakenError extends Error {
  constructor() { super('That username is already taken.'); }
}
export class UsernameChangeLimitError extends Error {
  constructor(public readonly nextAllowedAt: Date) {
    super('You can only change your username twice every 14 days.');
  }
}

export class DuplicateAccountError extends Error {
  constructor() { super('An account already uses that email or username'); }
}
export class RefreshTokenReuseError extends Error { constructor() { super('Refresh token reuse detected'); } }
export class AnonymousExpiredError extends Error { constructor() { super('Anonymous guest session has expired'); } }
export class AccountNotAnonymousError extends Error { constructor() { super('Account is already a full GenX account'); } }

export class UnavailableAuthRepository implements AuthRepository {
  async register(): Promise<RegisteredUser> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async authenticate(): Promise<AuthenticatedUser | null> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async createSession(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async rotateSession(): Promise<AuthenticatedUser> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async listSessions(): Promise<DeviceSession[]> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async revokeSession(): Promise<boolean> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async saveTotpSecret(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async getTotpSecret(): Promise<{ encryptedSecret: string; verified: boolean } | null> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async verifyTotp(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
  async isReady(): Promise<boolean> { return false; }
  async recordLoginAlert(): Promise<void> { throw new Error('AUTH_PERSISTENCE_UNAVAILABLE'); }
}
