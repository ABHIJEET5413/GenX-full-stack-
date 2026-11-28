import { describe, expect, it } from 'vitest';
import {
  autocompleteQuerySchema,
  collectionItemActionSchema,
  collectionParamsSchema,
  conversationListQuerySchema,
  conversationMessagesQuerySchema,
  conversationParamsSchema,
  createCollectionSchema,
  createHighlightSchema,
  createPostSchema,
  createReelSchema,
  createUploadSchema,
  REEL_MAX_SIZE_BYTES,
  exploreNearbyQuerySchema,
  exploreQuerySchema,
  exploreTrendingQuerySchema,
  followRequestRespondSchema,
  forwardMessageSchema,
  hashtagParamsSchema,
  highlightItemActionSchema,
  highlightListQuerySchema,
  linkPreviewRequestSchema,
  locationVisibilitySchema,
  authAnonymousSchema,
  authCompleteAccountSchema,
  authLoginV2Schema,
  authSignupSchema,
  messageStarSchema,
  preferenceListQuerySchema,
  presenceQuerySchema,
  presenceUpdateSchema,
  presenceVisibilitySchema,
  reelListQuerySchema,
  reelViewSchema,
  searchIndexDocumentSchema,
  searchQuerySchema,
  searchTypeSchema,
  sendMessageSchema,
  storyFeedQuerySchema,
  storyListQuerySchema,
  storyPollCreateSchema,
  storyPollVoteSchema,
  storyQuestionAnswerSchema,
  storyQuestionCreateSchema,
  storyReactionSchema,
  storyReplySchema,
  storyViewActionSchema,
  updateLocationSchema,
  verificationRequestSchema,
} from './index.js';

const UUID_1 = '11111111-1111-4111-8111-111111111111';
const UUID_2 = '22222222-2222-4222-8222-222222222222';
const UUID_3 = '33333333-3333-4333-8333-333333333333';

describe('@genx/shared-types Wave 1 & Stories prep schemas', () => {
  it('validates simplified V2 auth schemas', () => {
    expect(
      authSignupSchema.parse({
        name: 'Alice',
        username: 'Alice_01',
        dob: '1999-05-10',
        email: 'Alice@Example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      }),
    ).toMatchObject({ username: 'alice_01', email: 'alice@example.com' });
    expect(
      authSignupSchema.safeParse({
        name: 'Alice',
        username: 'alice_01',
        dob: '1999-05-10',
        email: 'alice@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        turnstileToken: 'tok',
      }).success,
    ).toBe(false);
    expect(authAnonymousSchema.parse({ username: 'Guest_01' })).toEqual({ username: 'guest_01' });
    expect(authLoginV2Schema.parse({ identifier: 'Alice', password: 'secret' })).toMatchObject({
      identifier: 'Alice',
    });
    expect(
      authCompleteAccountSchema.parse({
        name: 'Guest Upgraded',
        dob: '1999-05-10',
        email: 'upgraded@example.com',
        password: 'Password123!',
      }),
    ).toMatchObject({ email: 'upgraded@example.com' });
  });

  it('validates Social Graph Wave 1 schemas', () => {
    expect(
      followRequestRespondSchema.parse({ requesterId: UUID_1, action: 'ACCEPT', idempotencyKey: UUID_2 }),
    ).toMatchObject({ action: 'ACCEPT' });
    expect(preferenceListQuerySchema.parse({ preference: 'CLOSE_FRIEND' })).toEqual({
      preference: 'CLOSE_FRIEND',
      limit: 20,
    });
    expect(presenceVisibilitySchema.parse({ visibility: 'FOLLOWERS' })).toEqual({ visibility: 'FOLLOWERS' });
    expect(
      verificationRequestSchema.safeParse({ reason: 'too short', idempotencyKey: UUID_1 }).success,
    ).toBe(false);
    expect(
      verificationRequestSchema.parse({ reason: 'Official creator account verification', idempotencyKey: UUID_1 }),
    ).toMatchObject({ idempotencyKey: UUID_1 });
  });

  it('keeps createPostSchema backward-compatible and validates scheduledAt window', () => {
    expect(createPostSchema.parse({ idempotencyKey: UUID_1, mediaIds: [UUID_2] })).toMatchObject({
      mediaIds: [UUID_2],
    });
    const future = new Date(Date.now() + 60 * 60 * 1_000).toISOString();
    expect(
      createPostSchema.parse({ idempotencyKey: UUID_1, mediaIds: [UUID_2], scheduledAt: future }).scheduledAt,
    ).toBeInstanceOf(Date);
    expect(
      createPostSchema.safeParse({
        idempotencyKey: UUID_1,
        mediaIds: [UUID_2],
        scheduledAt: new Date(Date.now() - 60_000).toISOString(),
      }).success,
    ).toBe(false);
    expect(
      createPostSchema.safeParse({
        idempotencyKey: UUID_1,
        mediaIds: [UUID_2],
        scheduledAt: new Date(Date.now() + 31 * 24 * 60 * 60 * 1_000).toISOString(),
      }).success,
    ).toBe(false);

    expect(createCollectionSchema.parse({ name: 'Favorites', idempotencyKey: UUID_1 })).toEqual({
      name: 'Favorites',
      isPrivate: true,
      idempotencyKey: UUID_1,
    });
    expect(
      collectionItemActionSchema.parse({ collectionId: UUID_1, postId: UUID_2, idempotencyKey: UUID_3 }),
    ).toMatchObject({ collectionId: UUID_1 });
    expect(collectionParamsSchema.parse({ collectionId: UUID_1 })).toEqual({ collectionId: UUID_1 });
  });

  it('validates Messaging Wave 1 schemas and conditional body with attachments', () => {
    expect(
      sendMessageSchema.parse({ conversationId: UUID_1, body: 'Hello', idempotencyKey: UUID_2 }),
    ).toMatchObject({ body: 'Hello' });
    expect(
      sendMessageSchema.parse({
        conversationId: UUID_1,
        attachmentMediaId: UUID_3,
        attachmentType: 'AUDIO_VOICE',
        linkPreviewUrl: 'https://example.com/post',
        idempotencyKey: UUID_2,
      }),
    ).toMatchObject({ attachmentMediaId: UUID_3, attachmentType: 'AUDIO_VOICE' });
    expect(sendMessageSchema.safeParse({ conversationId: UUID_1, idempotencyKey: UUID_2 }).success).toBe(false);

    expect(conversationListQuerySchema.parse({ includeArchived: 'false', limit: '10' })).toEqual({
      includeArchived: false,
      limit: 10,
    });
    expect(conversationMessagesQuerySchema.parse({})).toEqual({ limit: 20 });
    expect(conversationParamsSchema.parse({ conversationId: UUID_1 })).toEqual({ conversationId: UUID_1 });
    expect(
      forwardMessageSchema.parse({ messageId: UUID_1, targetConversationId: UUID_2, idempotencyKey: UUID_3 }),
    ).toMatchObject({ targetConversationId: UUID_2 });
    expect(messageStarSchema.parse({ messageId: UUID_1, starred: true, idempotencyKey: UUID_2 })).toMatchObject({
      starred: true,
    });
    expect(linkPreviewRequestSchema.parse({ url: 'https://genx.dev/docs' })).toEqual({
      url: 'https://genx.dev/docs',
    });
    expect(presenceUpdateSchema.parse({ status: 'ONLINE' })).toEqual({ status: 'ONLINE' });
    expect(presenceQuerySchema.parse({ userIds: [UUID_1, UUID_2] })).toEqual({ userIds: [UUID_1, UUID_2] });
  });

  it('validates Stories Wave 2 prep schemas', () => {
    expect(storyListQuerySchema.parse({ authorId: UUID_1 })).toEqual({ authorId: UUID_1, limit: 20 });
    expect(storyReactionSchema.parse({ storyId: UUID_1, emoji: '🔥', idempotencyKey: UUID_2 })).toMatchObject({
      emoji: '🔥',
    });
    expect(storyReplySchema.parse({ storyId: UUID_1, body: 'Love this', idempotencyKey: UUID_2 })).toMatchObject({
      body: 'Love this',
    });
    expect(
      storyPollCreateSchema.parse({
        storyId: UUID_1,
        question: 'Best theme?',
        options: ['Dark', 'Cyberpunk'],
        idempotencyKey: UUID_2,
      }),
    ).toMatchObject({ options: ['Dark', 'Cyberpunk'] });
    expect(storyPollCreateSchema.safeParse({ storyId: UUID_1, question: 'Q?', options: ['Only one'], idempotencyKey: UUID_2 }).success).toBe(false);
    expect(storyPollVoteSchema.parse({ pollId: UUID_1, optionIndex: 1, idempotencyKey: UUID_2 })).toMatchObject({
      optionIndex: 1,
    });
    expect(
      createHighlightSchema.parse({
        title: 'Summer 26',
        storyIds: [UUID_1, UUID_2],
        coverMediaId: UUID_3,
        idempotencyKey: UUID_1,
      }),
    ).toMatchObject({ title: 'Summer 26' });
  });

  it('validates Phase 06 Stories schemas', () => {
    expect(storyFeedQuerySchema.parse({})).toEqual({ limit: 20 });
    expect(storyFeedQuerySchema.parse({ cursor: 'cur-1', limit: '15' })).toEqual({ cursor: 'cur-1', limit: 15 });
    expect(storyFeedQuerySchema.safeParse({ limit: 51 }).success).toBe(false);

    expect(storyViewActionSchema.parse({ storyId: UUID_1, idempotencyKey: UUID_2 })).toEqual({
      storyId: UUID_1,
      idempotencyKey: UUID_2,
    });
    expect(
      storyQuestionCreateSchema.parse({ storyId: UUID_1, prompt: '  Ask me anything  ', idempotencyKey: UUID_2 }),
    ).toEqual({ storyId: UUID_1, prompt: 'Ask me anything', idempotencyKey: UUID_2 });
    expect(storyQuestionCreateSchema.safeParse({ storyId: UUID_1, prompt: '   ', idempotencyKey: UUID_2 }).success).toBe(
      false,
    );
    expect(
      storyQuestionAnswerSchema.parse({ questionId: UUID_1, body: 'Great question!', idempotencyKey: UUID_2 }),
    ).toMatchObject({ body: 'Great question!' });
    expect(
      highlightItemActionSchema.parse({ highlightId: UUID_1, storyId: UUID_2, idempotencyKey: UUID_3 }),
    ).toMatchObject({ highlightId: UUID_1, storyId: UUID_2 });
    expect(highlightListQuerySchema.parse({ userId: UUID_1 })).toEqual({ userId: UUID_1, limit: 20 });
    expect(highlightListQuerySchema.parse({})).toEqual({ limit: 20 });
  });

  it('validates Phase 06 Reels, Hashtags & Explore schemas', () => {
    expect(
      createReelSchema.parse({
        idempotencyKey: UUID_1,
        mediaId: UUID_2,
        caption: 'First reel',
        durationMs: 15_000,
        audioTrack: 'Neon Beats',
        tags: ['Dance', 'GenX_26'],
      }),
    ).toMatchObject({ durationMs: 15_000, tags: ['dance', 'genx_26'] });
    expect(
      createReelSchema.safeParse({ idempotencyKey: UUID_1, mediaId: UUID_2, durationMs: 0 }).success,
    ).toBe(false);
    expect(
      createReelSchema.safeParse({ idempotencyKey: UUID_1, mediaId: UUID_2, durationMs: 90_001 }).success,
    ).toBe(false);
    expect(
      createReelSchema.safeParse({
        idempotencyKey: UUID_1,
        mediaId: UUID_2,
        durationMs: 12_000,
        scheduledAt: new Date(Date.now() - 60_000).toISOString(),
      }).success,
    ).toBe(false);
    expect(
      createReelSchema.safeParse({
        idempotencyKey: UUID_1,
        mediaId: UUID_2,
        durationMs: 12_000,
        scheduledAt: new Date(Date.now() + 600_000).toISOString(),
      }).success,
    ).toBe(true);
    expect(
      createUploadSchema.safeParse({
        filename: 'photo.jpg',
        contentType: 'image/jpeg',
        contentLength: 1024,
        kind: 'REEL',
        idempotencyKey: UUID_1,
      }).success,
    ).toBe(false);
    expect(
      createUploadSchema.safeParse({
        filename: 'big.mp4',
        contentType: 'video/mp4',
        contentLength: REEL_MAX_SIZE_BYTES + 1,
        kind: 'REEL',
        idempotencyKey: UUID_1,
      }).success,
    ).toBe(false);
    expect(
      createUploadSchema.safeParse({
        filename: 'reel.mp4',
        contentType: 'video/mp4',
        contentLength: REEL_MAX_SIZE_BYTES,
        kind: 'REEL',
        idempotencyKey: UUID_1,
      }).success,
    ).toBe(true);

    expect(reelListQuerySchema.parse({})).toEqual({ limit: 20 });
    expect(
      reelViewSchema.parse({ reelId: UUID_1, watchDurationMs: 0, idempotencyKey: UUID_2 }),
    ).toMatchObject({ watchDurationMs: 0 });
    expect(
      reelViewSchema.safeParse({ reelId: UUID_1, watchDurationMs: 600_001, idempotencyKey: UUID_2 }).success,
    ).toBe(false);

    expect(exploreQuerySchema.parse({ topic: 'music', limit: '30' })).toEqual({ topic: 'music', limit: 30 });
    expect(exploreTrendingQuerySchema.parse({ type: 'VIDEOS', window: 'DAY' })).toEqual({
      type: 'videos',
      window: 'day',
      limit: 18,
    });
    expect(exploreNearbyQuerySchema.parse({})).toEqual({ limit: 6 });
    expect(updateLocationSchema.safeParse({ lat: 28.6139, lng: 77.209 }).success).toBe(true);
    expect(updateLocationSchema.safeParse({ lat: 95, lng: 0 }).success).toBe(false);
    expect(locationVisibilitySchema.parse({ showNearby: false })).toEqual({ showNearby: false });

    expect(hashtagParamsSchema.parse({ tag: '  GenX_2026 ' })).toEqual({ tag: 'genx_2026' });
    expect(hashtagParamsSchema.safeParse({ tag: 'bad-tag!' }).success).toBe(false);
  });

  it('validates Phase 06 Search schemas', () => {
    expect(searchTypeSchema.parse('HASHTAGS')).toBe('HASHTAGS');
    expect(searchTypeSchema.parse('hashtags')).toBe('HASHTAGS');
    expect(autocompleteQuerySchema.parse({ q: '  cyber ' })).toEqual({ q: 'cyber', type: 'ALL', limit: 8 });
    expect(autocompleteQuerySchema.parse({ q: '   ' })).toEqual({ q: '', type: 'ALL', limit: 8 });
    expect(autocompleteQuerySchema.safeParse({ q: 'cyber', limit: 21 }).success).toBe(false);

    expect(searchQuerySchema.parse({ q: 'neon', type: 'users', cursor: 'c1', limit: '25' })).toEqual({
      q: 'neon',
      type: 'USERS',
      cursor: 'c1',
      limit: 25,
    });
    expect(searchQuerySchema.parse({ q: 'neon' })).toEqual({ q: 'neon', type: 'ALL', limit: 20 });
    expect(searchQuerySchema.parse({ q: '   ' })).toEqual({ q: '', type: 'ALL', limit: 20 });

    const indexed = searchIndexDocumentSchema.parse({
      id: 'reel-1',
      type: 'REEL',
      title: 'Midnight Drift',
      subtitle: 'Night ride reel',
      tags: ['drift', 'night'],
      createdAt: '2026-11-26T00:00:00.000Z',
    });
    expect(indexed.score).toBe(0);
    expect(indexed.createdAt).toBeInstanceOf(Date);
    expect(searchIndexDocumentSchema.safeParse({ id: '', type: 'USER', title: 'A' }).success).toBe(false);
  });
});
