import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { LiveKitTokenService } from './livekit.js';
import { UnavailableCallRepository, type CallRepository, type CallSessionRecord } from './repository.js';
import { TurnCredentialService } from './turn.js';

const turn = new TurnCredentialService(['turn:localhost:3478'], 'test-coturn-shared-secret-key');
const livekit = new LiveKitTokenService('ws://localhost:7880', 'devkey', 'devsecret-at-least-32-characters-long');
const callerId = '123e4567-e89b-12d3-a456-426614174000';
const calleeId = '123e4567-e89b-12d3-a456-426614174001';
const callId = '223e4567-e89b-12d3-a456-426614174010';
const idempotencyKey = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

describe('call-service endpoints', () => {
  it('serves health probes and enforces auth on ICE config', async () => {
    const app = buildApp({ repository: new UnavailableCallRepository(), turn, livekit });
    expect((await app.inject('/health/live')).statusCode).toBe(200);
    expect((await app.inject('/health/ready')).statusCode).toBe(503);
    expect((await app.inject('/v1/calls/ice-config')).statusCode).toBe(401);
    const ice = await app.inject({ method: 'GET', url: '/v1/calls/ice-config', headers: { 'x-genx-user-id': callerId } });
    expect(ice.statusCode).toBe(200);
    expect(ice.json().iceServers.some((s: { urls: string[] }) => s.urls.some((u) => u.startsWith('turn:')))).toBe(true);
    await app.close();
  });

  it('handles 1:1 signaling, LiveKit group tokens, and call history', async () => {
    const session: CallSessionRecord = {
      id: callId, initiatorId: callerId, conversationId: null, mode: 'GROUP', status: 'RINGING',
      livekitRoomName: `genx-call-${callId}`, startedAt: null, endedAt: null, createdAt: new Date(),
      participants: [{ userId: callerId, state: 'JOINED', joinedAt: new Date(), leftAt: null }, { userId: calleeId, state: 'INVITED', joinedAt: null, leftAt: null }],
    };
    const repo: CallRepository = {
      createCall: async () => session,
      respond: async (_u, _id, input) => ({ ...session, status: input.action === 'END' ? 'ENDED' : 'ACTIVE' }),
      addSignal: async (u, cId, input) => ({ id: 'sig-1', callId: cId, senderId: u, kind: input.kind, payload: input.payload, createdAt: new Date() }),
      listSignals: async () => [],
      getCall: async () => session,
      listHistory: async () => ({ items: [session] }),
      isReady: async () => true,
    };
    const app = buildApp({ repository: repo, turn, livekit });

    const created = await app.inject({ method: 'POST', url: '/v1/calls', headers: { 'x-genx-user-id': callerId }, payload: { participantIds: [calleeId], mode: 'GROUP', idempotencyKey } });
    expect(created.statusCode).toBe(201);

    const signal = await app.inject({ method: 'POST', url: `/v1/calls/${callId}/signal`, headers: { 'x-genx-user-id': callerId }, payload: { kind: 'OFFER', payload: { sdp: 'v=0...' } } });
    expect(signal.statusCode).toBe(201);

    const lk = await app.inject({ method: 'POST', url: `/v1/calls/${callId}/livekit-token`, headers: { 'x-genx-user-id': calleeId } });
    expect(lk.statusCode).toBe(200);
    expect(lk.json().canScreenShare).toBe(true);
    expect(typeof lk.json().token).toBe('string');

    const history = await app.inject({ method: 'GET', url: '/v1/calls?limit=10', headers: { 'x-genx-user-id': callerId } });
    expect(history.statusCode).toBe(200);
    expect(history.json().items).toHaveLength(1);
    await app.close();
  });
});
