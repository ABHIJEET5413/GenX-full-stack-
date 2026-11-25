import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { buildApp } from './app.js';
import { assignExperimentVariant, rankCandidates, type RankInputItem } from './ranker.js';
import type { RecommendationRepository } from './repository.js';

const USER = '11111111-1111-4111-8111-111111111111';
const CREATOR = '22222222-2222-4222-8222-222222222222';

describe('recommendation ranking property tests & creator monetization flags', () => {
  it('assigns deterministic experiment buckets and produces finite, stable explainable rankings', () => {
    const v1 = assignExperimentVariant(USER, 'feed_rank_v1', true);
    const v2 = assignExperimentVariant(USER, 'feed_rank_v1', true);
    expect(v1).toBe(v2);
    expect(assignExperimentVariant(USER, 'feed_rank_v1', false)).toBe('control');

    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            authorId: fc.uuid(),
            title: fc.string({ minLength: 1, maxLength: 40 }),
            tags: fc.array(fc.constantFrom('music', 'tech', 'art', 'sports'), { maxLength: 3 }),
            engagement: fc.integer({ min: 0, max: 100_000 }),
            ageHours: fc.integer({ min: 0, max: 720 }),
          }),
          { maxLength: 20 },
        ),
        (items: RankInputItem[]) => {
          const rankedA = rankCandidates(items, { userId: USER, experimentKey: 'exp_1', rerankEnabled: false });
          const rankedB = rankCandidates(items, { userId: USER, experimentKey: 'exp_1', rerankEnabled: false });
          expect(rankedA).toEqual(rankedB);
          for (let i = 0; i < rankedA.length; i += 1) {
            expect(Number.isFinite(rankedA[i]!.score)).toBe(true);
            expect(rankedA[i]!.reasons.length).toBeGreaterThan(0);
            expect(rankedA[i]!.fallbackUsed).toBe(true);
            if (i > 0) expect(rankedA[i - 1]!.score).toBeGreaterThanOrEqual(rankedA[i]!.score);
          }
        },
      ),
    );
  });

  it('serves explainable recommendations, link-in-bio, insights, and gates tips behind ENABLE_CREATOR_MONETIZATION', async () => {
    const repo: RecommendationRepository = {
      isReady: async () => true,
      recommend: async (userId, _surface, experimentKey) => ({
        items: rankCandidates(
          [
            { id: 'aaaa0001-0000-4000-8000-000000000001', authorId: CREATOR, title: 'Design Systems', tags: ['design'], engagement: 400, ageHours: 2 },
            { id: 'aaaa0001-0000-4000-8000-000000000002', authorId: USER, title: 'Rust Async', tags: ['tech'], engagement: 40, ageHours: 10 },
          ],
          { userId, experimentKey, userTopics: [] },
        ),
        nextCursor: null,
      }),
      upsertBio: async (userId, input) => ({
        userId, headline: input.headline, links: input.links, updatedAt: new Date().toISOString(),
      }),
      getBio: async (userId) => ({ userId, headline: 'Builder', links: [], updatedAt: new Date().toISOString() }),
      getInsights: async (userId) => ({ userId, subscribersCount: 3, tipsCount: 2, totalTipsCents: 1500, bioLinksCount: 1 }),
      subscribe: async (userId, input) => ({
        id: 'bbbb0001-0000-4000-8000-000000000001', subscriberId: userId, creatorId: input.creatorId, tier: input.tier, testMode: true, createdAt: new Date().toISOString(),
      }),
      sendTip: async (userId, input) => ({
        id: 'cccc0001-0000-4000-8000-000000000001', senderId: userId, creatorId: input.creatorId, amountCents: input.amountCents, currency: input.currency, note: input.note ?? null, testMode: true, createdAt: new Date().toISOString(),
      }),
    };

    const gatedApp = buildApp({ repository: repo, enableCreatorMonetization: false });
    const rec = await gatedApp.inject({ method: 'GET', url: '/v1/recommendations?surface=EXPLORE&limit=10', headers: { 'x-genx-user-id': USER } });
    expect(rec.statusCode).toBe(200);
    expect(rec.json().items[0].fallbackUsed).toBe(true);
    expect(rec.json().items[0].reasons).toContain('fallback_trending');

    const tipBlocked = await gatedApp.inject({
      method: 'POST',
      url: '/v1/creator/tips',
      headers: { 'x-genx-user-id': USER },
      payload: { creatorId: CREATOR, amountCents: 500, currency: 'USD', testMode: true, idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000001' },
    });
    expect(tipBlocked.statusCode).toBe(503);
    expect(tipBlocked.json().flag).toBe('ENABLE_CREATOR_MONETIZATION');

    const openApp = buildApp({ repository: repo, enableCreatorMonetization: true });
    const tipOk = await openApp.inject({
      method: 'POST',
      url: '/v1/creator/tips',
      headers: { 'x-genx-user-id': USER },
      payload: { creatorId: CREATOR, amountCents: 500, currency: 'USD', testMode: true, idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000002' },
    });
    expect(tipOk.statusCode).toBe(201);
    expect(tipOk.json().testMode).toBe(true);
  });
});
