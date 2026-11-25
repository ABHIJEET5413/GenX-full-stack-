import { describe, expect, it } from 'vitest';
import {
  blindDatePrefsSchema,
  createCommunitySchema,
  createEventSchema,
  createGameMatchSchema,
  createPostSchema,
  createSafetyReportSchema,
  loginRequestSchema,
  recommendQuerySchema,
  registerRequestSchema,
} from '../../packages/shared-types/src/index.js';
import { TOPIC_REGISTRY } from '../../packages/event-contracts/src/index.js';

const UUID_1 = '11111111-1111-4111-8111-111111111111';
const UUID_2 = '22222222-2222-4222-8222-222222222222';

describe('GenX consumer-driven contract & event registry suite', () => {
  it('validates all critical cross-service request contracts', () => {
    expect(registerRequestSchema.safeParse({
      email: 'alice@genx.dev',
      username: 'alice_genx',
      password: 'VeryStrongPassword123!',
      dateOfBirth: '1999-05-14',
      idempotencyKey: UUID_1,
    }).success).toBe(true);

    expect(loginRequestSchema.safeParse({ email: 'alice@genx.dev', password: 'VeryStrongPassword123!' }).success).toBe(true);
    expect(createPostSchema.safeParse({ caption: 'Hello GenX', mediaIds: [UUID_2], idempotencyKey: UUID_1 }).success).toBe(true);
    expect(createGameMatchSchema.safeParse({ kind: 'CHESS', mode: 'RANKED', idempotencyKey: UUID_1 }).success).toBe(true);
    expect(blindDatePrefsSchema.safeParse({
      interests: ['music', 'tech'],
      age: 25,
      minAge: 21,
      maxAge: 30,
      idempotencyKey: UUID_1,
    }).success).toBe(true);
    expect(createCommunitySchema.safeParse({ slug: 'genx-builders', name: 'GenX Builders', idempotencyKey: UUID_1 }).success).toBe(true);
    expect(createEventSchema.safeParse({
      title: 'Release Party',
      startsAtIso: '2026-12-01T18:00:00Z',
      timezone: 'Asia/Kolkata',
      location: 'Main Stage',
      idempotencyKey: UUID_1,
    }).success).toBe(true);
    expect(recommendQuerySchema.safeParse({ surface: 'EXPLORE', experimentKey: 'feed_rank_v1', limit: 20 }).success).toBe(true);
    expect(createSafetyReportSchema.safeParse({
      targetType: 'POST',
      targetId: UUID_2,
      category: 'SPAM',
      details: 'Automated spam link',
      idempotencyKey: UUID_1,
    }).success).toBe(true);
  });

  it('guarantees all domain event topics are registered and versioned .vN', () => {
    const topics = Object.keys(TOPIC_REGISTRY);
    expect(topics.length).toBeGreaterThanOrEqual(30);
    for (const topic of topics) {
      expect(topic).toMatch(/^[a-z-]+(?:\.[a-z0-9-]+)+\.v\d+$/);
    }
  });
});
