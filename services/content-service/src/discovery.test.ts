import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { extractHashtagsAndMentions, InvalidReelMediaError, type DiscoveryRepository } from './discovery.js';
import { UnavailableContentRepository } from './repository.js';

describe('Phase 06 discovery: hashtags, mentions, Reels & Explore', () => {
  it('extracts normalized hashtags and mentions without duplicates', () => {
    const res = extractHashtagsAndMentions('Night ramen in #Tokyo #genx with @Zara.Malik and @arjun_99 #tokyo');
    expect(res.tags).toEqual(['tokyo', 'genx']);
    expect(res.mentions).toEqual(['zara.malik', 'arjun_99']);
  });

  it('serves Reels, Explore trending, and Hashtags routes and removes /v1/explore/seen', async () => {
    const sampleId = '223e4567-e89b-12d3-a456-426614174010';
    const authorId = '123e4567-e89b-12d3-a456-426614174000';
    const trendingCalls: Array<{ viewerId: string; type: string; window: string; limit: number; isAnonymous?: boolean }> = [];
    const discovery: DiscoveryRepository = {
      createReel: async (author, input) => ({ id: sampleId, authorId: author, createdAt: new Date(), durationMs: input.durationMs, audioTrack: input.audioTrack ?? null }),
      listReels: async () => ({ items: [{ id: sampleId, authorId, kind: 'REEL', caption: '#neon', location: null, durationMs: 15000, audioTrack: 'Synthwave', createdAt: new Date(), media: [] }] }),
      recordReelView: async () => undefined,
      listByHashtag: async () => ({ items: [] }),
      listTrendingHashtags: async () => [{ tag: 'neon', score: 42 }],
      listExplore: async () => ({ items: [] }),
      listExploreTrending: async (viewerId, query) => {
        trendingCalls.push({ viewerId, type: query.type, window: query.window, limit: query.limit, ...(query.isAnonymous !== undefined ? { isAnonymous: query.isAnonymous } : {}) });
        return {
          items: [
            {
              id: sampleId,
              ...(query.isAnonymous ? {} : { authorId }),
              caption: 'Trending',
              createdAt: new Date('2026-11-28T00:00:00.000Z'),
              mediaType: 'IMAGE',
              thumbnailUrl: 'https://cdn.example/img.jpg',
              isMulti: false,
              likeCount: 10,
              commentCount: 2,
              saveCount: 1,
              score: 5.5,
              media: [{ url: 'https://cdn.example/img.jpg', contentType: 'image/jpeg', altText: null }],
            },
          ],
        };
      },
    };
    const app = buildApp({ repository: new UnavailableContentRepository(), discovery });

    const reelRes = await app.inject({ method: 'POST', url: '/v1/reels', headers: { 'x-genx-user-id': authorId }, payload: { idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c', mediaId: '323e4567-e89b-12d3-a456-426614174020', durationMs: 15000, audioTrack: 'Synthwave' } });
    expect(reelRes.statusCode).toBe(201);
    expect((await app.inject({ method: 'GET', url: '/v1/reels', headers: { 'x-genx-user-id': authorId } })).json().items).toHaveLength(1);
    expect((await app.inject({ method: 'GET', url: '/v1/hashtags/trending', headers: { 'x-genx-user-id': authorId } })).json().items).toEqual([{ tag: 'neon', score: 42 }]);
    expect((await app.inject({ method: 'POST', url: '/v1/explore/seen', headers: { 'x-genx-user-id': authorId }, payload: { postIds: [sampleId] } })).statusCode).toBe(404);

    const trendingRes = await app.inject({
      method: 'GET',
      url: '/v1/explore/trending?type=photos&window=day&limit=18',
      headers: { 'x-genx-user-id': authorId, 'x-genx-account-type': 'NORMAL' },
    });
    expect(trendingRes.statusCode).toBe(200);
    expect(trendingRes.json().items[0].authorId).toBe(authorId);

    const anonAliasRes = await app.inject({
      method: 'GET',
      url: '/explore/trending',
      headers: { 'x-genx-user-id': authorId, 'x-genx-account-type': 'ANONYMOUS' },
    });
    expect(anonAliasRes.statusCode).toBe(200);
    expect(anonAliasRes.json().items[0].authorId).toBeUndefined();
    expect(trendingCalls[1]?.isAnonymous).toBe(true);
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
