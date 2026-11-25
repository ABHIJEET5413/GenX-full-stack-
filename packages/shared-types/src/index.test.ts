import { describe, expect, it } from 'vitest';
import {
  collectionItemActionSchema,
  collectionParamsSchema,
  conversationListQuerySchema,
  conversationMessagesQuerySchema,
  conversationParamsSchema,
  createCollectionSchema,
  createHighlightSchema,
  createPostSchema,
  followRequestRespondSchema,
  forwardMessageSchema,
  linkPreviewRequestSchema,
  messageStarSchema,
  oauthCallbackQuerySchema,
  passkeyLoginFinishSchema,
  passkeyLoginStartSchema,
  passkeyRegisterFinishSchema,
  preferenceListQuerySchema,
  presenceQuerySchema,
  presenceUpdateSchema,
  presenceVisibilitySchema,
  sendMessageSchema,
  storyListQuerySchema,
  storyPollCreateSchema,
  storyPollVoteSchema,
  storyReactionSchema,
  storyReplySchema,
  verificationRequestSchema,
} from './index.js';

const UUID_1 = '11111111-1111-4111-8111-111111111111';
const UUID_2 = '22222222-2222-4222-8222-222222222222';
const UUID_3 = '33333333-3333-4333-8333-333333333333';

describe('@genx/shared-types Wave 1 & Stories prep schemas', () => {
  it('validates Auth Wave 1 schemas', () => {
    expect(oauthCallbackQuerySchema.parse({ code: 'auth-code', state: 'opaque-state' })).toEqual({
      code: 'auth-code',
      state: 'opaque-state',
    });
    expect(oauthCallbackQuerySchema.safeParse({ code: '', state: 's' }).success).toBe(false);

    expect(
      passkeyRegisterFinishSchema.parse({
        credentialId: 'cred-1',
        publicKey: 'pk-1',
        transports: ['internal'],
        deviceName: 'MacBook',
      }),
    ).toMatchObject({ credentialId: 'cred-1' });
    expect(passkeyLoginStartSchema.parse({})).toEqual({});
    expect(passkeyLoginStartSchema.parse({ email: 'USER@Example.com' })).toEqual({ email: 'user@example.com' });
    expect(
      passkeyLoginFinishSchema.parse({
        credentialId: 'cred-1',
        challenge: 'ch-1',
        signature: 'sig-1',
        clientDataJson: 'cdj-1',
        authenticatorData: 'ad-1',
      }),
    ).toMatchObject({ credentialId: 'cred-1' });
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
});
