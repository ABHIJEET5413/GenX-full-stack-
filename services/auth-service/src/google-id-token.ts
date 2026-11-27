import { OAuth2Client } from 'google-auth-library';

export interface VerifiedGoogleIdentity {
  googleId: string;
  email: string;
  emailVerified: boolean;
  name?: string;
}

export interface GoogleIdTokenVerifier {
  readonly enabled: boolean;
  verifyIdToken(idToken: string): Promise<VerifiedGoogleIdentity>;
}

export class GoogleAuthError extends Error {
  constructor(readonly code: 'GOOGLE_NOT_CONFIGURED' | 'GOOGLE_TOKEN_INVALID' | 'GOOGLE_EMAIL_NOT_VERIFIED', message: string) {
    super(message);
    this.name = 'GoogleAuthError';
  }
}

export class GoogleOAuth2IdTokenVerifier implements GoogleIdTokenVerifier {
  readonly enabled: boolean;
  private readonly client: OAuth2Client | undefined;
  private readonly audience: string | undefined;

  constructor(clientId?: string) {
    const trimmed = clientId?.trim();
    this.enabled = Boolean(trimmed);
    this.audience = trimmed || undefined;
    this.client = this.audience ? new OAuth2Client(this.audience) : undefined;
  }

  async verifyIdToken(idToken: string): Promise<VerifiedGoogleIdentity> {
    if (!this.client || !this.audience) {
      throw new GoogleAuthError('GOOGLE_NOT_CONFIGURED', 'Google sign-in is not configured');
    }
    try {
      const ticket = await this.client.verifyIdToken({ idToken, audience: this.audience });
      const payload = ticket.getPayload();
      if (!payload?.sub || !payload.email) {
        throw new GoogleAuthError('GOOGLE_TOKEN_INVALID', 'Google token is missing subject or email');
      }
      if (payload.email_verified !== true) {
        throw new GoogleAuthError('GOOGLE_EMAIL_NOT_VERIFIED', 'Google account email is not verified');
      }
      const name = typeof payload.name === 'string' && payload.name.trim() ? payload.name.trim() : undefined;
      return {
        googleId: payload.sub,
        email: payload.email.trim().toLowerCase(),
        emailVerified: true,
        ...(name ? { name } : {}),
      };
    } catch (error: unknown) {
      if (error instanceof GoogleAuthError) throw error;
      throw new GoogleAuthError('GOOGLE_TOKEN_INVALID', 'Invalid or expired Google ID token');
    }
  }
}
