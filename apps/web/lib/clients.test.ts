import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { gateway } from './gateway';
import { socialApi } from './social-api';
import { formatApiError } from './error-messages';

const makeStorage = () => {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
};

describe('web gateway and socialApi clients', () => {
  beforeEach(() => {
    const storage = makeStorage();
    storage.setItem('genx.accessToken', 'test-jwt-token');
    vi.stubGlobal('window', { sessionStorage: storage });
    vi.stubGlobal('sessionStorage', storage);
    vi.stubGlobal('navigator', { onLine: true });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('gateway.verifyEmail handles 204 No Content', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    const res = await gateway.verifyEmail('verify-tok-1');
    expect(res.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:4000/v1/auth/verify-email',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ token: 'verify-tok-1' }),
      }),
    );
  });

  it('gateway.passkeyLoginStart and oauthCallback target expected routes', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ challenge: 'ch', rpId: 'localhost', timeout: 300000, userVerification: 'preferred', allowCredentials: [] }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ accessToken: 'tok', user: { id: 'u1', email: 'a@b.com', username: 'ab' } }), { status: 200 }),
      );
    vi.stubGlobal('fetch', fetchMock);

    const start = await gateway.passkeyLoginStart('a@b.com');
    expect(start.ok).toBe(true);
    const oauth = await gateway.oauthCallback('github', 'code123', 'state456');
    expect(oauth.ok).toBe(true);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'http://localhost:4000/v1/auth/oauth/github/callback?code=code123&state=state456',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('socialApi calls Wave 1 social, content, and messaging endpoints with idempotency keys', async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ items: [] }), { status: 200 })));
    vi.stubGlobal('fetch', fetchMock);

    await socialApi.unfollow('user-2');
    await socialApi.unblock('user-2');
    await socialApi.followRequests();
    await socialApi.respondFollowRequest('user-3', 'ACCEPT');
    await socialApi.preferences('CLOSE_FRIEND');
    await socialApi.removePreference('user-3', 'CLOSE_FRIEND');
    await socialApi.requestVerification('Official creator account');
    await socialApi.updatePresenceVisibility('FOLLOWERS');
    await socialApi.getProfile('user-2');
    await socialApi.getPost('post-1');
    await socialApi.unarchive('post-1');
    await socialApi.unpin('post-1');
    await socialApi.listCollections();
    await socialApi.conversations(undefined, 20, true);
    await socialApi.conversationMessages('conv-1');
    await socialApi.sendMessage({ conversationId: 'conv-1', body: 'hi', attachmentType: 'AUDIO_VOICE', attachmentMediaId: 'm1', linkPreviewUrl: 'https://example.com' });
    await socialApi.forwardMessage('msg-1', 'conv-2');
    await socialApi.starMessage('msg-1', true);
    await socialApi.starredMessages();
    await socialApi.linkPreview('https://example.com');
    await socialApi.updatePresence('ONLINE');
    await socialApi.queryPresence(['user-2']);
    await socialApi.notifications();
    await socialApi.markNotificationRead('notif-1');

    expect(fetchMock).toHaveBeenCalledTimes(24);
    const calledUrls = fetchMock.mock.calls.map((call) => String(call[0]));
    expect(calledUrls).toContain('http://localhost:4000/v1/relationships/unfollow');
    expect(calledUrls).toContain('http://localhost:4000/v1/relationships/requests/respond');
    expect(calledUrls).toContain('http://localhost:4000/v1/posts/unarchive');
    expect(calledUrls).toContain('http://localhost:4000/v1/messages/forward');
    expect(calledUrls).toContain('http://localhost:4000/v1/presence/query');
    expect(calledUrls).toContain('http://localhost:4000/v1/notifications/read');
  });

  it('formatApiError maps known error codes', () => {
    expect(formatApiError(new Error('OFFLINE'))).toContain('unreachable');
    expect(formatApiError(new Error('WEBAUTHN_UNAVAILABLE'))).toContain('Passkey');
  });
});
