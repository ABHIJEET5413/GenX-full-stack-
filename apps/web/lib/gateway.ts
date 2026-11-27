export type GatewayResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string };

export type AuthUserDto = {
  id: string;
  username: string;
  accountType: 'ANONYMOUS' | 'NORMAL';
  name: string | null;
  email: string | null;
  emailVerified: boolean;
  dob: string | null;
  googleLinked: boolean;
  needsOnboarding: boolean;
  expiresAt: string | null;
  createdAt: string;
  isTeen: boolean;
};

export type AuthSession = { accessToken: string; user?: AuthUserDto };
export type SignupResponse = { user: AuthUserDto; requiresEmailVerification: boolean };
export type GoogleAuthResponse = {
  accessToken: string;
  user: AuthUserDto;
  upgraded: boolean;
  needsOnboarding: boolean;
};
export type CompleteAccountResponse =
  | { requiresOtp: true; email: string }
  | { accessToken: string; user: AuthUserDto };
export type OAuthProvider = 'google' | 'github';
export type OAuthCallbackResult = {
  accessToken: string;
  user: { id: string; email: string; username: string };
};
export type AuthSessionRecord = {
  id: string;
  createdAt: string;
  expiresAt: string;
  revokedAt?: string | null;
};
export type TotpEnrollResult = { secret: string; otpauthUrl: string };
export type PasskeyRegistrationOptions = {
  challenge: string;
  rp: { id: string; name: string };
  user: { id: string; name: string; displayName: string };
  pubKeyCredParams: Array<{ type: 'public-key'; alg: number }>;
  timeout: number;
  attestation: 'none';
};
export type PasskeyAuthenticationOptions = {
  challenge: string;
  rpId: string;
  timeout: number;
  userVerification: 'preferred';
  allowCredentials: Array<{ type: 'public-key'; id: string }>;
};
export type PasskeyRegisterFinishInput = {
  credentialId: string;
  publicKey: string;
  transports?: string[];
  deviceName?: string;
};
export type PasskeyLoginFinishInput = {
  credentialId: string;
  challenge: string;
  signature: string;
  clientDataJson: string;
  authenticatorData: string;
};

const endpoint = (): string =>
  typeof window !== 'undefined' && typeof window.location?.origin === 'string'
    ? ''
    : (process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:4000');

const bearer = (): string | null =>
  typeof window === 'undefined' ? null : sessionStorage.getItem('genx.accessToken');

const notifyAuthChanged = () => {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof Event === 'function') {
    window.dispatchEvent(new Event('genx:auth-changed'));
  }
};

const request = async <T>(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: unknown; auth?: boolean } = {},
): Promise<GatewayResult<T>> => {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['content-type'] = 'application/json';
  const token = bearer();
  if (token) {
    headers.authorization = `Bearer ${token}`;
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, code: 'OFFLINE', message: 'GenX is unreachable. Check your connection and try again.' };
  }

  try {
    const response = await fetch(`${endpoint()}${path}`, {
      method: options.method ?? 'POST',
      headers,
      credentials: 'include',
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    });
    if (response.status === 204) {
      return { ok: true, data: undefined as T };
    }
    const text = await response.text();
    let data: unknown = undefined;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = undefined;
      }
    }
    if (response.ok) return { ok: true, data: data as T };
    const error = (data ?? {}) as { code?: unknown; message?: unknown };
    const code = typeof error.code === 'string' ? error.code : 'REQUEST_FAILED';
    if (response.status === 401 && (code === 'ANONYMOUS_SESSION_EXPIRED' || code === 'UNAUTHENTICATED')) {
      sessionStorage.removeItem('genx.accessToken');
      notifyAuthChanged();
    }
    return {
      ok: false,
      code,
      message: typeof error.message === 'string' ? error.message : 'Please try again.',
    };
  } catch {
    return {
      ok: false,
      code: 'OFFLINE',
      message: 'GenX is unreachable. Check your connection and try again.',
    };
  }
};

export const gateway = {
  signup: (input: {
    name: string;
    username: string;
    dob: string;
    email: string;
    password: string;
    confirmPassword: string;
    turnstileToken?: string;
  }): Promise<GatewayResult<SignupResponse>> =>
    request<SignupResponse>('/auth/signup', { body: input }),
  verifyEmailOtp: (input: { email?: string; userId?: string; code: string }): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/auth/verify-email', { body: input }),
  resendOtp: (email?: string): Promise<GatewayResult<{ ok: boolean; message: string }>> =>
    request<{ ok: boolean; message: string }>('/auth/resend-otp', { body: email ? { email } : {} }),
  anonymous: (username: string, turnstileToken?: string): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/auth/anonymous', {
      body: { username, ...(turnstileToken ? { turnstileToken } : {}) },
    }),
  loginV2: (identifier: string, password: string, totpCode?: string): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/auth/login', {
      body: { identifier, password, ...(totpCode ? { totpCode } : {}) },
    }),
  googleAuth: (input: { idToken: string; dob?: string; name?: string }): Promise<GatewayResult<GoogleAuthResponse>> =>
    request<GoogleAuthResponse>('/auth/google', { body: input }),
  googleOnboarding: (input: { username: string; dob: string; name?: string }): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/auth/google/onboarding', { body: input }),
  completeAccount: (input: {
    name: string;
    dob: string;
    email: string;
    password: string;
    confirmPassword?: string;
    otpCode?: string;
  }): Promise<GatewayResult<CompleteAccountResponse>> =>
    request<CompleteAccountResponse>('/auth/complete-account', { body: input }),
  logout: (): Promise<GatewayResult<{ ok: boolean }>> =>
    request<{ ok: boolean }>('/auth/logout', { body: {} }),
  me: (): Promise<GatewayResult<{ user: AuthUserDto }>> =>
    request<{ user: AuthUserDto }>('/auth/me', { method: 'GET' }),
  login: (email: string, password: string, totpCode?: string): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/v1/auth/login', {
      body: { email, password, ...(totpCode ? { totpCode } : {}) },
    }),
  register: (
    email: string,
    password: string,
    username: string,
    dateOfBirth: string,
  ): Promise<GatewayResult<{ id: string }>> =>
    request<{ id: string }>('/v1/auth/register', {
      body: { email, password, username, dateOfBirth, idempotencyKey: crypto.randomUUID() },
    }),
  refresh: (): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/v1/auth/refresh'),
  verifyEmail: (token: string): Promise<GatewayResult<void>> =>
    request<void>('/v1/auth/verify-email', { body: { token } }),
  oauthStartUrl: (provider: OAuthProvider): string =>
    `${endpoint()}/v1/auth/oauth/${encodeURIComponent(provider)}/start`,
  oauthCallback: (
    provider: OAuthProvider,
    code: string,
    state: string,
  ): Promise<GatewayResult<OAuthCallbackResult>> => {
    const query = new URLSearchParams({ code, state }).toString();
    return request<OAuthCallbackResult>(
      `/v1/auth/oauth/${encodeURIComponent(provider)}/callback?${query}`,
      { method: 'GET' },
    );
  },
  totpEnroll: (): Promise<GatewayResult<TotpEnrollResult>> =>
    request<TotpEnrollResult>('/v1/auth/totp/enroll', { auth: true }),
  totpVerify: (code: string): Promise<GatewayResult<void>> =>
    request<void>('/v1/auth/totp/verify', { auth: true, body: { code } }),
  sessions: (): Promise<GatewayResult<{ items: AuthSessionRecord[] }>> =>
    request<{ items: AuthSessionRecord[] }>('/v1/auth/sessions', { method: 'GET', auth: true }),
  revokeSession: (sessionId: string): Promise<GatewayResult<void>> =>
    request<void>(`/v1/auth/sessions/${encodeURIComponent(sessionId)}/revoke`, { auth: true }),
  passkeyRegisterStart: (): Promise<GatewayResult<PasskeyRegistrationOptions>> =>
    request<PasskeyRegistrationOptions>('/v1/auth/passkeys/register/start', { auth: true }),
  passkeyRegisterFinish: (
    input: PasskeyRegisterFinishInput,
  ): Promise<GatewayResult<{ id: string; credentialId: string; deviceName?: string }>> =>
    request<{ id: string; credentialId: string; deviceName?: string }>(
      '/v1/auth/passkeys/register/finish',
      { auth: true, body: input },
    ),
  passkeyLoginStart: (email?: string): Promise<GatewayResult<PasskeyAuthenticationOptions>> =>
    request<PasskeyAuthenticationOptions>('/v1/auth/passkeys/login/start', {
      body: email ? { email } : {},
    }),
  passkeyLoginFinish: (input: PasskeyLoginFinishInput): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/v1/auth/passkeys/login/finish', { body: input }),
};
