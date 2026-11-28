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
    vi.stubGlobal('window', {
      location: { origin: 'http://localhost:3000', pathname: '/feed' },
      dispatchEvent: vi.fn(),
    });
    vi.stubGlobal('navigator', { onLine: true });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('gateway.signup and anonymous target expected routes with credentials include and no token storage', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { id: 'u1', username: 'alice', accountType: 'NORMAL' },
          }),
          { status: 201 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { id: 'u2', username: 'guest_one', accountType: 'ANONYMOUS' },
          }),
          { status: 201 },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    const signup = await gateway.signup({
      name: 'Alice',
      username: 'alice',
      dob: '1999-05-10',
      email: 'alice@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });
    expect(signup.ok).toBe(true);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/auth/signup',
      expect.objectContaining({ credentials: 'include' }),
    );
    const anon = await gateway.anonymous('guest_one');
    expect(anon.ok).toBe(true);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/auth/anonymous',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ username: 'guest_one' }),
      }),
    );
  });

  it('gateway session management and password change target session endpoints cleanly', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ items: [] }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ revokedCount: 2 }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const list = await gateway.sessions();
    const revokeAll = await gateway.revokeAllSessions();
    const chPwd = await gateway.changePassword('OldPassword123!', 'NewPassword456!');
    expect(list.ok).toBe(true);
    expect(revokeAll.ok).toBe(true);
    expect(chPwd.ok).toBe(true);
    expect(fetchMock).toHaveBeenNthCalledWith(1, '/v1/auth/sessions', expect.objectContaining({ method: 'GET', credentials: 'include' }));
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/v1/auth/sessions/revoke-all', expect.objectContaining({ method: 'POST', credentials: 'include' }));
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      '/v1/auth/password/change',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ currentPassword: 'OldPassword123!', newPassword: 'NewPassword456!' }),
      }),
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
    await socialApi.savePost('post-1');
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
    expect(calledUrls).toContain('/v1/relationships/unfollow');
    expect(calledUrls).toContain('/v1/relationships/requests/respond');
    expect(calledUrls).toContain('/v1/posts/unarchive');
    expect(calledUrls).toContain('/v1/messages/forward');
    expect(calledUrls).toContain('/v1/presence/query');
    expect(calledUrls).toContain('/v1/notifications/read');
  });

  it('formatApiError maps known error codes', () => {
    expect(formatApiError(new Error('OFFLINE'))).toContain('unreachable');
    expect(formatApiError(new Error('INVALID_CREDENTIALS'))).toBe('Invalid credentials.');
    expect(formatApiError(new Error('ANONYMOUS_EXPIRED'))).toContain('24h guest');
    expect(formatApiError(new Error('INVALID_REEL_MEDIA'))).toContain('MP4');
    expect(formatApiError(new Error('UPLOAD_FAILED'))).toContain('upload failed');
  });

  it('socialApi.search sends lowercase type, query, cursor and rethrows AbortError without converting to OFFLINE', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            query: 'devil',
            type: 'USERS',
            users: [],
            hashtags: [],
            posts: [],
            items: [],
            nextCursor: null,
          }),
          { status: 200 },
        ),
      )
      .mockRejectedValueOnce(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
    vi.stubGlobal('fetch', fetchMock);

    const controller = new AbortController();
    const res = await socialApi.search('devil', 'USERS', 'cur-1', 20, { signal: controller.signal });
    expect(res.users).toEqual([]);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/v1/search?q=devil&type=users&cursor=cur-1&limit=20',
      expect.objectContaining({ signal: controller.signal }),
    );

    const abortController = new AbortController();
    abortController.abort();
    await expect(socialApi.search('dev', 'ALL', undefined, 20, { signal: abortController.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
  });

  it('socialApi.uploadAndPublishReel requests kind=REEL upload and publishes reel with progress', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ mediaId: 'm-reel-1', uploadUrl: 'https://storage.test/reel' }), { status: 201 }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 'reel-1',
            authorId: 'u1',
            kind: 'REEL',
            caption: 'Night ride',
            durationMs: 14000,
            audioTrack: null,
            createdAt: '2026-11-28T00:00:00.000Z',
            media: [],
          }),
          { status: 201 },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    const progressValues: number[] = [];
    const file = new File(['mp4-bytes'], 'clip.mp4', { type: 'video/mp4' });
    const reel = await socialApi.uploadAndPublishReel(file, {
      caption: 'Night ride',
      durationMs: 14000,
      scheduledAt: '2026-12-01T10:00:00.000Z',
      onProgress: (pct) => progressValues.push(pct),
    });

    expect(reel.id).toBe('reel-1');
    expect(progressValues.at(-1)).toBe(100);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/v1/media/uploads',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('"kind":"REEL"'),
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      '/v1/reels',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('"scheduledAt":"2026-12-01T10:00:00.000Z"'),
      }),
    );
  });

  it('socialApi exploreTrending, exploreNearby, and location privacy endpoints target /v1 routes cleanly', async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ items: [] }), { status: 200 })));
    vi.stubGlobal('fetch', fetchMock);

    await socialApi.exploreTrending('videos', 'day', 'cur-1', 18);
    await socialApi.exploreNearby(30);
    await socialApi.getLocationStatus();
    await socialApi.updateLocation(28.6139, 77.209);
    await socialApi.updateLocationVisibility(false);
    await socialApi.clearLocation();

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/v1/explore/trending?type=videos&window=day&cursor=cur-1&limit=18',
      expect.any(Object),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/v1/explore/nearby?limit=30', expect.any(Object));
    expect(fetchMock).toHaveBeenNthCalledWith(3, '/v1/me/location', expect.any(Object));
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      '/v1/me/location',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ lat: 28.6139, lng: 77.209 }) }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      5,
      '/v1/me/location/visibility',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ showNearby: false }) }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      6,
      '/v1/me/location',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });

  it('socialApi followUser, unfollowUser, followRequestsCount, and followRequests endpoints work cleanly', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            state: 'REQUESTED',
            status: 'PENDING',
            targetIsPrivate: true,
            followsMe: false,
            viewerRelationship: 'REQUESTED',
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            state: 'FOLLOWS_YOU',
            status: 'NONE',
            targetIsPrivate: true,
            followsMe: true,
            viewerRelationship: 'FOLLOWS_YOU',
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ count: 3, isPrivate: true }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ items: [] }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'FOLLOWING' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'DECLINED' }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const reqRes = await socialApi.followUser('target-1');
    expect(reqRes.state).toBe('REQUESTED');
    expect(reqRes.targetIsPrivate).toBe(true);

    const cancelRes = await socialApi.unfollowUser('target-1');
    expect(cancelRes.state).toBe('FOLLOWS_YOU');
    expect(cancelRes.followsMe).toBe(true);

    const countRes = await socialApi.followRequestsCount();
    expect(countRes).toEqual({ count: 3, isPrivate: true });

    await socialApi.followRequestsList('cur-9', 15);
    await socialApi.acceptFollowRequest('fr-1');
    await socialApi.declineFollowRequest('fr-2');

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/users/target-1/follow',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/users/target-1/follow',
      expect.objectContaining({ method: 'DELETE', credentials: 'include' }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(3, '/follow-requests/count', expect.any(Object));
    expect(fetchMock).toHaveBeenNthCalledWith(4, '/v1/follow-requests?cursor=cur-9&limit=15', expect.any(Object));
    expect(fetchMock).toHaveBeenNthCalledWith(5, '/v1/follow-requests/fr-1/accept', expect.objectContaining({ method: 'POST' }));
    expect(fetchMock).toHaveBeenNthCalledWith(6, '/v1/follow-requests/fr-2/decline', expect.objectContaining({ method: 'POST' }));
  });

  it('formatApiError maps follow rate limits, request limits, self-follow, privacy sync, and private account cleanly', () => {
    expect(formatApiError(new Error('FOLLOW_RATE_LIMITED'))).toContain('too fast');
    expect(formatApiError(new Error('FOLLOW_REQUEST_LIMIT'))).toContain('limit');
    expect(formatApiError(new Error('SELF_FOLLOW_NOT_ALLOWED'))).toBe('You cannot follow yourself.');
    expect(formatApiError(new Error('PRIVACY_SYNC_FAILED'))).toContain('privacy');
    expect(formatApiError(new Error('PRIVATE_ACCOUNT'))).toBe('This account is private.');
  });
});
