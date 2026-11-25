export type GatewayResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string };

export type AuthSession = { accessToken: string };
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

const endpoint = (): string => process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:4000';
const bearer = (): string | null =>
  typeof window === 'undefined' ? null : sessionStorage.getItem('genx.accessToken');

const request = async <T>(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: unknown; auth?: boolean } = {},
): Promise<GatewayResult<T>> => {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['content-type'] = 'application/json';
  if (options.auth) {
    const token = bearer();
    if (!token) {
      return { ok: false, code: 'SIGN_IN_REQUIRED', message: 'Sign in to continue.' };
    }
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
    return {
      ok: false,
      code: typeof error.code === 'string' ? error.code : 'REQUEST_FAILED',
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
