import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { WatchLiveKitTokenService } from './livekit.js';
import { MemoryWatchRepository } from './memory-repository.js';
import { WatchRateLimiter } from './rate-limit.js';

const HOST = '11111111-1111-4111-8111-111111111111';
const FRIEND_A = '22222222-2222-4222-8222-222222222222';
const FRIEND_B = '33333333-3333-4333-8333-333333333333';
const STRANGER = '44444444-4444-4444-8444-444444444444';

describe('watch-service private rooms, invites, sync, XSS, limits & lifecycle', () => {
  it('enforces invite-only privacy, handles DM accept/ignore, syncs YouTube playback, sanitizes XSS chat, and cleans up rooms', async () => {
    let clock = 1_770_000_000_000;
    const repo = new MemoryWatchRepository(() => clock);
    const livekit = new WatchLiveKitTokenService('wss://livekit.example.com', 'lk-test-key', `${randomUUID()}${randomUUID()}`);
    const app = buildApp({ repository: repo, livekit, rateLimiter: new WatchRateLimiter() });

    // 1. Host creates a private YouTube Watch Together room
    const createRes = await app.inject({
      method: 'POST',
      url: '/v1/watch/parties',
      headers: { 'x-genx-user-id': HOST },
      payload: {
        title: 'Friday Movie Night',
        sourceType: 'YOUTUBE',
        sourceUrl: 'https://youtu.be/dQw4w9WgXcQ',
        videoTitle: 'Classic Track',
        hostUsername: 'host_user',
        hostDisplayName: 'Host User',
        idempotencyKey: randomUUID(),
      },
    });
    expect(createRes.statusCode).toBe(201);
    const party = createRes.json();
    expect(party.isPrivate).toBe(true);
    expect(party.videoId).toBe('dQw4w9WgXcQ');
    expect(party.controlPolicy).toBe('HOST_ONLY');

    // 2. Non-invited stranger CANNOT list, view, join, read chat, or mint LiveKit token!
    const strangerList = await app.inject({ method: 'GET', url: '/v1/watch/parties', headers: { 'x-genx-user-id': STRANGER } });
    expect(strangerList.json().items).toHaveLength(0);
    expect((await app.inject({ method: 'GET', url: `/v1/watch/parties/${party.id}`, headers: { 'x-genx-user-id': STRANGER } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'POST', url: `/v1/watch/parties/${party.id}/join`, headers: { 'x-genx-user-id': STRANGER }, payload: {} })).statusCode).toBe(403);
    expect((await app.inject({ method: 'GET', url: `/v1/watch/parties/${party.id}/chat`, headers: { 'x-genx-user-id': STRANGER } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'POST', url: `/v1/watch/parties/${party.id}/livekit-token`, headers: { 'x-genx-user-id': STRANGER } })).statusCode).toBe(403);

    // 3. Host invites FRIEND_A and FRIEND_B
    const invRes = await app.inject({
      method: 'POST',
      url: `/v1/watch/parties/${party.id}/invites`,
      headers: { 'x-genx-user-id': HOST },
      payload: { recipientIds: [FRIEND_A, FRIEND_B], idempotencyKey: randomUUID() },
    });
    expect(invRes.statusCode).toBe(201);
    const invA = invRes.json().invites.find((i: { inviteeId: string }) => i.inviteeId === FRIEND_A);
    const invB = invRes.json().invites.find((i: { inviteeId: string }) => i.inviteeId === FRIEND_B);
    expect(invA.status).toBe('PENDING');
    expect(invB.status).toBe('PENDING');

    // 4. FRIEND_B ignores invite -> status becomes IGNORED and cannot join anymore
    const ignoreRes = await app.inject({
      method: 'POST',
      url: `/v1/watch/invites/${invB.id}/respond`,
      headers: { 'x-genx-user-id': FRIEND_B },
      payload: { action: 'IGNORE', idempotencyKey: randomUUID() },
    });
    expect(ignoreRes.statusCode).toBe(200);
    expect(ignoreRes.json().invite.status).toBe('IGNORED');
    expect((await app.inject({ method: 'POST', url: `/v1/watch/parties/${party.id}/join`, headers: { 'x-genx-user-id': FRIEND_B }, payload: {} })).statusCode).toBe(410);

    // 5. FRIEND_A accepts invite -> joins room with mic/cam OFF by default
    const acceptRes = await app.inject({
      method: 'POST',
      url: `/v1/watch/invites/${invA.id}/respond`,
      headers: { 'x-genx-user-id': FRIEND_A },
      payload: { action: 'ACCEPT', username: 'friend_a', displayName: 'Friend A', idempotencyKey: randomUUID() },
    });
    expect(acceptRes.statusCode).toBe(200);
    expect(acceptRes.json().invite.status).toBe('ACCEPTED');
    expect(acceptRes.json().party.memberCount).toBe(2);
    expect(acceptRes.json().party.members.every((m: { micEnabled: boolean; camEnabled: boolean }) => !m.micEnabled && !m.camEnabled)).toBe(true);

    // 6. Playback permissions: HOST_ONLY blocks FRIEND_A, allows HOST; switching to EVERYONE allows FRIEND_A
    const guestSyncDenied = await app.inject({
      method: 'POST',
      url: `/v1/watch/parties/${party.id}/sync`,
      headers: { 'x-genx-user-id': FRIEND_A },
      payload: { status: 'PLAYING', positionMs: 5000, playbackRate: 1, expectedVersion: 1, idempotencyKey: randomUUID() },
    });
    expect(guestSyncDenied.statusCode).toBe(403);

    const hostPlay = await app.inject({
      method: 'POST',
      url: `/v1/watch/parties/${party.id}/sync`,
      headers: { 'x-genx-user-id': HOST },
      payload: { status: 'PLAYING', positionMs: 12_000, playbackRate: 1, expectedVersion: 1, idempotencyKey: randomUUID() },
    });
    expect(hostPlay.statusCode).toBe(200);
    expect(hostPlay.json().version).toBe(2);

    // Clock advances 4s -> effectivePositionMs reports 16_000ms for late joiner/resync
    clock += 4_000;
    const fetched = await app.inject({ method: 'GET', url: `/v1/watch/parties/${party.id}`, headers: { 'x-genx-user-id': FRIEND_A } });
    expect(fetched.json().effectivePositionMs).toBe(16_000);

    // 7. Chat strips HTML/script XSS cleanly & LiveKit token mints for active member
    const chatRes = await app.inject({
      method: 'POST',
      url: `/v1/watch/parties/${party.id}/chat`,
      headers: { 'x-genx-user-id': FRIEND_A },
      payload: { body: '<script>alert(1)</script><b>Hello</b> friends!', senderUsername: 'friend_a', idempotencyKey: randomUUID() },
    });
    expect(chatRes.statusCode).toBe(201);
    expect(chatRes.json().body).toBe('Hello friends!');

    const lkRes = await app.inject({ method: 'POST', url: `/v1/watch/parties/${party.id}/livekit-token`, headers: { 'x-genx-user-id': FRIEND_A } });
    expect(lkRes.statusCode).toBe(200);
    expect(typeof lkRes.json().token).toBe('string');

    // 8. Host leaves while FRIEND_A remains -> auto-transfers host to FRIEND_A; when FRIEND_A leaves -> room ends!
    const hostLeave = await app.inject({ method: 'POST', url: `/v1/watch/parties/${party.id}/leave`, headers: { 'x-genx-user-id': HOST }, payload: {} });
    expect(hostLeave.statusCode).toBe(200);
    expect(hostLeave.json().roomEnded).toBe(false);
    expect(hostLeave.json().newHostId).toBe(FRIEND_A);

    const lastLeave = await app.inject({ method: 'POST', url: `/v1/watch/parties/${party.id}/leave`, headers: { 'x-genx-user-id': FRIEND_A }, payload: {} });
    expect(lastLeave.statusCode).toBe(200);
    expect(lastLeave.json().roomEnded).toBe(true);
    expect(lastLeave.json().party.roomState).toBe('ENDED');

    await app.close();
  });

  it('enforces invite spam rate limits and host ban enforcement', async () => {
    const repo = new MemoryWatchRepository();
    const app = buildApp({ repository: repo, rateLimiter: new WatchRateLimiter() });
    const created = (await app.inject({
      method: 'POST',
      url: '/v1/watch/parties',
      headers: { 'x-genx-user-id': HOST },
      payload: { title: 'Test Room', sourceType: 'YOUTUBE', sourceUrl: 'dQw4w9WgXcQ', idempotencyKey: randomUUID() },
    })).json();

    // Invite FRIEND_A, join, then host bans FRIEND_A -> immediately barred from room
    const inv = (await app.inject({
      method: 'POST',
      url: `/v1/watch/parties/${created.id}/invites`,
      headers: { 'x-genx-user-id': HOST },
      payload: { recipientIds: [FRIEND_A], idempotencyKey: randomUUID() },
    })).json().invites[0];
    await app.inject({ method: 'POST', url: `/v1/watch/invites/${inv.id}/respond`, headers: { 'x-genx-user-id': FRIEND_A }, payload: { action: 'ACCEPT', idempotencyKey: randomUUID() } });

    const banRes = await app.inject({
      method: 'POST',
      url: `/v1/watch/parties/${created.id}/moderate`,
      headers: { 'x-genx-user-id': HOST },
      payload: { targetUserId: FRIEND_A, action: 'BAN', idempotencyKey: randomUUID() },
    });
    expect(banRes.statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: `/v1/watch/parties/${created.id}`, headers: { 'x-genx-user-id': FRIEND_A } })).statusCode).toBe(403);

    // Trigger invite rate limit (> 15 requests in 10 min)
    let hit429 = false;
    for (let i = 0; i < 16; i += 1) {
      const r = await app.inject({
        method: 'POST',
        url: `/v1/watch/parties/${created.id}/invites`,
        headers: { 'x-genx-user-id': HOST },
        payload: { recipientIds: [FRIEND_B], idempotencyKey: randomUUID() },
      });
      if (r.statusCode === 429) { hit429 = true; break; }
    }
    expect(hit429).toBe(true);
    await app.close();
  });
});
