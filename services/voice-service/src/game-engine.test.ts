import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { MemoryVoiceRepository } from './memory-repository.js';
import { VoiceRateLimiter } from './rate-limit.js';

const HDR = (userId: string) => ({
  'x-genx-user-id': userId,
  'x-genx-account-type': 'STANDARD',
  'x-genx-is-teen': 'false',
  'x-genx-account-age-years': '24',
});

async function setupRoomWith3Users() {
  const repo = new MemoryVoiceRepository();
  const app = buildApp({ repository: repo, rateLimiter: new VoiceRateLimiter(), enabled: true });
  const users = [
    { id: randomUUID(), handle: 'leader_alice', name: 'Alice', gender: 'FEMALE' },
    { id: randomUUID(), handle: 'player_bob', name: 'Bob', gender: 'MALE' },
    { id: randomUUID(), handle: 'viewer_cara', name: 'Cara', gender: 'FEMALE' },
  ];
  const profiles: Record<string, string> = {};
  for (const u of users) {
    const r = await app.inject({
      method: 'POST', url: '/v1/voice/profile', headers: HDR(u.id),
      payload: { voiceHandle: u.handle, displayName: u.name, ageYears: 24, gender: u.gender, acceptedRules: true, idempotencyKey: randomUUID() },
    });
    expect(r.statusCode).toBe(201);
    profiles[u.handle] = r.json().profile.profileId;
  }
  const created = await app.inject({
    method: 'POST', url: '/v1/voice/rooms', headers: HDR(users[0]!.id),
    payload: { title: 'Truth & Dare Penthouse', roomType: 'OPEN_SEATS', seatCount: 6, partnerSeatEnabled: false, idempotencyKey: randomUUID() },
  });
  expect(created.statusCode).toBe(201);
  const roomId: string = created.json().room.id;

  for (const u of users.slice(1)) {
    const j = await app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/join`, headers: HDR(u.id), payload: {} });
    expect(j.statusCode).toBe(200);
  }
  return { app, roomId, alice: users[0]!, bob: users[1]!, cara: users[2]!, profiles };
}

describe('Voice Rooms Truth & Dare multiplayer game engine', () => {
  it('runs full invite, dynamic N-seat arrangement, seat lock, turn/leader spin, choice, prompt, leave & post-spin re-invite flow', async () => {
    const { app, roomId, alice, bob, cara, profiles } = await setupRoomWith3Users();
    const gamePost = (uid: string, payload: Record<string, unknown>) =>
      app.inject({ method: 'POST', url: `/v1/voice/rooms/${roomId}/game`, headers: HDR(uid), payload: { ...payload, idempotencyKey: randomUUID() } });

    // Non-leader cannot start game
    expect((await gamePost(bob.id, { action: 'START', kind: 'TRUTH_OR_DARE', spinMode: 'TURN_BY_TURN' })).statusCode).toBe(403);

    // Leader starts Truth & Dare -> Bob & Cara receive invites; Alice seated at slot 0
    const started = await gamePost(alice.id, { action: 'START', kind: 'TRUTH_OR_DARE', spinMode: 'TURN_BY_TURN' });
    expect(started.statusCode).toBe(200);
    const gs1 = started.json().room.gameState;
    expect(gs1.active).toBe(true);
    expect(gs1.players).toHaveLength(1);
    expect(gs1.invitedProfileIds).toContain(profiles.player_bob);
    expect(gs1.invitedProfileIds).toContain(profiles.viewer_cara);

    // Normal lounge seat actions are locked while Truth & Dare is active
    const lockCheck = await app.inject({
      method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: HDR(cara.id),
      payload: { action: 'TAKE', seatIndex: 1, idempotencyKey: randomUUID() },
    });
    expect(lockCheck.statusCode).toBe(409);
    expect(lockCheck.json().code).toBe('VOICE_GAME_SEAT_LOCKED');

    // Bob accepts -> 2 seated (slots 0 & 1), READY_TO_SPIN; Cara declines -> standing spectator
    const bobAccept = await gamePost(bob.id, { action: 'RESPOND_INVITE', accept: true });
    expect(bobAccept.statusCode).toBe(200);
    expect(bobAccept.json().room.gameState.players.map((p: { seatSlot: number }) => p.seatSlot)).toEqual([0, 1]);
    expect(bobAccept.json().room.gameState.phase).toBe('READY_TO_SPIN');

    const caraDecline = await gamePost(cara.id, { action: 'RESPOND_INVITE', accept: false });
    expect(caraDecline.statusCode).toBe(200);
    expect(caraDecline.json().room.gameState.players).toHaveLength(2);
    expect(caraDecline.json().room.gameState.declinedProfileIds).toContain(profiles.viewer_cara);

    // Turn-by-turn: Bob cannot spin on Alice's turn
    expect((await gamePost(bob.id, { action: 'SPIN' })).statusCode).toBe(403);

    // Alice spins -> bottleAngle points mathematically to chosen player's radial slot!
    const spin1 = await gamePost(alice.id, { action: 'SPIN' });
    expect(spin1.statusCode).toBe(200);
    const gsSpin = spin1.json().room.gameState;
    expect(gsSpin.phase).toBe('CHOOSING');
    expect(gsSpin.selectedProfileId).toBeTruthy();
    const targetPlayer = gsSpin.players.find((p: { profileId: string }) => p.profileId === gsSpin.selectedProfileId);
    const expectedAngleMod = (targetPlayer.seatSlot / gsSpin.players.length) * Math.PI * 2;
    const actualMod = ((gsSpin.bottleAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const angularDiff = Math.abs(actualMod - expectedAngleMod);
    expect(Math.min(angularDiff, Math.abs(angularDiff - Math.PI * 2))).toBeLessThan(0.01);

    // Chosen player picks DARE; other player/spectator submits PII-redacted prompt
    const chosenUid = gsSpin.selectedProfileId === profiles.leader_alice ? alice.id : bob.id;
    const otherUid = chosenUid === alice.id ? bob.id : alice.id;
    expect((await gamePost(otherUid, { action: 'CHOOSE', choice: 'DARE' })).statusCode).toBe(403);
    const chosenRes = await gamePost(chosenUid, { action: 'CHOOSE', choice: 'DARE' });
    expect(chosenRes.statusCode).toBe(200);
    expect(chosenRes.json().room.gameState.phase).toBe('PERFORMING');

    // Spectator Cara gives a dare prompt (with PII redacted)
    const promptRes = await gamePost(cara.id, { action: 'SUBMIT_PROMPT', text: 'Do a royal accent! Call 555-123-4567' });
    expect(promptRes.statusCode).toBe(200);
    expect(promptRes.json().room.gameState.prompts[0].text).not.toContain('555-123-4567');

    // Complete round -> advances turn to Bob & unlocks post-spin re-invite!
    const done1 = await gamePost(alice.id, { action: 'COMPLETE_ROUND' });
    expect(done1.statusCode).toBe(200);
    expect(done1.json().room.gameState.roundNumber).toBe(2);
    expect(done1.json().room.gameState.currentSpinnerProfileId).toBe(profiles.player_bob);

    // Leader sends post-spin re-invite -> Cara accepts -> 3-player circle (slots 0, 1, 2)!
    const reinvite = await gamePost(alice.id, { action: 'SEND_INVITE' });
    expect(reinvite.statusCode).toBe(200);
    expect(reinvite.json().room.gameState.invitedProfileIds).toContain(profiles.viewer_cara);
    const caraJoin = await gamePost(cara.id, { action: 'RESPOND_INVITE', accept: true });
    expect(caraJoin.statusCode).toBe(200);
    expect(caraJoin.json().room.gameState.players.map((p: { seatSlot: number }) => p.seatSlot)).toEqual([0, 1, 2]);

    // Switch to LEADER_ONLY spin mode -> Bob cannot spin, Alice can!
    const modeSwitch = await gamePost(alice.id, { action: 'UPDATE_SETTINGS', spinMode: 'LEADER_ONLY' });
    expect(modeSwitch.statusCode).toBe(200);
    expect((await gamePost(bob.id, { action: 'SPIN' })).statusCode).toBe(403);
    expect((await gamePost(alice.id, { action: 'SPIN' })).statusCode).toBe(200);

    // Bob clicks Leave Game -> Bob's chair removed & Alice+Cara dynamically rearrange to slots [0, 1]
    const bobLeave = await gamePost(bob.id, { action: 'LEAVE_GAME' });
    expect(bobLeave.statusCode).toBe(200);
    const gsAfterLeave = bobLeave.json().room.gameState;
    expect(gsAfterLeave.players.map((p: { profileId: string }) => p.profileId)).toEqual([profiles.leader_alice, profiles.viewer_cara]);
    expect(gsAfterLeave.players.map((p: { seatSlot: number }) => p.seatSlot)).toEqual([0, 1]);

    // Leader ends Truth & Dare -> normal lounge seats unlock cleanly!
    const ended = await gamePost(alice.id, { action: 'END' });
    expect(ended.statusCode).toBe(200);
    expect(ended.json().room.gameState).toBeNull();
    const sitAgain = await app.inject({
      method: 'POST', url: `/v1/voice/rooms/${roomId}/seats`, headers: HDR(bob.id),
      payload: { action: 'TAKE', seatIndex: 1, idempotencyKey: randomUUID() },
    });
    expect(sitAgain.statusCode).toBe(200);
  });
});
