import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { computeVoiceLevel } from '@genx/shared-types';
import { buildApp } from './app.js';
import { MemoryVoiceRepository } from './memory-repository.js';
import { VoiceRateLimiter } from './rate-limit.js';

const U_ALICE = '11111111-1111-4111-8111-111111111111';
const U_BOB = '22222222-2222-4222-8222-222222222222';
const U_CHARLIE = '33333333-3333-4333-8333-333333333333';
const U_DIANA = '44444444-4444-4444-8444-444444444444';
const U_TEEN = '55555555-5555-4555-8555-555555555555';
const U_NB = '66666666-6666-4666-8666-666666666666';

describe('Voice Rooms service — feature flag, 18+ gate, seats, Circle gender rules, economy anti-exploit & bonds', () => {
  it('blocks all endpoints when feature flag is OFF by default', async () => {
    const app = buildApp({ repository: new MemoryVoiceRepository(), rateLimiter: new VoiceRateLimiter(), enabled: false });
    const res = await app.inject({ method: 'GET', url: '/v1/voice/access', headers: { 'x-genx-user-id': U_ALICE } });
    expect(res.statusCode).toBe(404);
    expect(res.json().code).toBe('VOICE_ROOMS_DISABLED');
    await app.close();
  });

  it('enforces 18+ age gate, DOB lock, guest block, under-18 lockout, single welcome grant & identity isolation', async () => {
    const app = buildApp({ repository: new MemoryVoiceRepository(), rateLimiter: new VoiceRateLimiter(), enabled: true });

    // Anonymous guest rejected
    const guestRes = await app.inject({
      method: 'GET', url: '/v1/voice/access',
      headers: { 'x-genx-user-id': U_TEEN, 'x-genx-account-type': 'ANONYMOUS' },
    });
    expect(guestRes.statusCode).toBe(403);
    expect(guestRes.json().code).toBe('VOICE_ROOMS_GUEST_FORBIDDEN');

    // Teen JWT rejected
    const teenRes = await app.inject({
      method: 'GET', url: '/v1/voice/access',
      headers: { 'x-genx-user-id': U_TEEN, 'x-genx-is-teen': 'true' },
    });
    expect(teenRes.statusCode).toBe(403);
    expect(teenRes.json().code).toBe('VOICE_ROOMS_UNDER_18');

    // User declaring 16 is locked out even if they retry with 25!
    const minorTry = await app.inject({
      method: 'POST', url: '/v1/voice/profile',
      headers: { 'x-genx-user-id': U_TEEN },
      payload: { voiceHandle: 'young_user', displayName: 'Young', ageYears: 16, gender: 'MALE', acceptedRules: true, idempotencyKey: randomUUID() },
    });
    expect(minorTry.statusCode).toBe(403);
    expect(minorTry.json().code).toBe('VOICE_ROOMS_UNDER_18');

    const bypassTry = await app.inject({
      method: 'POST', url: '/v1/voice/profile',
      headers: { 'x-genx-user-id': U_TEEN },
      payload: { voiceHandle: 'young_user2', displayName: 'Young', ageYears: 25, gender: 'MALE', acceptedRules: true, idempotencyKey: randomUUID() },
    });
    expect(bypassTry.statusCode).toBe(403);
    expect(bypassTry.json().code).toBe('VOICE_ROOMS_UNDER_18_LOCKED');

    // Cannot contradict verified account DOB
    const mismatchTry = await app.inject({
      method: 'POST', url: '/v1/voice/profile',
      headers: { 'x-genx-user-id': U_ALICE, 'x-genx-account-age-years': '22' },
      payload: { voiceHandle: 'alice_star', displayName: 'Alice Star', ageYears: 28, gender: 'FEMALE', acceptedRules: true, idempotencyKey: randomUUID() },
    });
    expect(mismatchTry.statusCode).toBe(403);
    expect(mismatchTry.json().code).toBe('AGE_MISMATCH_WITH_ACCOUNT');

    // Valid adult profile receives exactly 200 welcome coins ONCE
    const ok1 = await app.inject({
      method: 'POST', url: '/v1/voice/profile',
      headers: { 'x-genx-user-id': U_ALICE, 'x-genx-account-age-years': '22' },
      payload: { voiceHandle: 'alice_star', displayName: 'Alice Star', ageYears: 22, gender: 'FEMALE', acceptedRules: true, idempotencyKey: randomUUID() },
    });
    expect(ok1.statusCode).toBe(201);
    expect(ok1.json().welcomeCoinsGranted).toBe(200);
    expect(ok1.json().profile.coinBalance).toBe(200);
    const aliceProfileId = ok1.json().profile.profileId as string;

    // Repeat creation attempt with new idempotencyKey MUST NOT grant coins again!
    const ok2 = await app.inject({
      method: 'POST', url: '/v1/voice/profile',
      headers: { 'x-genx-user-id': U_ALICE, 'x-genx-account-age-years': '22' },
      payload: { voiceHandle: 'alice_star_2', displayName: 'Alice', ageYears: 22, gender: 'FEMALE', acceptedRules: true, idempotencyKey: randomUUID() },
    });
    expect(ok2.json().welcomeCoinsGranted).toBe(0);
    expect(ok2.json().profile.coinBalance).toBe(200);

    // Public profile NEVER leaks main GenX userId!
    await app.inject({
      method: 'POST', url: '/v1/voice/profile',
      headers: { 'x-genx-user-id': U_BOB },
      payload: { voiceHandle: 'bob_echo', displayName: 'Bob Echo', ageYears: 24, gender: 'MALE', acceptedRules: true, idempotencyKey: randomUUID() },
    });
    const pub = await app.inject({ method: 'GET', url: `/v1/voice/profiles/${aliceProfileId}`, headers: { 'x-genx-user-id': U_BOB } });
    expect(pub.statusCode).toBe(200);
    expect(JSON.stringify(pub.json())).not.toContain(U_ALICE);

    // Handle cooldown prevents rapid handle swaps
    const edit1 = await app.inject({ method: 'PATCH', url: '/v1/voice/profile/me', headers: { 'x-genx-user-id': U_ALICE }, payload: { voiceHandle: 'alice_nova' } });
    expect(edit1.statusCode).toBe(200);
    const edit2 = await app.inject({ method: 'PATCH', url: '/v1/voice/profile/me', headers: { 'x-genx-user-id': U_ALICE }, payload: { voiceHandle: 'alice_third' } });
    expect(edit2.statusCode).toBe(429);
    expect(edit2.json().code).toBe('VOICE_HANDLE_COOLDOWN');

    await app.close();
  });

  it('enforces Circle gender seats server-side, simultaneous grabs, partner seat, grace reconnect & moderation', async () => {
    let clock = 1_700_000_000_000;
    const repo = new MemoryVoiceRepository(undefined, () => clock);
    const app = buildApp({ repository: repo, rateLimiter: new VoiceRateLimiter(), enabled: true });

    const mkUser = async (uid: string, handle: string, name: string, gender: 'MALE' | 'FEMALE' | 'NON_BINARY') => {
      const r = await app.inject({
        method: 'POST', url: '/v1/voice/profile', headers: { 'x-genx-user-id': uid },
        payload: { voiceHandle: handle, displayName: name, ageYears: 23, gender, acceptedRules: true, idempotencyKey: randomUUID() },
      });
      return r.json().profile.profileId as string;
    };

    const alicePid = await mkUser(U_ALICE, 'alice_host', 'Alice', 'FEMALE');
    const bobPid = await mkUser(U_BOB, 'bob_m', 'Bob', 'MALE');
    const charliePid = await mkUser(U_CHARLIE, 'charlie_m', 'Charlie', 'MALE');
    const dianaPid = await mkUser(U_DIANA, 'diana_f', 'Diana', 'FEMALE');
    await mkUser(U_NB, 'sky_nb', 'Sky', 'NON_BINARY');

    // Alice creates a CIRCLE room with Partner Seat enabled
    const roomRes = await app.inject({
      method: 'POST', url: '/v1/voice/rooms', headers: { 'x-genx-user-id': U_ALICE },
      payload: { title: 'Midnight Circle', roomType: 'CIRCLE', partnerSeatEnabled: true, background: 'CELESTIAL_DUSK', privacy: 'PUBLIC', language: 'en', tags: ['Chill'], idempotencyKey: randomUUID() },
    });
    expect(roomRes.statusCode).toBe(201);
    const roomId = roomRes.json().room.id as string;

    for (const uid of [U_BOB, U_CHARLIE, U_DIANA, U_NB]) {
      expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/join`, headers: { 'x-genx-user-id': uid }, payload: {} })).statusCode).toBe(200);
    }

    // Circle left seats (1-5) MALE only; right seats (6-10) FEMALE only!
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': U_DIANA }, payload: { action: 'TAKE', seatIndex: 1 } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': U_BOB }, payload: { action: 'TAKE', seatIndex: 6 } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': U_NB }, payload: { action: 'TAKE', seatIndex: 2 } })).statusCode).toBe(403);

    // Simultaneous seat grab on Seat 1 by Bob & Charlie -> exactly ONE succeeds, ONE gets 409 SEAT_TAKEN!
    const [grab1, grab2] = await Promise.all([
      app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': U_BOB }, payload: { action: 'TAKE', seatIndex: 1 } }),
      app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': U_CHARLIE }, payload: { action: 'TAKE', seatIndex: 1 } }),
    ]);
    expect([grab1.statusCode, grab2.statusCode].sort()).toEqual([200, 409]);

    // Diana takes Seat 6 (female side), mic MUST be OFF by default!
    const dianaTake = await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': U_DIANA }, payload: { action: 'TAKE', seatIndex: 6 } });
    expect(dianaTake.statusCode).toBe(200);
    const seat6 = (dianaTake.json().room.seats as Array<{ seatIndex: number; micOn: boolean }>).find((s) => s.seatIndex === 6)!;
    expect(seat6.micOn).toBe(false);

    // Leader Companion Seat (100) is open to non-leader guest when enabled; Partner Bond activates bond halo
    const prop = await app.inject({
      method: 'POST', url: '/v1/voice/bonds/propose', headers: { 'x-genx-user-id': U_ALICE },
      payload: { targetProfileId: bobPid, bondType: 'PARTNER', roomId, idempotencyKey: randomUUID() },
    });
    expect(prop.statusCode).toBe(201);
    const bondId = prop.json().bond.bondId as string;
    const acc = await app.inject({
      method: 'POST', url: `/v1/voice/bonds/${bondId}/respond`, headers: { 'x-genx-user-id': U_BOB },
      payload: { action: 'ACCEPT', idempotencyKey: randomUUID() },
    });
    expect(acc.statusCode).toBe(200);
    // Leader cannot sit in guest companion seat 100, guest Bob can shift into 100
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': U_ALICE }, payload: { action: 'TAKE', seatIndex: 100 } })).statusCode).toBe(403);
    const bobPartnerSeat = await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': U_BOB }, payload: { action: 'SHIFT', seatIndex: 100 } });
    expect(bobPartnerSeat.statusCode).toBe(200);
    expect(bobPartnerSeat.json().room.activeBondPairs.length).toBeGreaterThanOrEqual(1);

    // Disconnect grace period preserves seat within 25s, then sweeps after 26s!
    await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/disconnect`, headers: { 'x-genx-user-id': U_DIANA } });
    clock += 10_000;
    await repo.sweepExpiredSeatsAndIdleRooms();
    let rCheck = await app.inject({ method: 'GET', url: `/v1/voice/rooms/${roomId}`, headers: { 'x-genx-user-id': U_ALICE } });
    expect((rCheck.json().room.seats as Array<{ seatIndex: number; occupant: { profileId: string } | null }>).find((s) => s.seatIndex === 6)?.occupant?.profileId).toBe(dianaPid);

    clock += 20_000;
    const swept = await repo.sweepExpiredSeatsAndIdleRooms();
    expect(swept.releasedSeats).toBe(1);
    rCheck = await app.inject({ method: 'GET', url: `/v1/voice/rooms/${roomId}`, headers: { 'x-genx-user-id': U_ALICE } });
    expect((rCheck.json().room.seats as Array<{ seatIndex: number; occupant: unknown }>).find((s) => s.seatIndex === 6)?.occupant).toBeNull();

    // PII filter masks phone numbers & social handles in chat
    const piiChat = await app.inject({
      method: 'POST', url: `/v1/voice/rooms/${roomId}/chat`, headers: { 'x-genx-user-id': U_CHARLIE },
      payload: { body: 'Call me +91 98765 43210 or insta: charlie_real https://evil.com', idempotencyKey: randomUUID() },
    });
    expect(piiChat.statusCode).toBe(201);
    expect(piiChat.json().piiWarned).toBe(true);
    expect(piiChat.json().message.body).not.toContain('98765');
    expect(piiChat.json().message.body).not.toContain('evil.com');

    // Ban Charlie prevents re-entry
    await app.inject({
      method: 'POST', url: `/v1/voice/rooms/${roomId}/moderate`, headers: { 'x-genx-user-id': U_ALICE },
      payload: { action: 'BAN', targetProfileId: charliePid, idempotencyKey: randomUUID() },
    });
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/join`, headers: { 'x-genx-user-id': U_CHARLIE }, payload: {} })).statusCode).toBe(403);

    // Admin suspension blocks Alice immediately
    await app.inject({
      method: 'POST', url: `/v1/voice/admin/profiles/${alicePid}/suspend`,
      headers: { 'x-genx-admin-role': 'TRUST_ADMIN' },
      payload: { suspended: true, reason: 'Policy violation' },
    });
    expect((await app.inject({ method: 'GET', url: '/v1/voice/profile/me', headers: { 'x-genx-user-id': U_ALICE } })).statusCode).toBe(403);

    await app.close();
  });

  it('defends coin economy against double-gifts, concurrent low-balance race, invalid qty, repeated claims & idle/empty farming', async () => {
    let clock = 1_700_100_000_000;
    const repo = new MemoryVoiceRepository(undefined, () => clock);
    const app = buildApp({ repository: repo, rateLimiter: new VoiceRateLimiter(), enabled: true });

    const mk = async (uid: string, handle: string) => {
      const r = await app.inject({
        method: 'POST', url: '/v1/voice/profile', headers: { 'x-genx-user-id': uid },
        payload: { voiceHandle: handle, displayName: handle, ageYears: 24, gender: 'MALE', acceptedRules: true, idempotencyKey: randomUUID() },
      });
      return r.json().profile.profileId as string;
    };
    const alicePid = await mk(U_ALICE, 'eco_alice');
    await mk(U_BOB, 'eco_bob');
    await mk(U_CHARLIE, 'eco_charlie');

    const roomId = (await app.inject({
      method: 'POST', url: '/v1/voice/rooms', headers: { 'x-genx-user-id': U_ALICE },
      payload: { title: 'Economy Lab', roomType: 'OPEN_SEATS', seatCount: 8, idempotencyKey: randomUUID() },
    })).json().room.id as string;
    await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/join`, headers: { 'x-genx-user-id': U_BOB }, payload: {} });

    // Invalid negative & huge gift quantities rejected
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/gifts`, headers: { 'x-genx-user-id': U_BOB }, payload: { giftId: 'spark_rose', quantity: -5, targetMode: 'SINGLE', recipientProfileId: alicePid, idempotencyKey: randomUUID() } })).statusCode).toBe(400);
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/gifts`, headers: { 'x-genx-user-id': U_BOB }, payload: { giftId: 'spark_rose', quantity: 999, targetMode: 'SINGLE', recipientProfileId: alicePid, idempotencyKey: randomUUID() } })).statusCode).toBe(400);

    // Double-send identical gift with same idempotencyKey charges ONCE
    const sameKey = randomUUID();
    const [d1, d2] = await Promise.all([
      app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/gifts`, headers: { 'x-genx-user-id': U_BOB }, payload: { giftId: 'velvet_kiss', quantity: 1, targetMode: 'SINGLE', recipientProfileId: alicePid, idempotencyKey: sameKey } }),
      app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/gifts`, headers: { 'x-genx-user-id': U_BOB }, payload: { giftId: 'velvet_kiss', quantity: 1, targetMode: 'SINGLE', recipientProfileId: alicePid, idempotencyKey: sameKey } }),
    ]);
    expect(d1.statusCode).toBe(201);
    expect(d2.statusCode).toBe(201);
    expect(d1.json().receipt.senderBalanceAfter).toBe(150);
    expect(d2.json().receipt.senderBalanceAfter).toBe(150);

    // Parallel low-balance race: Bob has 150 coins -> 3 concurrent 120-coin gifts -> STRICTLY 1 succeeds, 2 get 402!
    const races = await Promise.all([
      app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/gifts`, headers: { 'x-genx-user-id': U_BOB }, payload: { giftId: 'golden_mic', quantity: 1, targetMode: 'SINGLE', recipientProfileId: alicePid, idempotencyKey: randomUUID() } }),
      app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/gifts`, headers: { 'x-genx-user-id': U_BOB }, payload: { giftId: 'golden_mic', quantity: 1, targetMode: 'SINGLE', recipientProfileId: alicePid, idempotencyKey: randomUUID() } }),
      app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/gifts`, headers: { 'x-genx-user-id': U_BOB }, payload: { giftId: 'golden_mic', quantity: 1, targetMode: 'SINGLE', recipientProfileId: alicePid, idempotencyKey: randomUUID() } }),
    ]);
    expect(races.map((r) => r.statusCode).sort()).toEqual([201, 402, 402]);
    const bobMe = (await app.inject({ method: 'GET', url: '/v1/voice/profile/me', headers: { 'x-genx-user-id': U_BOB } })).json().profile;
    expect(bobMe.coinBalance).toBe(30); // Never negative!

    // Alice received 500 + 1200 = 1700 popularity -> Level 5 Platinum!
    const aliceMe = (await app.inject({ method: 'GET', url: '/v1/voice/profile/me', headers: { 'x-genx-user-id': U_ALICE } })).json().profile;
    expect(aliceMe.popularity).toBe(1700);
    expect(aliceMe.level).toBe(computeVoiceLevel(1700).level);
    expect(aliceMe.levelName).toBe('Platinum');

    // Repeated daily claim grants ONCE
    const c1 = await app.inject({ method: 'POST', url: '/v1/voice/rewards/claim', headers: { 'x-genx-user-id': U_BOB }, payload: { kind: 'DAILY_CHECKIN', idempotencyKey: randomUUID() } });
    const c2 = await app.inject({ method: 'POST', url: '/v1/voice/rewards/claim', headers: { 'x-genx-user-id': U_BOB }, payload: { kind: 'DAILY_CHECKIN', idempotencyKey: randomUUID() } });
    expect(c1.json().coinsAwarded).toBe(20);
    expect(c2.json().coinsAwarded).toBe(0);
    expect(c2.json().alreadyClaimed).toBe(true);

    // Hidden/idle tab earns ZERO time & ZERO coins!
    clock += 40_000;
    const idleHb = await app.inject({ method: 'POST', url: '/v1/voice/presence/heartbeat', headers: { 'x-genx-user-id': U_BOB }, payload: { roomId, tabVisible: false, activeInteraction: false } });
    expect(idleHb.json().rewardsAwarded).toHaveLength(0);
    expect(idleHb.json().activeSecondsToday).toBe(0);

    // Host reward NOT granted with only 1 listener; granted once 2nd distinct listener joins & stays >= 60s!
    clock += 70_000;
    const host1 = await app.inject({ method: 'POST', url: '/v1/voice/presence/heartbeat', headers: { 'x-genx-user-id': U_ALICE }, payload: { roomId, tabVisible: true, activeInteraction: true } });
    expect((host1.json().rewardsAwarded as Array<{ label: string }>).some((x) => x.label.includes('Hosting'))).toBe(false);

    await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/join`, headers: { 'x-genx-user-id': U_CHARLIE }, payload: {} });
    clock += 65_000;
    const host2 = await app.inject({ method: 'POST', url: '/v1/voice/presence/heartbeat', headers: { 'x-genx-user-id': U_ALICE }, payload: { roomId, tabVisible: true, activeInteraction: true } });
    expect((host2.json().rewardsAwarded as Array<{ label: string }>).some((x) => x.label.includes('Hosting'))).toBe(true);

    // Gift history & ledger populated cleanly
    const hist = await app.inject({ method: 'GET', url: '/v1/voice/gifts/history?direction=RECEIVED', headers: { 'x-genx-user-id': U_ALICE } });
    expect(hist.json().items.length).toBe(2);
    const ledger = await app.inject({ method: 'GET', url: '/v1/voice/ledger', headers: { 'x-genx-user-id': U_BOB } });
    expect(ledger.json().items.length).toBeGreaterThanOrEqual(4);

    await app.close();
  });

  it('enforces 3D single-hall rules: 8-user cap, 3D avatar config, Boss Sofa lock, Companion toggle, standing mic & auto-close', async () => {
    const app = buildApp({ repository: new MemoryVoiceRepository(), rateLimiter: new VoiceRateLimiter(), enabled: true });
    const uids = Array.from({ length: 9 }, (_, i) => `99999999-9999-4999-8999-99999999990${i}`);
    for (let i = 0; i < uids.length; i += 1) {
      const r = await app.inject({
        method: 'POST', url: '/v1/voice/profile', headers: { 'x-genx-user-id': uids[i]! },
        payload: {
          voiceHandle: `solaris_${i}`, displayName: `Guest ${i}`, ageYears: 24,
          gender: i % 2 === 0 ? 'FEMALE' : 'MALE', acceptedRules: true, idempotencyKey: randomUUID(),
          avatarConfig: { base: i % 2 === 0 ? 'FEMALE' : 'MALE', skinTone: '#c5875f', hair: 2, outfit: 4, shoes: 1, glasses: 3 },
        },
      });
      expect(r.statusCode).toBe(201);
      expect(r.json().profile.avatarConfig.hair).toBe(2);
      expect(r.json().profile.avatarConfig.outfit).toBe(4);
    }

    // Update 3D avatar customization
    const patchAvatar = await app.inject({
      method: 'PATCH', url: '/v1/voice/profile/me', headers: { 'x-genx-user-id': uids[0]! },
      payload: { avatarConfig: { base: 'FEMALE', skinTone: '#8e5535', hair: 4, outfit: 2, shoes: 3, glasses: 1 } },
    });
    expect(patchAvatar.statusCode).toBe(200);
    expect(patchAvatar.json().profile.avatarConfig.hair).toBe(4);

    // Create default 3D hall (6 player sofas + 1 Boss Sofa, Companion Seat OFF)
    const created = await app.inject({
      method: 'POST', url: '/v1/voice/rooms', headers: { 'x-genx-user-id': uids[0]! },
      payload: { title: 'Solaris Penthouse', idempotencyKey: randomUUID() },
    });
    expect(created.statusCode).toBe(201);
    const roomId = created.json().room.id as string;
    const initSeats = created.json().room.seats as Array<{ seatIndex: number; isHostSeat: boolean; isPartnerSeat: boolean }>;
    expect(initSeats).toHaveLength(7); // Boss Sofa 0 + 6 Player Sofas (1..6)
    expect(initSeats.some((s) => s.seatIndex === 100)).toBe(false);

    // 7 more users join (total 8 OK); 9th user blocked with 409 VOICE_ROOM_FULL
    for (let i = 1; i <= 7; i += 1) {
      expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/join`, headers: { 'x-genx-user-id': uids[i]! }, payload: {} })).statusCode).toBe(200);
    }
    const ninth = await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/join`, headers: { 'x-genx-user-id': uids[8]! }, payload: {} });
    expect(ninth.statusCode).toBe(409);
    expect(ninth.json().code).toBe('VOICE_ROOM_FULL');

    // Boss Sofa (0) strictly Leader-only; Leader can sit, Guest 1 rejected with 403
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': uids[1]! }, payload: { action: 'TAKE', seatIndex: 0 } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': uids[0]! }, payload: { action: 'TAKE', seatIndex: 0 } })).statusCode).toBe(200);

    // Unseated player can toggle mic and receive canPublish audio token
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': uids[1]! }, payload: { action: 'SET_MIC', micOn: true } })).statusCode).toBe(200);
    const tok = await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/audio-token`, headers: { 'x-genx-user-id': uids[1]! } });
    expect(tok.statusCode).toBe(200);
    expect(tok.json().canPublish).toBe(true);

    // Leader toggles Extra Companion Seat ON -> Guest 1 sits on Seat 100 -> Leader toggles OFF -> Seat 100 removed
    const toggleOn = await app.inject({ method: 'PATCH', url: `/v1/voice/rooms/${roomId}`, headers: { 'x-genx-user-id': uids[0]! }, payload: { partnerSeatEnabled: true, idempotencyKey: randomUUID() } });
    expect(toggleOn.statusCode).toBe(200);
    expect((toggleOn.json().room.seats as Array<{ seatIndex: number }>).some((s) => s.seatIndex === 100)).toBe(true);
    expect((await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: { 'x-genx-user-id': uids[1]! }, payload: { action: 'TAKE', seatIndex: 100 } })).statusCode).toBe(200);
    const toggleOff = await app.inject({ method: 'PATCH', url: `/v1/voice/rooms/${roomId}`, headers: { 'x-genx-user-id': uids[0]! }, payload: { partnerSeatEnabled: false, idempotencyKey: randomUUID() } });
    expect((toggleOff.json().room.seats as Array<{ seatIndex: number }>).some((s) => s.seatIndex === 100)).toBe(false);

    // Temporary hall closes & vanishes from lobby when all 8 users leave
    for (let i = 0; i < 8; i += 1) {
      const lv = await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/leave`, headers: { 'x-genx-user-id': uids[i]! }, payload: {} });
      if (i === 7) expect(lv.json().ended).toBe(true);
    }
    const lobby = await app.inject({ method: 'GET', url: '/v1/voice/rooms?tab=POPULAR', headers: { 'x-genx-user-id': uids[0]! } });
    expect((lobby.json().items as Array<{ id: string }>).some((r) => r.id === roomId)).toBe(false);

    await app.close();
  });
});
