import type { RegisterRequest } from '@genx/shared-types';

export type AuthServiceResult = { status: number; body: unknown; setCookie?: string | undefined };
export interface AuthServiceClient {
  register(input: RegisterRequest, requestId: string): Promise<AuthServiceResult>;
  login(input: { email: string; password: string }, requestId: string): Promise<AuthServiceResult>;
  refresh(cookie: string | undefined, requestId: string): Promise<AuthServiceResult>;
}

export class HttpAuthServiceClient implements AuthServiceClient {
  constructor(private readonly baseUrl: string) {}
  async register(input: RegisterRequest, requestId: string): Promise<AuthServiceResult> {
    return this.request('/v1/auth/register', requestId, input);
  }
  async login(input: { email: string; password: string }, requestId: string): Promise<AuthServiceResult> { return this.request('/v1/auth/login', requestId, input); }
  async refresh(cookie: string | undefined, requestId: string): Promise<AuthServiceResult> { return this.request('/v1/auth/refresh', requestId, undefined, cookie); }
  private async request(path: string, requestId: string, body?: unknown, cookie?: string): Promise<AuthServiceResult> {
    const response = await fetch(`${this.baseUrl}${path}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-request-id': requestId, ...(cookie ? { cookie } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    return { status: response.status, body: await response.json(), setCookie: response.headers.get('set-cookie') ?? undefined };
  }
}
