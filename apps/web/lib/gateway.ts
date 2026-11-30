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
  avatarUrl?: string | null;
  avatarSmallUrl?: string | null;
};

export type AuthSession = { user: AuthUserDto; expiresAt?: string; accessToken?: string };
export type RefreshSession = { ok?: boolean; expiresAt?: string; accessToken?: string };
export type AuthSessionRecord = {
  id: string;
  userAgent?: string | null;
  ip?: string | null;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  revokedAt?: string | null;
  isCurrent?: boolean;
};

const endpoint = (): string =>
  typeof window !== 'undefined' && typeof window.location?.origin === 'string'
    ? ''
    : (process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:4000');

const notifyAuthChanged = (expired = false) => {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof Event === 'function') {
    window.dispatchEvent(new Event(expired ? 'genx:session-expired' : 'genx:auth-changed'));
  }
};

const COLD_START_STATUSES = new Set([502, 503, 504]);
const COLD_START_CODES = new Set(['AUTH_SERVICE_UNAVAILABLE', 'UPSTREAM_TIMEOUT', 'GATEWAY_TIMEOUT']);
const DEFAULT_COLD_START_DELAYS_MS = [2500, 4500];

const isColdStartResponse = (status: number, code: string): boolean =>
  COLD_START_STATUSES.has(status) || COLD_START_CODES.has(code);

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export type ColdStartRetryOptions = {
  onWakingUp?: ((attempt: number) => void) | undefined;
  retryDelaysMs?: readonly number[] | undefined;
};

const request = async <T>(
  path: string,
  options: {
    method?: 'GET' | 'POST';
    body?: unknown;
    auth?: boolean;
    retryOnColdStart?: boolean;
    onWakingUp?: ((attempt: number) => void) | undefined;
    retryDelaysMs?: readonly number[] | undefined;
  } = {},
): Promise<GatewayResult<T>> => {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['content-type'] = 'application/json';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, code: 'OFFLINE', message: 'GenX is unreachable. Check your connection and try again.' };
  }

  const delays = options.retryOnColdStart ? (options.retryDelaysMs ?? DEFAULT_COLD_START_DELAYS_MS) : [];

  for (let attempt = 0; attempt <= delays.length; attempt += 1) {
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

      if (isColdStartResponse(response.status, code)) {
        if (attempt < delays.length) {
          options.onWakingUp?.(attempt + 1);
          await sleep(delays[attempt]!);
          continue;
        }
        return {
          ok: false,
          code: 'SERVER_WAKING_UP',
          message: 'GenX servers are waking up from sleep. Wait a few seconds and try again.',
        };
      }

      if (
        response.status === 401 &&
        !path.startsWith('/auth/me') &&
        !path.startsWith('/v1/auth/refresh') &&
        !path.startsWith('/auth/login') &&
        !path.startsWith('/auth/password/change')
      ) {
        notifyAuthChanged(true);
      }
      return {
        ok: false,
        code,
        message: typeof error.message === 'string' ? error.message : 'Please try again.',
      };
    } catch {
      if (attempt < delays.length && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
        options.onWakingUp?.(attempt + 1);
        await sleep(delays[attempt]!);
        continue;
      }
      return {
        ok: false,
        code: 'OFFLINE',
        message: 'GenX is unreachable. Check your connection and try again.',
      };
    }
  }

  return {
    ok: false,
    code: 'SERVER_WAKING_UP',
    message: 'GenX servers are waking up from sleep. Wait a few seconds and try again.',
  };
};

export const gateway = {
  signup: (
    input: {
      name: string;
      username: string;
      dob: string;
      email: string;
      password: string;
      confirmPassword: string;
    },
    retry?: ColdStartRetryOptions,
  ): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/auth/signup', {
      body: input,
      retryOnColdStart: true,
      onWakingUp: retry?.onWakingUp,
      retryDelaysMs: retry?.retryDelaysMs,
    }),
  anonymous: (username: string, retry?: ColdStartRetryOptions): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/auth/anonymous', {
      body: { username },
      retryOnColdStart: true,
      onWakingUp: retry?.onWakingUp,
      retryDelaysMs: retry?.retryDelaysMs,
    }),
  loginV2: (
    identifier: string,
    password: string,
    totpCode?: string,
    retry?: ColdStartRetryOptions,
  ): Promise<GatewayResult<AuthSession>> =>
    request<AuthSession>('/auth/login', {
      body: { identifier, password, ...(totpCode ? { totpCode } : {}) },
      retryOnColdStart: true,
      onWakingUp: retry?.onWakingUp,
      retryDelaysMs: retry?.retryDelaysMs,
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
  sessions: (): Promise<GatewayResult<{ items: AuthSessionRecord[] }>> =>
    request<{ items: AuthSessionRecord[] }>('/v1/auth/sessions', { method: 'GET', auth: true }),
  revokeSession: (sessionId: string): Promise<GatewayResult<void>> =>
    request<void>(`/v1/auth/sessions/${encodeURIComponent(sessionId)}/revoke`, { auth: true }),
  revokeAllSessions: (): Promise<GatewayResult<{ revokedCount: number }>> =>
    request<{ revokedCount: number }>('/v1/auth/sessions/revoke-all', { auth: true, body: {} }),
  changePassword: (currentPassword: string, newPassword: string): Promise<GatewayResult<{ ok: boolean }>> =>
    request<{ ok: boolean }>('/v1/auth/password/change', { auth: true, body: { currentPassword, newPassword } }),
};
