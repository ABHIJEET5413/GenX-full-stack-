import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { UnavailableLiveRepository, type LiveRepository, type LiveStreamRecord } from './repository.js';
import { LiveBroadcastTokenService } from './tokens.js';

const tokens = new LiveBroadcastTokenService('ws://localhost:7880', 'devkey', 'devsecret-at-least-32-characters-long');
const hostId = '123e4567-e89b-12d3-a456-426614174000';
const streamId = '223e4567-e89b-12d3-a456-426614174010';
const idempotencyKey = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

describe('live-service endpoints', () => {
  it('exposes health probes and enforces auth', async () => {
    const app = buildApp({ repository: new UnavailableLiveRepository(), tokens });
    expect((await app.inject('/health/live')).statusCode).toBe(200);
    expect((await app.inject('/health/ready')).statusCode).toBe(503);
    expect((await app.inject({ method: 'POST', url: '/v1/live/streams', payload: { title: 'Test', idempotencyKey } })).statusCode).toBe(401);
    await app.close();
  });

  it('starts stream, issues viewer token, records chat, and publishes egress replay on end', async () => {
    const stream: LiveStreamRecord = {
      id: streamId, hostId, title: 'Midnight Studio', status: 'LIVE',
      livekitRoomName: `genx-live-${streamId}`, replayUrl: null, viewerCount: 0, startedAt: new Date(), endedAt: null,
    };
    const repo: LiveRepository = {
      startStream: async () => stream,
      listActive: async () => ({ items: [stream] }),
      endStream: async (_h, _id, replayUrl) => ({ ...stream, status: 'ENDED', replayUrl, endedAt: new Date() }),
      joinViewer: async () => ({ ...stream, viewerCount: 1 }),
      postChat: async (senderId, sId, body) => ({ id: 'c1', streamId: sId, senderId, body, createdAt: new Date() }),
      listChat: async () => ({ items: [] }),
      isReady: async () => true,
    };
    const app = buildApp({ repository: repo, tokens });

    const started = await app.inject({ method: 'POST', url: '/v1/live/streams', headers: { 'x-genx-user-id': hostId }, payload: { title: 'Midnight Studio', idempotencyKey } });
    expect(started.statusCode).toBe(201);
    expect(started.json().grant.token).toBeTypeOf('string');

    const joined = await app.inject({ method: 'POST', url: `/v1/live/streams/${streamId}/join`, headers: { 'x-genx-user-id': '123e4567-e89b-12d3-a456-426614174001' } });
    expect(joined.statusCode).toBe(200);
    expect(joined.json().stream.viewerCount).toBe(1);

    const chat = await app.inject({ method: 'POST', url: `/v1/live/streams/${streamId}/chat`, headers: { 'x-genx-user-id': hostId }, payload: { body: 'Welcome!', idempotencyKey } });
    expect(chat.statusCode).toBe(201);

    const ended = await app.inject({ method: 'POST', url: `/v1/live/streams/${streamId}/end`, headers: { 'x-genx-user-id': hostId } });
    expect(ended.statusCode).toBe(200);
    expect(ended.json().replayUrl).toContain(`${streamId}.m3u8`);
    await app.close();
  });
});
