import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatApiError } from './error-messages';
import { gateway } from './gateway';

describe('gateway auth cold-start resilience', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('automatically retries on 502 HTML cold-start response, notifies onWakingUp, and succeeds', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('<html>502 Bad Gateway</html>', { status: 502 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: {
              id: 'u-1',
              username: 'devil2',
              accountType: 'NORMAL',
              name: 'abhijeet',
              email: 'a@example.com',
              emailVerified: true,
              dob: '2000-01-01',
              expiresAt: null,
              createdAt: '2026-01-01T00:00:00.000Z',
              isTeen: false,
            },
            accessToken: 'placeholder-test-session',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      );

    const onWakingUp = vi.fn();
    const res = await gateway.loginV2('DEVIL2', 'placeholder-pass', undefined, {
      onWakingUp,
      retryDelaysMs: [1, 1],
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(onWakingUp).toHaveBeenCalledWith(1);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.data.user.username).toBe('devil2');
  });

  it('returns SERVER_WAKING_UP with clear copy when cold-start 503 persists', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () => new Response(JSON.stringify({ code: 'AUTH_SERVICE_UNAVAILABLE' }), { status: 503 }),
    );

    const res = await gateway.loginV2('DEVIL2', 'placeholder-pass', undefined, {
      retryDelaysMs: [1, 1],
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe('SERVER_WAKING_UP');
      expect(formatApiError(new Error(res.code), res.message)).toContain('waking up');
    }
  });

  it('does not retry on 401 INVALID_CREDENTIALS', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' }), { status: 401 }),
    );

    const onWakingUp = vi.fn();
    const res = await gateway.loginV2('DEVIL2', 'wrong-pass', undefined, {
      onWakingUp,
      retryDelaysMs: [1, 1],
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(onWakingUp).not.toHaveBeenCalled();
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe('INVALID_CREDENTIALS');
  });
});
