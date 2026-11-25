import { describe, expect, it } from 'vitest';
import { TokenService, readRefreshCookie, refreshCookie } from './tokens.js';

describe('token service', () => {
  const tokens = new TokenService('a-long-development-secret-that-is-not-for-production');
  it('issues a 15-minute access token with a session claim', async () => {
    const value = await tokens.issueAccessToken({ subject: 'user-1', sessionId: 'session-1' });
    await expect(tokens.verifyAccessToken(value)).resolves.toEqual({ subject: 'user-1', sessionId: 'session-1', isTeen: false });
  });
  it('creates opaque refresh values and a host-only secure cookie policy', () => {
    const refresh = tokens.createRefreshToken();
    expect(refresh.value).not.toBe(refresh.digest);
    expect(tokens.digestRefreshToken(refresh.value)).toBe(refresh.digest);
    expect(refreshCookie(refresh.value, true)).toMatchObject({ httpOnly: true, secure: true, sameSite: 'strict', path: '/' });
  });
  it('reads only the named refresh cookie', () => { expect(readRefreshCookie('other=x; __Host-genx_refresh=refresh-value')).toBe('refresh-value'); });
  it('does not accept access tokens as email-verification tokens', async () => { const access = await tokens.issueAccessToken({ subject: 'user-1', sessionId: 'session-1' }); await expect(tokens.verifyEmailVerificationToken(access)).rejects.toThrow('Invalid verification token'); });
  it('binds OAuth state tokens to purpose and provider', async () => {
    const state = await tokens.issueOAuthStateToken('google');
    await expect(tokens.verifyOAuthStateToken(state, 'google')).resolves.toMatch(/^oauth:google:/);
    await expect(tokens.verifyOAuthStateToken(state, 'github')).rejects.toThrow('Invalid OAuth state token');
    const verify = await tokens.issueEmailVerificationToken('user-1');
    await expect(tokens.verifyOAuthStateToken(verify, 'google')).rejects.toThrow('Invalid OAuth state token');
  });
});
