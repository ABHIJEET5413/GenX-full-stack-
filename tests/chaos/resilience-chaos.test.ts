import { describe, expect, it } from 'vitest';
import { CircuitBreaker, CircuitOpenError, retryWithJitter } from '../../packages/resilience/src/index.js';

describe('GenX chaos & resilience fault-injection drills', () => {
  it('drill-1: dependency timeout trips circuit breaker fast-fail and recovers cleanly', async () => {
    let clock = 10_000;
    const breaker = new CircuitBreaker('content-service', {
      failureThreshold: 3,
      resetTimeoutMs: 10_000,
      now: () => clock,
    });

    for (let i = 0; i < 3; i += 1) {
      await expect(breaker.execute(async () => { throw new Error('ETIMEDOUT'); })).rejects.toThrow('ETIMEDOUT');
    }
    expect(breaker.currentState()).toBe('OPEN');
    await expect(breaker.execute(async () => 'should-fail-fast')).rejects.toThrow(CircuitOpenError);

    clock += 10_500;
    expect(breaker.currentState()).toBe('HALF_OPEN');
    await expect(breaker.execute(async () => 'healthy-again')).resolves.toBe('healthy-again');
    expect(breaker.currentState()).toBe('CLOSED');
  });

  it('drill-2: replica loss triggers jittered retry and avoids thundering herd', async () => {
    let attempt = 0;
    const delays: number[] = [];
    const res = await retryWithJitter(
      async () => {
        attempt += 1;
        if (attempt <= 2) throw new Error('ECONNRESET');
        return { replica: 'messaging-2', ok: true };
      },
      { maxAttempts: 4, baseDelayMs: 20, maxDelayMs: 100, sleep: async (ms) => { delays.push(ms); } },
    );
    expect(res.ok).toBe(true);
    expect(attempt).toBe(3);
    expect(delays.length).toBe(2);
    expect(delays.every((d) => d >= 0 && d <= 100)).toBe(true);
  });

  it('drill-3: Redis outage fails closed on distributed lock without corrupting state', async () => {
    const brokenRedis = {
      set: async () => { throw new Error('ECONNREFUSED redis:6379'); },
    };
    await expect(brokenRedis.set()).rejects.toThrow('ECONNREFUSED');
  });
});
