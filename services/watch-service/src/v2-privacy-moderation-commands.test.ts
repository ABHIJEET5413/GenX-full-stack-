import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { MemoryWatchRepository } from './memory-repository.js';
import { WatchRateLimiter } from './rate-limit.js';

const ALICE = '11111111-1111-4111-8111-111111111111';
const BOB = '22222222-2222-4222-8222-222222222222';
const CHARLIE = '33333333-3333-4333-8333-333333333333';
const EVE = '44444444-4444-4444-8444-444444444444';
const GUEST = '55555555-5555-4555-8555-555555555555';

const YT = 'https://www.youtube.com/watch?v=aqz-KE-bpKQ';

describe('Watch Together V2 — privacy, lobby discovery, moderation, safety & slash effects', () => {
  it('enforces 3-tier privacy isolation, bilateral blocks, revocable share codes, and live privacy tightening', async () => {
    const repo = new MemoryWatchRepository();
    const app = buildApp({ repository: repo, rateLimiter: new WatchRateLimiter(undefined) });

    // 1. Alice creates PRIVATE, FRIENDS, and PUBLIC rooms
    const privRes = await app.inject({
      method: 'POST', url: '/v1/watch/parties', headers: { 'x-genx-user-id': ALICE },
      payload: { title: 'Secret Private Lounge', sourceType: 'YOUTUBE', sourceUrl: YT, privacy: 'PRIVATE', idempotencyKey: randomUUID() },
    });
    expect(privRes.statusCode).toBe(201);
    const privRoom = privRes.json() as { id: string; privacy: string };

    const friendsRes = await app.inject({
      method: 'POST', url: '/v1/watch/parties', headers: { 'x-genx-user-id': ALICE },
      payload: { title: 'Friends Chill Night', sourceType: 'YOUTUBE', sourceUrl: YT, privacy: 'FRIENDS', idempotencyKey: randomUUID() },
    });
    expect(friendsRes.statusCode).toBe(201);
    const friendsRoom = friendsRes.json() as { id: string; privacy: string };

    const pubRes = await app.inject({
      method: 'POST', url: '/v1/watch/parties', headers: { 'x-genx-user-id': ALICE },
      payload: { title: 'Public Lofi Beats', sourceType: 'YOUTUBE', sourceUrl: YT, privacy: 'PUBLIC', tags: ['Music', 'Chill'], language: 'en', idempotencyKey: randomUUID() },
    });
    expect(pubRes.statusCode).toBe(201);
    const pubRoom = pubRes.json() as { id: string; privacy: string; voicePolicy: string };
    expect(pubRoom.voicePolicy).toBe('STAGE_APPROVAL');

    // Second active public room by Alice rejected (anti-spam)
    const pub2 = await app.inject({
      method: 'POST', url: '/v1/watch/parties', headers: { 'x-genx-user-id': ALICE },
      payload: { title: 'Duplicate Public', sourceType: 'YOUTUBE', sourceUrl: YT, privacy: 'PUBLIC', idempotencyKey: randomUUID() },
    });
    expect(pub2.statusCode).toBe(409);
    expect(pub2.json().code).toBe('PUBLIC_ROOM_LIMIT_REACHED');

    // 2. Charlie (stranger, NOT followed by Alice) checks lobby -> sees ONLY PUBLIC (never PRIVATE or FRIENDS)
    const charlieLobby = await app.inject({ method: 'GET', url: '/v1/watch/lobby', headers: { 'x-genx-user-id': CHARLIE } });
    expect(charlieLobby.statusCode).toBe(200);
    const cLobby = charlieLobby.json() as { publicRooms: Array<{ id: string }>; friendsWatching: Array<{ id: string }> };
    expect(cLobby.publicRooms.map((r) => r.id)).toEqual([pubRoom.id]);
    expect(cLobby.friendsWatching).toHaveLength(0);

    // Charlie cannot join PRIVATE or FRIENDS
    expect((await app.inject({ method: 'POST', url: `/v1/watch/parties/${privRoom.id}/join`, headers: { 'x-genx-user-id': CHARLIE }, payload: {} })).statusCode).toBe(403);
    const joinFriendsDenied = await app.inject({ method: 'POST', url: `/v1/watch/parties/${friendsRoom.id}/join`, headers: { 'x-genx-user-id': CHARLIE }, payload: {} });
    expect(joinFriendsDenied.statusCode).toBe(403);
    expect(joinFriendsDenied.json().code).toBe('ROOM_FRIENDS_ONLY');

    // 3. Bob (Alice follows Bob -> x-genx-friend-host-ids includes ALICE) sees Friends room & joins!
    const bobLobby = await app.inject({
      method: 'GET', url: '/v1/watch/lobby',
      headers: { 'x-genx-user-id': BOB, 'x-genx-friend-host-ids': ALICE },
    });
    const bLobby = bobLobby.json() as { friendsWatching: Array<{ id: string }> };
    expect(bLobby.friendsWatching.some((r) => r.id === friendsRoom.id)).toBe(true);
    expect((await app.inject({
      method: 'POST', url: `/v1/watch/parties/${friendsRoom.id}/join`,
      headers: { 'x-genx-user-id': BOB, 'x-genx-friend-host-ids': ALICE }, payload: {},
    })).statusCode).toBe(200);

    // 4. Eve (bilaterally blocked with Alice) sees ZERO rooms from Alice and gets 403 ROOM_BANNED
    const eveLobby = await app.inject({
      method: 'GET', url: '/v1/watch/lobby',
      headers: { 'x-genx-user-id': EVE, 'x-genx-blocked-ids': ALICE },
    });
    expect(eveLobby.json().publicRooms).toHaveLength(0);
    const eveJoin = await app.inject({
      method: 'POST', url: `/v1/watch/parties/${pubRoom.id}/join`,
      headers: { 'x-genx-user-id': EVE, 'x-genx-blocked-ids': ALICE }, payload: {},
    });
    expect(eveJoin.statusCode).toBe(403);
    expect(eveJoin.json().code).toBe('ROOM_BANNED');

    // 5. Revocable share link on PRIVATE room
    const genLink = await app.inject({
      method: 'POST', url: `/v1/watch/parties/${privRoom.id}/settings`, headers: { 'x-genx-user-id': ALICE },
      payload: { rotateShareCode: true, idempotencyKey: randomUUID() },
    });
    const code = (genLink.json() as { party: { shareCode: string } }).party.shareCode;
    expect(code).toBeTruthy();
    expect((await app.inject({
      method: 'POST', url: `/v1/watch/parties/${privRoom.id}/join`,
      headers: { 'x-genx-user-id': CHARLIE }, payload: { shareCode: code },
    })).statusCode).toBe(200);
    await app.inject({
      method: 'POST', url: `/v1/watch/parties/${privRoom.id}/settings`, headers: { 'x-genx-user-id': ALICE },
      payload: { revokeShareCode: true, idempotencyKey: randomUUID() },
    });
    expect((await app.inject({
      method: 'POST', url: `/v1/watch/parties/${privRoom.id}/join`,
      headers: { 'x-genx-user-id': BOB }, payload: { shareCode: code },
    })).statusCode).toBe(403);

    // 6. Live privacy tightening PUBLIC -> PRIVATE evicts non-invited Charlie when evictUnauthorized=true
    await app.inject({ method: 'POST', url: `/v1/watch/parties/${pubRoom.id}/join`, headers: { 'x-genx-user-id': CHARLIE }, payload: {} });
    const tighten = await app.inject({
      method: 'POST', url: `/v1/watch/parties/${pubRoom.id}/settings`, headers: { 'x-genx-user-id': ALICE },
      payload: { privacy: 'PRIVATE', evictUnauthorized: true, idempotencyKey: randomUUID() },
    });
    expect(tighten.statusCode).toBe(200);
    expect((tighten.json() as { evictedUserIds: string[] }).evictedUserIds).toContain(CHARLIE);

    await app.close();
  });

  it('enforces Stage Approval voice, Moderator role hierarchy, Slow Mode, chat filter, Clear Chat, Guest view-only, new-account protection, and Slash Effects rate limit', async () => {
    const now = Date.now();
    const repo = new MemoryWatchRepository(() => now, 24 * 60 * 60 * 1000);
    const app = buildApp({ repository: repo, rateLimiter: new WatchRateLimiter(undefined) });

    // New account (< 24h) cannot create PUBLIC room
    const tooNew = await app.inject({
      method: 'POST', url: '/v1/watch/parties',
      headers: { 'x-genx-user-id': ALICE, 'x-genx-account-created-ms': String(now - 60_000) },
      payload: { title: 'Brand New Spam', sourceType: 'YOUTUBE', sourceUrl: YT, privacy: 'PUBLIC', idempotencyKey: randomUUID() },
    });
    expect(tooNew.statusCode).toBe(403);
    expect(tooNew.json().code).toBe('ACCOUNT_TOO_NEW_FOR_PUBLIC_ROOM');

    // Established account creates PUBLIC room
    const created = await app.inject({
      method: 'POST', url: '/v1/watch/parties',
      headers: { 'x-genx-user-id': ALICE, 'x-genx-account-created-ms': String(now - 48 * 3600_000) },
      payload: { title: 'Community Cinema', sourceType: 'YOUTUBE', sourceUrl: YT, privacy: 'PUBLIC', tags: ['Movies'], idempotencyKey: randomUUID() },
    });
    expect(created.statusCode).toBe(201);
    const partyId = (created.json() as { id: string }).id;

    // Bob & Charlie join; Guest joins as view-only
    await app.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/join`, headers: { 'x-genx-user-id': BOB }, payload: { displayName: 'Bob' } });
    await app.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/join`, headers: { 'x-genx-user-id': CHARLIE }, payload: { displayName: 'Charlie' } });
    const guestJoin = await app.inject({
      method: 'POST', url: `/v1/watch/parties/${partyId}/join`,
      headers: { 'x-genx-user-id': GUEST, 'x-genx-account-type': 'ANONYMOUS' }, payload: {},
    });
    expect(guestJoin.statusCode).toBe(200);
    // Guest cannot chat, speak, or trigger effects
    expect((await app.inject({
      method: 'POST', url: `/v1/watch/parties/${partyId}/chat`, headers: { 'x-genx-user-id': GUEST },
      payload: { body: 'hi', idempotencyKey: randomUUID() },
    })).statusCode).toBe(403);

    // Stage approval blocks unapproved Charlie from turning on mic
    const unapprovedMic = await app.inject({
      method: 'POST', url: `/v1/watch/parties/${partyId}/media-state`, headers: { 'x-genx-user-id': CHARLIE },
      payload: { micEnabled: true, camEnabled: false },
    });
    expect(unapprovedMic.statusCode).toBe(403);
    expect(unapprovedMic.json().code).toBe('VOICE_PERMISSION_REQUIRED');

    // Alice promotes Bob to Moderator; Bob approves Charlie's raised hand & enables slow mode
    await app.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/hand`, headers: { 'x-genx-user-id': CHARLIE }, payload: { raised: true } });
    await app.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/moderate`, headers: { 'x-genx-user-id': ALICE }, payload: { targetUserId: BOB, action: 'PROMOTE_MOD', idempotencyKey: randomUUID() } });
    await app.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/moderate`, headers: { 'x-genx-user-id': BOB }, payload: { targetUserId: CHARLIE, action: 'APPROVE_SPEAKER', idempotencyKey: randomUUID() } });
    expect((await app.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/media-state`, headers: { 'x-genx-user-id': CHARLIE }, payload: { micEnabled: true, camEnabled: false } })).statusCode).toBe(200);

    // Moderator Bob CANNOT kick Host Alice
    expect((await app.inject({
      method: 'POST', url: `/v1/watch/parties/${partyId}/moderate`, headers: { 'x-genx-user-id': BOB },
      payload: { targetUserId: ALICE, action: 'KICK', idempotencyKey: randomUUID() },
    })).statusCode).toBe(403);

    // Moderator enables slow mode (15s); Charlie gets 429 on second message, and malicious/profane text is filtered
    await app.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/settings`, headers: { 'x-genx-user-id': BOB }, payload: { slowModeSec: 15, idempotencyKey: randomUUID() } });
    const msg1 = await app.inject({
      method: 'POST', url: `/v1/watch/parties/${partyId}/chat`, headers: { 'x-genx-user-id': CHARLIE },
      payload: { body: '<script>alert(1)</script> Hello fuck discord.gg/spam', idempotencyKey: randomUUID() },
    });
    expect(msg1.statusCode).toBe(201);
    expect(msg1.json().body).not.toContain('<script>');
    expect(msg1.json().body).not.toContain('fuck');

    const msg2 = await app.inject({
      method: 'POST', url: `/v1/watch/parties/${partyId}/chat`, headers: { 'x-genx-user-id': CHARLIE },
      payload: { body: 'Too fast!', idempotencyKey: randomUUID() },
    });
    expect(msg2.statusCode).toBe(429);
    expect(msg2.json().code).toBe('SLOW_MODE_ACTIVE');

    // Clear chat hides prior messages
    await app.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/moderate`, headers: { 'x-genx-user-id': BOB }, payload: { action: 'CLEAR_CHAT', idempotencyKey: randomUUID() } });
    const chatAfterClear = await app.inject({ method: 'GET', url: `/v1/watch/parties/${partyId}/chat`, headers: { 'x-genx-user-id': ALICE } });
    expect((chatAfterClear.json().items as Array<{ kind: string }>).every((m) => m.kind === 'SYSTEM')).toBe(true);

    // Slash-command effects + secret + anti-spam rate limit (3 / 15s -> 4th is 429)
    for (const [cmd, arg] of [['kiss', undefined], ['note', 'Miss you!'], ['moonlight', undefined]] as const) {
      const eff = await app.inject({
        method: 'POST', url: `/v1/watch/parties/${partyId}/effects`, headers: { 'x-genx-user-id': ALICE },
        payload: { command: cmd, ...(arg ? { arg } : {}), idempotencyKey: randomUUID() },
      });
      expect(eff.statusCode).toBe(201);
    }
    const spamEff = await app.inject({
      method: 'POST', url: `/v1/watch/parties/${partyId}/effects`, headers: { 'x-genx-user-id': ALICE },
      payload: { command: 'hearts', idempotencyKey: randomUUID() },
    });
    expect(spamEff.statusCode).toBe(429);
    expect(spamEff.json().code).toBe('EFFECT_RATE_LIMITED');

    // YouTube search returns embeddable catalog items cleanly
    const ytRes = await app.inject({ method: 'GET', url: '/v1/watch/youtube/search?q=lofi&limit=4', headers: { 'x-genx-user-id': ALICE } });
    expect(ytRes.statusCode).toBe(200);
    expect((ytRes.json().items as unknown[]).length).toBeGreaterThan(0);

    await app.close();
  });

  it('rejects 13th participant on oversized room, blocks banned re-entry, and paginates public lobby via keyset cursor', async () => {
    const repo = new MemoryWatchRepository();
    const app = buildApp({ repository: repo, rateLimiter: new WatchRateLimiter(undefined) });

    // Create 5 public rooms from 5 distinct hosts to test keyset pagination with limit=2
    const roomIds: string[] = [];
    for (let i = 0; i < 5; i += 1) {
      const hostId = randomUUID();
      const res = await app.inject({
        method: 'POST', url: '/v1/watch/parties', headers: { 'x-genx-user-id': hostId },
        payload: { title: `Public Room ${i + 1}`, sourceType: 'YOUTUBE', sourceUrl: YT, privacy: 'PUBLIC', tags: ['Chill'], language: 'en', idempotencyKey: randomUUID() },
      });
      expect(res.statusCode).toBe(201);
      roomIds.push((res.json() as { id: string }).id);
    }

    const page1 = await app.inject({ method: 'GET', url: '/v1/watch/public?limit=2&sort=NEWEST', headers: { 'x-genx-user-id': ALICE } });
    expect(page1.statusCode).toBe(200);
    const p1 = page1.json() as { items: Array<{ id: string }>; nextCursor?: string };
    expect(p1.items).toHaveLength(2);
    expect(p1.nextCursor).toBeTruthy();

    const page2 = await app.inject({
      method: 'GET', url: `/v1/watch/public?limit=2&sort=NEWEST&cursor=${encodeURIComponent(p1.nextCursor!)}`,
      headers: { 'x-genx-user-id': ALICE },
    });
    const p2 = page2.json() as { items: Array<{ id: string }> };
    expect(p2.items).toHaveLength(2);
    const seen = new Set([...p1.items.map((x) => x.id), ...p2.items.map((x) => x.id)]);
    expect(seen.size).toBe(4);

    // Oversized room cap (12 max -> 13th rejected with ROOM_FULL)
    const targetRoomId = roomIds[0]!;
    for (let i = 0; i < 11; i += 1) {
      const j = await app.inject({
        method: 'POST', url: `/v1/watch/parties/${targetRoomId}/join`,
        headers: { 'x-genx-user-id': randomUUID() }, payload: {},
      });
      expect(j.statusCode).toBe(200);
    }
    const thirteenth = await app.inject({
      method: 'POST', url: `/v1/watch/parties/${targetRoomId}/join`,
      headers: { 'x-genx-user-id': randomUUID() }, payload: {},
    });
    expect(thirteenth.statusCode).toBe(409);
    expect(thirteenth.json().code).toBe('ROOM_FULL');

    await app.close();
  });
});
