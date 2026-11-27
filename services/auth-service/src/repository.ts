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
  googleLinked: boolean;
  needsOnboarding: boolean;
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
  otpCodeHash: string;
  otpExpiresAt: Date;
};

export type AuthenticateIdentifierResult =
  | { status: 'OK'; user: AuthUserDto }
  | { status: 'EMAIL_NOT_VERIFIED'; userId: string; email: string }
  | { status: 'INVALID' };

export type GoogleAuthRepoInput = {
  googleId: string;
  email: string;
  emailVerified: boolean;
  name?: string;
  currentUserId?: string;
  dob?: Date;
};

export type GoogleAuthRepoResult = {
  user: AuthUserDto;
  upgraded: boolean;
  needsOnboarding: boolean;
};

export type CompleteAccountUpgradeInput = {
  userId: string;
  name: string;
  dob: Date;
  email: string;
  passwordHash: string;
  otpCode: string;
};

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
  revokeSessionByRefreshHash?(refreshTokenHash: string): Promise<void>;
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
  signupNormal?(input: NormalSignupInput): Promise<AuthUserDto>;
  verifyEmailOtp?(input: { email?: string; userId?: string; code: string }): Promise<AuthUserDto>;
  resendEmailOtp?(input: { email?: string; userId?: string; otpCodeHash: string; otpExpiresAt: Date }): Promise<{ email: string } | null>;
  createAnonymousUser?(input: { username: string; expiresAt: Date }): Promise<AuthUserDto>;
  authenticateIdentifier?(identifier: string, password: string): Promise<AuthenticateIdentifierResult>;
  verifyAndUpgradeGoogle?(input: GoogleAuthRepoInput): Promise<GoogleAuthRepoResult>;
  completeGoogleOnboarding?(input: { userId: string; username: string; dob: Date; name?: string }): Promise<AuthUserDto>;
  issueCompleteAccountOtp?(input: { userId: string; email: string; otpCodeHash: string; otpExpiresAt: Date }): Promise<void>;
  completeAnonymousAccount?(input: CompleteAccountUpgradeInput): Promise<AuthUserDto>;
  findUserById?(userId: string): Promise<AuthUserDto | null>;
  deleteExpiredAnonymousUsers?(now?: Date): Promise<{ deletedCount: number; deletedUserIds: string[] }>;
}

export class DuplicateAccountError extends Error {
  constructor() { super('An account already uses that email or username'); }
}
export class RefreshTokenReuseError extends Error { constructor() { super('Refresh token reuse detected'); } }
export class DuplicatePasskeyError extends Error { constructor() { super('Passkey credential is already registered'); } }
export class InvalidPasskeyChallengeError extends Error { constructor() { super('Passkey challenge is missing or expired'); } }
export class InvalidOtpError extends Error { constructor() { super('Invalid verification code'); } }
export class OtpExpiredError extends Error { constructor() { super('Verification code has expired'); } }
export class OtpMaxAttemptsError extends Error { constructor() { super('Too many invalid verification attempts'); } }
export class OtpResendCooldownError extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super(`Please wait ${retryAfterSeconds}s before requesting another code`);
  }
}
export class AnonymousExpiredError extends Error { constructor() { super('Anonymous guest session has expired'); } }
export class DobRequiredError extends Error {
  constructor(readonly suggestedName?: string) {
    super('Date of birth is required to complete Google account setup');
  }
}
export class AccountNotAnonymousError extends Error { constructor() { super('Account is already a full GenX account'); } }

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
