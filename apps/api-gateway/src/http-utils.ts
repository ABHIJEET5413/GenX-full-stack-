import { CircuitBreaker, retryWithJitter } from '@genx/resilience';

export type ServiceResult = { status: number; body: unknown };

export const parseResponseBody = async (response: Response): Promise<unknown> => {
  if (response.status === 204 || response.status === 304) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
};

export class BaseHttpServiceClient {
  private breaker: CircuitBreaker;

  constructor(
    protected readonly baseUrl: string,
    private readonly timeoutMs = 5_000,
  ) {
    this.breaker = new CircuitBreaker(baseUrl, { failureThreshold: 5, resetTimeoutMs: 15_000 });
  }

  resetCircuit(): void {
    this.breaker = new CircuitBreaker(this.baseUrl, { failureThreshold: 5, resetTimeoutMs: 15_000 });
  }

  async request(
    path: string,
    userId: string,
    requestId: string,
    body: unknown,
    isTeen?: boolean,
    extraHeaders?: Record<string, string>,
  ): Promise<ServiceResult> {
    return this.sendWithBody('POST', path, userId, requestId, body, isTeen, extraHeaders);
  }

  async patch(
    path: string,
    userId: string,
    requestId: string,
    body: unknown,
    isTeen?: boolean,
    extraHeaders?: Record<string, string>,
  ): Promise<ServiceResult> {
    return this.sendWithBody('PATCH', path, userId, requestId, body, isTeen, extraHeaders);
  }

  private async sendWithBody(
    method: 'POST' | 'PATCH',
    path: string,
    userId: string,
    requestId: string,
    body: unknown,
    isTeen?: boolean,
    extraHeaders?: Record<string, string>,
  ): Promise<ServiceResult> {
    return this.breaker.execute(async () => {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        signal: AbortSignal.timeout(this.timeoutMs),
        headers: {
          ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
          'x-request-id': requestId,
          'x-genx-user-id': userId,
          ...(isTeen ? { 'x-genx-teen': 'true' } : {}),
          ...(extraHeaders ?? {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
      return { status: response.status, body: await parseResponseBody(response) };
    });
  }

  async get(path: string, userId: string, requestId: string, extraHeaders?: Record<string, string>): Promise<ServiceResult> {
    return this.breaker.execute(() =>
      retryWithJitter(async () => {
        const response = await fetch(`${this.baseUrl}${path}`, {
          signal: AbortSignal.timeout(this.timeoutMs),
          headers: { 'x-request-id': requestId, 'x-genx-user-id': userId, ...(extraHeaders ?? {}) }
        });
        return { status: response.status, body: await parseResponseBody(response) };
      }, { maxAttempts: 2, baseDelayMs: 25, maxDelayMs: 100 }),
    );
  }

  async delete(path: string, userId: string, requestId: string): Promise<ServiceResult> {
    return this.breaker.execute(async () => {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(this.timeoutMs),
        headers: { 'x-request-id': requestId, 'x-genx-user-id': userId }
      });
      return { status: response.status, body: await parseResponseBody(response) };
    });
  }
}
