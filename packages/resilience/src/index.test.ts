import { describe, expect, it } from 'vitest';
import {
  assertSafeExternalUrl,
  CircuitBreaker,
  CircuitOpenError,
  DEFAULT_SECURITY_HEADERS,
  ensureTraceParent,
  retryWithJitter,
  SsrfBlockedError,
} from './index.js';

describe('@genx/resilience & security controls', () => {
  it('opens circuit breaker after threshold and recovers via HALF_OPEN', async () => {
    let clock = 1_000;
    const breaker = new CircuitBreaker('content-service', {
      failureThreshold: 2,
      resetTimeoutMs: 5_000,
      now: () => clock,
    });

    await expect(breaker.execute(async () => { throw new Error('down'); })).rejects.toThrow('down');
    await expect(breaker.execute(async () => { throw new Error('down'); })).rejects.toThrow('down');
    expect(breaker.currentState()).toBe('OPEN');
    await expect(breaker.execute(async () => 'ok')).rejects.toThrow(CircuitOpenError);

    clock += 5_500;
    expect(breaker.currentState()).toBe('HALF_OPEN');
    await expect(breaker.execute(async () => 'recovered')).resolves.toBe('recovered');
    expect(breaker.currentState()).toBe('CLOSED');
  });

  it('retries transient errors with bounded jitter backoff', async () => {
    let attempts = 0;
    const sleeps: number[] = [];
    const result = await retryWithJitter(
      async () => {
        attempts += 1;
        if (attempts < 3) throw new Error('transient');
        return 'done';
      },
      { maxAttempts: 4, baseDelayMs: 10, maxDelayMs: 50, sleep: async (ms) => { sleeps.push(ms); } },
    );
    expect(result).toBe('done');
    expect(attempts).toBe(3);
    expect(sleeps.length).toBe(2);
  });

  it('blocks SSRF targets (loopback, metadata IP, private RFC1918, file://) and accepts public HTTPS URLs', () => {
    expect(() => assertSafeExternalUrl('http://127.0.0.1:4000/secret')).toThrow(SsrfBlockedError);
    expect(() => assertSafeExternalUrl('http://169.254.169.254/latest/meta-data/')).toThrow(SsrfBlockedError);
    expect(() => assertSafeExternalUrl('http://10.0.0.12:8080')).toThrow(SsrfBlockedError);
    expect(() => assertSafeExternalUrl('http://172.16.0.5')).toThrow(SsrfBlockedError);
    expect(() => assertSafeExternalUrl('file:///etc/passwd')).toThrow(SsrfBlockedError);
    expect(assertSafeExternalUrl('https://genx.example/media/video.mp4').hostname).toBe('genx.example');
  });

  it('generates valid W3C traceparent headers and strict CSP security defaults', () => {
    const tp = ensureTraceParent(undefined);
    expect(tp).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);
    expect(ensureTraceParent(tp)).toBe(tp);
    expect(DEFAULT_SECURITY_HEADERS['x-frame-options']).toBe('DENY');
  });
});
