import type { RegisterRequest } from '@genx/shared-types';
import { parseResponseBody } from './http-utils.js';

export type AuthServiceResult = {
  status: number;
  body: unknown;
  setCookie?: string | undefined;
  setCookies?: string[] | undefined;
  location?: string | undefined;
};

export interface AuthServiceClient {
  register(input: RegisterRequest, requestId: string): Promise<AuthServiceResult>;
  login(input: { email: string; password: string; totpCode?: string | undefined }, requestId: string): Promise<AuthServiceResult>;
  refresh(cookie: string | undefined, requestId: string): Promise<AuthServiceResult>;
  get?(path: string, userId: string, requestId: string): Promise<AuthServiceResult>;
  authenticatedPost?(path: string, userId: string, requestId: string, body?: unknown): Promise<AuthServiceResult>;
  getPublic?(path: string, requestId: string): Promise<AuthServiceResult>;
  postPublic?(path: string, requestId: string, body?: unknown): Promise<AuthServiceResult>;
  forward?(input: {
    method: 'GET' | 'POST';
    path: string;
    requestId: string;
    body?: unknown;
    headers?: Record<string, string | undefined>;
  }): Promise<AuthServiceResult>;
  oauthCallback?(provider: string, query: { code: string; state: string }, requestId: string): Promise<AuthServiceResult>;
  delete?(path: string, userId: string, requestId: string): Promise<AuthServiceResult>;
}

const extractSetCookies = (headers: Headers): { setCookie?: string | undefined; setCookies?: string[] | undefined } => {
  const list = typeof headers.getSetCookie === 'function' ? headers.getSetCookie() : [];
  if (list.length > 0) {
    return { setCookie: list[0], setCookies: list };
  }
  const single = headers.get('set-cookie');
  return single ? { setCookie: single, setCookies: [single] } : {};
};

export class HttpAuthServiceClient implements AuthServiceClient {
  constructor(private readonly baseUrl: string) {}

  async register(input: RegisterRequest, requestId: string): Promise<AuthServiceResult> {
    return this.request('/v1/auth/register', requestId, input);
  }

  async login(
    input: { email: string; password: string; totpCode?: string | undefined },
    requestId: string
  ): Promise<AuthServiceResult> {
    return this.request('/v1/auth/login', requestId, input);
  }

  async refresh(cookie: string | undefined, requestId: string): Promise<AuthServiceResult> {
    return this.request('/v1/auth/refresh', requestId, undefined, cookie);
  }

  async get(path: string, userId: string, requestId: string): Promise<AuthServiceResult> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: { 'x-request-id': requestId, 'x-genx-user-id': userId }
    });
    return { status: response.status, body: await parseResponseBody(response) };
  }

  async authenticatedPost(path: string, userId: string, requestId: string, body?: unknown): Promise<AuthServiceResult> {
    return this.request(path, requestId, body, undefined, userId);
  }

  async getPublic(path: string, requestId: string): Promise<AuthServiceResult> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: { 'x-request-id': requestId },
      redirect: 'manual'
    });
    return {
      status: response.status,
      body: await parseResponseBody(response),
      ...extractSetCookies(response.headers),
      location: response.headers.get('location') ?? undefined
    };
  }

  async postPublic(path: string, requestId: string, body?: unknown): Promise<AuthServiceResult> {
    return this.request(path, requestId, body);
  }

  async forward(input: {
    method: 'GET' | 'POST';
    path: string;
    requestId: string;
    body?: unknown;
    headers?: Record<string, string | undefined>;
  }): Promise<AuthServiceResult> {
    const cleanHeaders: Record<string, string> = { 'x-request-id': input.requestId };
    if (input.body !== undefined) cleanHeaders['content-type'] = 'application/json';
    for (const [k, v] of Object.entries(input.headers ?? {})) {
      if (typeof v === 'string' && v.length > 0) cleanHeaders[k] = v;
    }
    const response = await fetch(`${this.baseUrl}${input.path}`, {
      method: input.method,
      headers: cleanHeaders,
      ...(input.body !== undefined ? { body: JSON.stringify(input.body) } : {}),
    });
    return {
      status: response.status,
      body: await parseResponseBody(response),
      ...extractSetCookies(response.headers),
      location: response.headers.get('location') ?? undefined,
    };
  }

  async oauthCallback(
    provider: string,
    query: { code: string; state: string },
    requestId: string
  ): Promise<AuthServiceResult> {
    const search = new URLSearchParams({ code: query.code, state: query.state }).toString();
    return this.getPublic(`/v1/auth/oauth/${encodeURIComponent(provider)}/callback?${search}`, requestId);
  }

  async delete(path: string, userId: string, requestId: string): Promise<AuthServiceResult> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'DELETE',
      headers: { 'x-request-id': requestId, 'x-genx-user-id': userId }
    });
    return { status: response.status, body: await parseResponseBody(response) };
  }

  private async request(
    path: string,
    requestId: string,
    body?: unknown,
    cookie?: string,
    userId?: string
  ): Promise<AuthServiceResult> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: {
        ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
        'x-request-id': requestId,
        ...(cookie ? { cookie } : {}),
        ...(userId ? { 'x-genx-user-id': userId } : {})
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    return {
      status: response.status,
      body: await parseResponseBody(response),
      ...extractSetCookies(response.headers),
      location: response.headers.get('location') ?? undefined
    };
  }
}
