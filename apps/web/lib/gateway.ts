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
  expiresAt: string | null;
  createdAt: string;
  isTeen: boolean;
};

export type AuthSession = { accessToken: string; user: AuthUserDto; expiresAt?: string };
export type RefreshSession = { accessToken: string };
export type AuthSessionRecord = {
  id: string;
  createdAt: string;
  expiresAt: string;
  revokedAt?: string | null;
};
export type TotpEnrollResult = { secret: string; otpauthUrl: string };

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
    if (response.status === 401 && (code === 'ANONYMOUS_SESSION_EXPIRED' || code === 'ANONYMOUS_EXPIRED' || code === 'UNAUTHENTICATED')) {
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
  }): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/auth/signup', { body: input }),
  anonymous: (username: string): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/auth/anonymous', {
      body: { username },
    }),
  loginV2: (identifier: string, password: string, totpCode?: string): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/auth/login', {
      body: { identifier, password, ...(totpCode ? { totpCode } : {}) },
    }),
  completeAccount: (input: {
    name: string;
    dob: string;
    email: string;
    password: string;
  }): Promise<GatewayResult<AuthSession & { upgraded: true }>> =>
    request<AuthSession & { upgraded: true }>('/auth/complete-account', { body: input }),
  logout: (): Promise<GatewayResult<{ ok: boolean }>> =>
    request<{ ok: boolean }>('/auth/logout', { body: {} }),
  me: (): Promise<GatewayResult<{ user: AuthUserDto }>> =>
    request<{ user: AuthUserDto }>('/auth/me', { method: 'GET' }),
  login: (email: string, password: string, totpCode?: string): Promise<GatewayResult<RefreshSession>> =>
    request<RefreshSession>('/v1/auth/login', {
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
  refresh: (): Promise<GatewayResult<RefreshSession>> =>
    request<RefreshSession>('/v1/auth/refresh'),
  totpEnroll: (): Promise<GatewayResult<TotpEnrollResult>> =>
    request<TotpEnrollResult>('/v1/auth/totp/enroll', { auth: true }),
  totpVerify: (code: string): Promise<GatewayResult<void>> =>
    request<void>('/v1/auth/totp/verify', { auth: true, body: { code } }),
  sessions: (): Promise<GatewayResult<{ items: AuthSessionRecord[] }>> =>
    request<{ items: AuthSessionRecord[] }>('/v1/auth/sessions', { method: 'GET', auth: true }),
  revokeSession: (sessionId: string): Promise<GatewayResult<void>> =>
    request<void>(`/v1/auth/sessions/${encodeURIComponent(sessionId)}/revoke`, { auth: true }),
};
