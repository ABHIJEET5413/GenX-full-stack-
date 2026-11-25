import { describe, expect, it } from 'vitest';
import { OAuthError, OAuthStarts } from './oauth.js';

describe('OAuth starts and code exchange', () => {
  it('returns an authorization-code URL only for configured providers', () => {
    const oauth = new OAuthStarts({
      google: {
        clientId: 'client',
        redirectUri: 'http://localhost:3001/v1/auth/oauth/google/callback',
        authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth'
      }
    });
    expect(oauth.authorizationUrl('google', 'state')).toContain('client_id=client');
    expect(oauth.authorizationUrl('github', 'state')).toBeNull();
  });

  it('produces deterministic mock profiles when ENABLE_MOCK_OAUTH is enabled', async () => {
    const oauth = new OAuthStarts({}, { enableMockOAuth: true });
    const first = await oauth.exchangeCode('google', 'auth-code-1');
    const again = await oauth.exchangeCode('google', 'auth-code-1');
    const other = await oauth.exchangeCode('github', 'auth-code-1');
    expect(first).toEqual(again);
    expect(first.provider).toBe('google');
    expect(first.email).toMatch(/^google-[a-f0-9]+@oauth\.genx\.test$/);
    expect(other.provider).toBe('github');
    expect(other.providerAccountId).not.toBe(first.providerAccountId);
  });

  it('rejects code exchange when provider secret is not configured and mock mode is off', async () => {
    const oauth = new OAuthStarts({
      google: {
        clientId: 'client',
        redirectUri: 'http://localhost:3001/v1/auth/oauth/google/callback',
        authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth'
      }
    });
    await expect(oauth.exchangeCode('google', 'code')).rejects.toBeInstanceOf(OAuthError);
    await expect(oauth.exchangeCode('gitlab', 'code')).rejects.toMatchObject({ code: 'OAUTH_PROVIDER_UNSUPPORTED' });
    await expect(oauth.exchangeCode('google', '   ')).rejects.toMatchObject({ code: 'OAUTH_CODE_INVALID' });
  });

  it('exchanges Google code via token and userinfo endpoints when secret is configured', async () => {
    const original = globalThis.fetch;
    const calls: Array<{ url: string; method: string; auth?: string }> = [];
    globalThis.fetch = async (input, init) => {
      const url = String(input);
      const headers = new Headers(init?.headers);
      calls.push({ url, method: init?.method ?? 'GET', ...(headers.get('authorization') ? { auth: headers.get('authorization')! } : {}) });
      if (url === 'https://oauth2.googleapis.com/token') {
        return new Response(JSON.stringify({ access_token: 'google-access-token' }), { status: 200 });
      }
      return new Response(JSON.stringify({ sub: 'g-123', email: 'Person@Example.com', email_verified: true, name: 'Person' }), { status: 200 });
    };
    try {
      const oauth = new OAuthStarts({
        google: {
          clientId: 'gid',
          clientSecret: 'gsec',
          redirectUri: 'http://localhost:3001/v1/auth/oauth/google/callback',
          authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth'
        }
      });
      const profile = await oauth.exchangeCode('google', 'real-code');
      expect(profile).toEqual({ provider: 'google', providerAccountId: 'g-123', email: 'person@example.com', name: 'Person' });
      expect(calls).toEqual([
        { url: 'https://oauth2.googleapis.com/token', method: 'POST' },
        { url: 'https://openidconnect.googleapis.com/v1/userinfo', method: 'GET', auth: 'Bearer google-access-token' }
      ]);
    } finally {
      globalThis.fetch = original;
    }
  });

  it('exchanges GitHub code and resolves primary verified email via /user/emails fallback', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = async (input) => {
      const url = String(input);
      if (url === 'https://github.com/login/oauth/access_token') {
        return new Response(JSON.stringify({ access_token: 'gh-access-token' }), { status: 200 });
      }
      if (url === 'https://api.github.com/user') {
        return new Response(JSON.stringify({ id: 9001, login: 'octogenx', email: null }), { status: 200 });
      }
      return new Response(JSON.stringify([
        { email: 'unverified@example.com', primary: false, verified: false },
        { email: 'Octo@Example.com', primary: true, verified: true }
      ]), { status: 200 });
    };
    try {
      const oauth = new OAuthStarts({
        github: {
          clientId: 'ghid',
          clientSecret: 'ghsec',
          redirectUri: 'http://localhost:3001/v1/auth/oauth/github/callback',
          authorizationEndpoint: 'https://github.com/login/oauth/authorize'
        }
      });
      const profile = await oauth.exchangeCode('github', 'gh-code');
      expect(profile).toEqual({ provider: 'github', providerAccountId: '9001', email: 'octo@example.com', name: 'octogenx' });
    } finally {
      globalThis.fetch = original;
    }
  });
});
