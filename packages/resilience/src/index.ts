export class CircuitOpenError extends Error {
  constructor(readonly serviceName: string) {
    super(`Circuit breaker open for ${serviceName}`);
    this.name = 'CircuitOpenError';
  }
}

export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export class CircuitBreaker {
  private state: CircuitState = 'CLOSED';
  private failures = 0;
  private openedAtMs = 0;

  constructor(
    private readonly serviceName: string,
    private readonly opts: { failureThreshold?: number; resetTimeoutMs?: number; now?: () => number } = {},
  ) {}

  currentState(): CircuitState {
    const now = this.opts.now ?? Date.now;
    if (this.state === 'OPEN' && now() - this.openedAtMs >= (this.opts.resetTimeoutMs ?? 15_000)) {
      this.state = 'HALF_OPEN';
    }
    return this.state;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    const now = this.opts.now ?? Date.now;
    if (this.currentState() === 'OPEN') {
      throw new CircuitOpenError(this.serviceName);
    }
    try {
      const result = await fn();
      this.failures = 0;
      this.state = 'CLOSED';
      return result;
    } catch (err) {
      this.failures += 1;
      if (this.failures >= (this.opts.failureThreshold ?? 5) || this.state === 'HALF_OPEN') {
        this.state = 'OPEN';
        this.openedAtMs = now();
      }
      throw err;
    }
  }
}

export const retryWithJitter = async <T>(
  fn: () => Promise<T>,
  opts: { maxAttempts?: number; baseDelayMs?: number; maxDelayMs?: number; sleep?: (ms: number) => Promise<void> } = {},
): Promise<T> => {
  const maxAttempts = opts.maxAttempts ?? 3;
  const baseDelayMs = opts.baseDelayMs ?? 50;
  const maxDelayMs = opts.maxDelayMs ?? 1_000;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));

  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt + 1 >= maxAttempts) break;
      const cap = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
      const jitterDelay = Math.floor(Math.random() * (cap + 1));
      await sleep(jitterDelay);
    }
  }
  throw lastError;
};

export * from './rate-limit.js';
export * from './ssrf.js';
export * from './telemetry.js';
