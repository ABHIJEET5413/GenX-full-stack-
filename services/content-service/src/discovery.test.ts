import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { extractHashtagsAndMentions, InvalidReelMediaError, RedisBloomSeenFilter, type DiscoveryRepository } from './discovery.js';
import type { RedisCommandClient } from './redis-feed-cache.js';
import { UnavailableContentRepository } from './repository.js';

const createInMemoryRedis = (): RedisCommandClient => {
  const bitsets = new Map<string, Set<number>>();
  return {
    command: async (parts) => {
      const [cmd, key, arg1, arg2] = parts;
      if (cmd === 'SETBIT' && key && arg1) {
        let set = bitsets.get(key);
        if (!set) { set = new Set(); bitsets.set(key, set); }
        if (arg2 === '1') set.add(Number(arg1)); else set.delete(Number(arg1));
        return '0';
      }
      if (cmd === 'GETBIT' && key && arg1) return bitsets.get(key)?.has(Number(arg1)) ? '1' : '0';
      if (cmd === 'EXPIRE') return '1';
      return null;
    },
  };
};

describe('Phase 06 discovery: hashtags, mentions, Bloom seen filter, Reels & Explore', () => {
  it('extracts normalized hashtags and mentions without duplicates', () => {
    const res = extractHashtagsAndMentions('Night ramen in #Tokyo #genx with @Zara.Malik and @arjun_99 #tokyo');
    expect(res.tags).toEqual(['tokyo', 'genx']);
    expect(res.mentions).toEqual(['zara.malik', 'arjun_99']);
  });

  it('suppresses seen posts via RedisBloomSeenFilter without false negatives', async () => {
    const filter = new RedisBloomSeenFilter(createInMemoryRedis());
    const viewer = '123e4567-e89b-12d3-a456-426614174000';
    const seenIds = Array.from({ length: 15 }, (_, i) => `123e4567-e89b-12d3-a456-4266141740${String(i).padStart(2, '0')}`);
    const unseenId = '999e4567-e89b-12d3-a456-426614174999';
    await filter.markSeen(viewer, seenIds);
    for (const id of seenIds) expect(await filter.hasSeen(viewer, id)).toBe(true);
    const remaining = await filter.filterUnseen(viewer, [...seenIds.map((id) => ({ id })), { id: unseenId }]);
    expect(remaining).toEqual([{ id: unseenId }]);
  });

  it('serves Reels, Explore, and Hashtags routes through Fastify validation', async () => {
    const sampleId = '223e4567-e89b-12d3-a456-426614174010';
    const authorId = '123e4567-e89b-12d3-a456-426614174000';
    const seen: string[] = [];
    const discovery: DiscoveryRepository = {
      createReel: async (author, input) => ({ id: sampleId, authorId: author, createdAt: new Date(), durationMs: input.durationMs, audioTrack: input.audioTrack ?? null }),
      listReels: async () => ({ items: [{ id: sampleId, authorId, kind: 'REEL', caption: '#neon', location: null, durationMs: 15000, audioTrack: 'Synthwave', createdAt: new Date(), media: [] }] }),
      recordReelView: async () => undefined,
      listByHashtag: async () => ({ items: [] }),
      listTrendingHashtags: async () => [{ tag: 'neon', score: 42 }],
      listExplore: async () => ({ items: [] }),
      markSeen: async (_v, ids) => { seen.push(...ids); },
    };
    const app = buildApp({ repository: new UnavailableContentRepository(), discovery });

    const reelRes = await app.inject({ method: 'POST', url: '/v1/reels', headers: { 'x-genx-user-id': authorId }, payload: { idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c', mediaId: '323e4567-e89b-12d3-a456-426614174020', durationMs: 15000, audioTrack: 'Synthwave' } });
    expect(reelRes.statusCode).toBe(201);
    expect((await app.inject({ method: 'GET', url: '/v1/reels', headers: { 'x-genx-user-id': authorId } })).json().items).toHaveLength(1);
    expect((await app.inject({ method: 'GET', url: '/v1/hashtags/trending', headers: { 'x-genx-user-id': authorId } })).json().items).toEqual([{ tag: 'neon', score: 42 }]);
    expect((await app.inject({ method: 'POST', url: '/v1/explore/seen', headers: { 'x-genx-user-id': authorId }, payload: { postIds: [sampleId] } })).statusCode).toBe(204);
    expect(seen).toEqual([sampleId]);
    await app.close();
  });

  it('rejects invalid reel media with 400 INVALID_REEL_MEDIA and enforces 90s cap', async () => {
    const authorId = '123e4567-e89b-12d3-a456-426614174000';
    const discovery: DiscoveryRepository = {
      createReel: async () => { throw new InvalidReelMediaError(); },
      listReels: async () => ({ items: [] }),
      recordReelView: async () => undefined,
      listByHashtag: async () => ({ items: [] }),
      listTrendingHashtags: async () => [],
      listExplore: async () => ({ items: [] }),
      markSeen: async () => undefined,
    };
    const app = buildApp({ repository: new UnavailableContentRepository(), discovery });

    const invalidMedia = await app.inject({
      method: 'POST',
      url: '/v1/reels',
      headers: { 'x-genx-user-id': authorId },
      payload: { idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c', mediaId: '323e4567-e89b-12d3-a456-426614174020', durationMs: 12000 },
    });
    expect(invalidMedia.statusCode).toBe(400);
    expect(invalidMedia.json().code).toBe('INVALID_REEL_MEDIA');

    const overDuration = await app.inject({
      method: 'POST',
      url: '/v1/reels',
      headers: { 'x-genx-user-id': authorId },
      payload: { idempotencyKey: 'd5edc4a9-d2bd-4d60-8ac5-ddf7866b130d', mediaId: '323e4567-e89b-12d3-a456-426614174020', durationMs: 90_001 },
    });
    expect(overDuration.statusCode).toBe(400);
    await app.close();
  });
});
