import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { computeEffectivePositionMs, PartyHostOnlyError, PartyVersionConflictError, UnavailableWatchRepository, type WatchPartyState, type WatchRepository } from './repository.js';

const hostId = '123e4567-e89b-12d3-a456-426614174000';
const guestId = '123e4567-e89b-12d3-a456-426614174001';
const partyId = '223e4567-e89b-12d3-a456-426614174010';
const idempotencyKey = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

describe('watch-service synchronized state & optimistic concurrency', () => {
  it('computes server-authoritative drift-free effectivePositionMs', () => {
    expect(computeEffectivePositionMs({ status: 'PAUSED', positionMs: 12000, playbackRate: 1, serverTimestampMs: 1000 }, 9000)).toBe(12000);
    expect(computeEffectivePositionMs({ status: 'PLAYING', positionMs: 10000, playbackRate: 1.5, serverTimestampMs: 1000 }, 5000)).toBe(16000);
  });

  it('enforces host authority and optimistic version checks on sync', async () => {
    const base: WatchPartyState = {
      id: partyId, hostId, title: 'Lo-fi Study', sourceType: 'YOUTUBE', sourceUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
      status: 'PAUSED', positionMs: 0, playbackRate: 1, serverTimestampMs: 1000, version: 1, createdAt: new Date(),
      effectivePositionMs: 0, memberCount: 1,
    };
    const repo: WatchRepository = {
      createParty: async () => base,
      listParties: async () => ({ items: [base] }),
      getParty: async () => base,
      joinParty: async () => ({ ...base, memberCount: 2 }),
      syncPlayback: async (actor, _id, input) => {
        if (actor !== hostId) throw new PartyHostOnlyError();
        if (input.expectedVersion !== base.version) throw new PartyVersionConflictError();
        return { ...base, status: input.status, positionMs: input.positionMs, version: 2, effectivePositionMs: input.positionMs };
      },
      postChat: async (u, pId, body) => ({ id: 'm1', partyId: pId, senderId: u, body, createdAt: new Date() }),
      listChat: async () => ({ items: [] }),
      isReady: async () => true,
    };

    const app = buildApp({ repository: new UnavailableWatchRepository() });
    expect((await app.inject('/health/live')).statusCode).toBe(200);
    await app.close();

    const wired = buildApp({ repository: repo });
    const guestSync = await wired.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/sync`, headers: { 'x-genx-user-id': guestId }, payload: { status: 'PLAYING', positionMs: 5000, playbackRate: 1, expectedVersion: 1, idempotencyKey } });
    expect(guestSync.statusCode).toBe(403);

    const staleSync = await wired.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/sync`, headers: { 'x-genx-user-id': hostId }, payload: { status: 'PLAYING', positionMs: 5000, playbackRate: 1, expectedVersion: 99, idempotencyKey } });
    expect(staleSync.statusCode).toBe(409);

    const okSync = await wired.inject({ method: 'POST', url: `/v1/watch/parties/${partyId}/sync`, headers: { 'x-genx-user-id': hostId }, payload: { status: 'PLAYING', positionMs: 5000, playbackRate: 1, expectedVersion: 1, idempotencyKey } });
    expect(okSync.statusCode).toBe(200);
    expect(okSync.json().version).toBe(2);
    await wired.close();
  });
});
