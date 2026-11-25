import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import {
  TOPIC_REGISTRY,
  baseEventSchema,
  blockCreatedV1,
  collectionUpdatedV1,
  commentCreatedV1,
  conversationCreatedV1,
  emailVerifiedV1,
  followCreatedV1,
  followRemovedV1,
  followRespondedV1,
  loginAlertV1,
  mediaUploadCompletedV1,
  messageCreatedV1,
  messageEditedV1,
  messageForwardedV1,
  messagePinV1,
  messageReactionV1,
  messageRequestCreatedV1,
  messageRequestRespondedV1,
  messageStarredV1,
  messageUnsendV1,
  notificationCreatedV1,
  passkeyRegisteredV1,
  postLikedV1,
  postPublishedV1,
  postSavedV1,
  postScheduledV1,
  reelPublishedV1,
  reelViewedV1,
  searchDocumentIndexedV1,
  sessionCreatedV1,
  storyCreatedV1,
  storyExpiredV1,
  storyReactedV1,
  storyRepliedV1,
  storyViewedV1,
  unblockedV1,
  unfollowedV1,
  userRegisteredV1,
} from './index.js';

const UUID_1 = '11111111-1111-4111-8111-111111111111';
const UUID_2 = '22222222-2222-4222-8222-222222222222';
const UUID_3 = '33333333-3333-4333-8333-333333333333';
const UUID_4 = '44444444-4444-4444-8444-444444444444';
const NOW = '2026-11-26T00:00:00.000Z';

const baseEnvelope = (topic: string, aggregateId = UUID_1) => ({
  eventId: UUID_1,
  topic,
  timestamp: NOW,
  aggregateId,
});

const validSamples: ReadonlyArray<{
  name: string;
  schema: z.ZodTypeAny;
  topic: string;
  payload: Record<string, unknown>;
}> = [
  {
    name: 'userRegisteredV1',
    schema: userRegisteredV1,
    topic: 'identity.user.registered.v1',
    payload: { userId: UUID_1, email: 'user@example.com', username: 'genx_user' },
  },
  {
    name: 'emailVerifiedV1',
    schema: emailVerifiedV1,
    topic: 'identity.user.email-verified.v1',
    payload: { userId: UUID_1 },
  },
  {
    name: 'sessionCreatedV1',
    schema: sessionCreatedV1,
    topic: 'identity.session.created.v1',
    payload: { sessionId: UUID_1, userId: UUID_2, familyId: UUID_3, expiresAt: NOW },
  },
  {
    name: 'loginAlertV1',
    schema: loginAlertV1,
    topic: 'identity.login.alert.v1',
    payload: { userId: UUID_1, sessionId: UUID_2, method: 'PASSWORD', userAgent: 'Mozilla/5.0' },
  },
  {
    name: 'passkeyRegisteredV1',
    schema: passkeyRegisteredV1,
    topic: 'identity.passkey.registered.v1',
    payload: { userId: UUID_1, credentialId: 'cred-1', deviceName: 'MacBook Pro' },
  },
  {
    name: 'followCreatedV1',
    schema: followCreatedV1,
    topic: 'social.relationship.following.v1',
    payload: { sourceUserId: UUID_1, targetUserId: UUID_2, idempotencyKey: UUID_3 },
  },
  {
    name: 'followRemovedV1',
    schema: followRemovedV1,
    topic: 'social.relationship.removed.v1',
    payload: { sourceUserId: UUID_1, targetUserId: UUID_2, idempotencyKey: UUID_3 },
  },
  {
    name: 'blockCreatedV1',
    schema: blockCreatedV1,
    topic: 'social.user.blocked.v1',
    payload: { sourceUserId: UUID_1, targetUserId: UUID_2, idempotencyKey: UUID_3 },
  },
  {
    name: 'followRespondedV1',
    schema: followRespondedV1,
    topic: 'social.follow.responded.v1',
    payload: { requesterId: UUID_1, targetUserId: UUID_2, action: 'ACCEPT', idempotencyKey: UUID_3 },
  },
  {
    name: 'unfollowedV1',
    schema: unfollowedV1,
    topic: 'social.unfollowed.v1',
    payload: { sourceUserId: UUID_1, targetUserId: UUID_2, idempotencyKey: UUID_3 },
  },
  {
    name: 'unblockedV1',
    schema: unblockedV1,
    topic: 'social.unblocked.v1',
    payload: { sourceUserId: UUID_1, targetUserId: UUID_2, idempotencyKey: UUID_3 },
  },
  {
    name: 'postPublishedV1',
    schema: postPublishedV1,
    topic: 'content.post.published.v1',
    payload: { postId: UUID_1, authorId: UUID_2, mediaIds: [UUID_3], tags: ['genx'], idempotencyKey: UUID_4 },
  },
  {
    name: 'postScheduledV1',
    schema: postScheduledV1,
    topic: 'content.post.scheduled.v1',
    payload: { postId: UUID_1, authorId: UUID_2, scheduledAt: NOW, mediaIds: [UUID_3], idempotencyKey: UUID_4 },
  },
  {
    name: 'postLikedV1',
    schema: postLikedV1,
    topic: 'content.post.liked.v1',
    payload: { postId: UUID_1, userId: UUID_2, idempotencyKey: UUID_3 },
  },
  {
    name: 'postSavedV1',
    schema: postSavedV1,
    topic: 'content.post.saved.v1',
    payload: { postId: UUID_1, userId: UUID_2, idempotencyKey: UUID_3 },
  },
  {
    name: 'collectionUpdatedV1',
    schema: collectionUpdatedV1,
    topic: 'content.collection.updated.v1',
    payload: { collectionId: UUID_1, ownerId: UUID_2, action: 'ITEM_ADDED', postId: UUID_3, idempotencyKey: UUID_4 },
  },
  {
    name: 'commentCreatedV1',
    schema: commentCreatedV1,
    topic: 'content.comment.created.v1',
    payload: {
      commentId: UUID_1,
      postId: UUID_2,
      authorId: UUID_3,
      parentCommentId: null,
      idempotencyKey: UUID_4,
    },
  },
  {
    name: 'mediaUploadCompletedV1',
    schema: mediaUploadCompletedV1,
    topic: 'content.media.upload-completed.v1',
    payload: { mediaId: UUID_1, ownerId: UUID_2, objectKey: 'media/1.jpg', contentType: 'image/jpeg' },
  },
  {
    name: 'storyCreatedV1',
    schema: storyCreatedV1,
    topic: 'content.story.created.v1',
    payload: {
      storyId: UUID_1,
      authorId: UUID_2,
      audience: 'PUBLIC',
      expiresAt: NOW,
      mediaIds: [UUID_3],
      idempotencyKey: UUID_4,
    },
  },
  {
    name: 'storyViewedV1',
    schema: storyViewedV1,
    topic: 'content.story.viewed.v1',
    payload: { storyId: UUID_1, authorId: UUID_2, viewerId: UUID_3 },
  },
  {
    name: 'storyReactedV1',
    schema: storyReactedV1,
    topic: 'content.story.reacted.v1',
    payload: { storyId: UUID_1, authorId: UUID_2, userId: UUID_3, emoji: '🔥', idempotencyKey: UUID_4 },
  },
  { name: 'storyRepliedV1', schema: storyRepliedV1, topic: 'content.story.replied.v1', payload: { storyId: UUID_1, authorId: UUID_2, userId: UUID_3, body: 'Awesome!', replyId: UUID_4, idempotencyKey: UUID_1 } },
  { name: 'storyExpiredV1', schema: storyExpiredV1, topic: 'content.story.expired.v1', payload: { storyId: UUID_1, authorId: UUID_2, expiredAt: NOW, mediaIds: [UUID_3] } },
  { name: 'reelPublishedV1', schema: reelPublishedV1, topic: 'content.reel.published.v1', payload: { reelId: UUID_1, authorId: UUID_2, mediaId: UUID_3, durationMs: 12000, tags: ['genx'], idempotencyKey: UUID_4 } },
  { name: 'reelViewedV1', schema: reelViewedV1, topic: 'content.reel.viewed.v1', payload: { reelId: UUID_1, authorId: UUID_2, viewerId: UUID_3, watchDurationMs: 4500, idempotencyKey: UUID_4 } },
  { name: 'searchDocumentIndexedV1', schema: searchDocumentIndexedV1, topic: 'search.document.indexed.v1', payload: { documentId: 'post-1', documentType: 'POST', title: 'Sunset', tags: ['travel'], score: 1.5, indexedAt: NOW } },
  {
    name: 'messageCreatedV1',
    schema: messageCreatedV1,
    topic: 'messaging.message.sent.v1',
    payload: {
      messageId: UUID_1,
      conversationId: UUID_2,
      senderId: UUID_3,
      replyToMessageId: null,
      vanishAt: null,
      idempotencyKey: UUID_4,
    },
  },
  {
    name: 'messageEditedV1',
    schema: messageEditedV1,
    topic: 'messaging.message.edited.v1',
    payload: { messageId: UUID_1, conversationId: UUID_2, senderId: UUID_3, idempotencyKey: UUID_4 },
  },
  {
    name: 'messageUnsendV1',
    schema: messageUnsendV1,
    topic: 'messaging.message.unsent.v1',
    payload: { messageId: UUID_1, conversationId: UUID_2, senderId: UUID_3, idempotencyKey: UUID_4 },
  },
  {
    name: 'messageForwardedV1',
    schema: messageForwardedV1,
    topic: 'messaging.message.forwarded.v1',
    payload: {
      sourceMessageId: UUID_1,
      forwardedMessageId: UUID_2,
      targetConversationId: UUID_3,
      senderId: UUID_4,
      idempotencyKey: UUID_1,
    },
  },
  {
    name: 'messageStarredV1',
    schema: messageStarredV1,
    topic: 'messaging.message.starred.v1',
    payload: { messageId: UUID_1, conversationId: UUID_2, userId: UUID_3, starred: true, idempotencyKey: UUID_4 },
  },
  {
    name: 'messageReactionV1',
    schema: messageReactionV1,
    topic: 'messaging.message.reaction.added.v1',
    payload: { messageId: UUID_1, conversationId: UUID_2, userId: UUID_3, emoji: '🔥', idempotencyKey: UUID_4 },
  },
  {
    name: 'messagePinV1',
    schema: messagePinV1,
    topic: 'messaging.message.pin.added.v1',
    payload: { messageId: UUID_1, conversationId: UUID_2, userId: UUID_3, pinned: true, idempotencyKey: UUID_4 },
  },
  {
    name: 'conversationCreatedV1',
    schema: conversationCreatedV1,
    topic: 'messaging.conversation.created.v1',
    payload: { conversationId: UUID_1, creatorId: UUID_2, memberIds: [UUID_2, UUID_3], idempotencyKey: UUID_4 },
  },
  {
    name: 'messageRequestCreatedV1',
    schema: messageRequestCreatedV1,
    topic: 'messaging.message-request.created.v1',
    payload: {
      requestId: UUID_1,
      conversationId: UUID_2,
      requesterId: UUID_3,
      recipientId: UUID_4,
      messageId: UUID_1,
      idempotencyKey: UUID_2,
    },
  },
  {
    name: 'messageRequestRespondedV1',
    schema: messageRequestRespondedV1,
    topic: 'messaging.message-request.accepted.v1',
    payload: {
      requestId: UUID_1,
      conversationId: UUID_2,
      requesterId: UUID_3,
      recipientId: UUID_4,
      action: 'ACCEPT',
      idempotencyKey: UUID_1,
    },
  },
  {
    name: 'notificationCreatedV1',
    schema: notificationCreatedV1,
    topic: 'messaging.notification.created.v1',
    payload: { notificationId: UUID_1, recipientId: UUID_2, type: 'MESSAGE' },
  },
];

describe('@genx/event-contracts', () => {
  it('validates baseEventSchema and defaults version to 1', () => {
    const parsed = baseEventSchema.parse(baseEnvelope('custom.event.v1'));
    expect(parsed.version).toBe(1);

    expect(
      baseEventSchema.safeParse({
        eventId: 'not-a-uuid',
        topic: '',
        timestamp: 'invalid-date',
        aggregateId: '',
      }).success,
    ).toBe(false);
  });

  it.each(validSamples)('parses valid $name and rejects invalid inputs', ({ schema, topic, payload }) => {
    const valid = { ...baseEnvelope(topic), payload };
    const parsed = schema.safeParse(valid);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect((parsed.data as { version: number }).version).toBe(1);
    }

    expect(schema.safeParse({ ...valid, topic: 'unexpected.topic.v1' }).success).toBe(false);
    expect(schema.safeParse({ ...valid, version: 2 }).success).toBe(false);
    expect(schema.safeParse({ ...valid, payload: {} }).success).toBe(false);
  });

  it('registers every topic in TOPIC_REGISTRY', () => {
    for (const sample of validSamples) {
      const schema = TOPIC_REGISTRY[sample.topic as keyof typeof TOPIC_REGISTRY];
      expect(schema).toBe(sample.schema);
      expect(schema.safeParse({ ...baseEnvelope(sample.topic), payload: sample.payload }).success).toBe(true);
    }
    expect(TOPIC_REGISTRY['messaging.message.reaction.removed.v1']).toBe(messageReactionV1);
    expect(TOPIC_REGISTRY['messaging.message.pin.removed.v1']).toBe(messagePinV1);
    expect(TOPIC_REGISTRY['messaging.message-request.declined.v1']).toBe(messageRequestRespondedV1);
  });

  it('validates Wave 1 contract payload constraints', () => {
    expect(
      followRespondedV1.safeParse({
        ...baseEnvelope('social.follow.responded.v1'),
        payload: { requesterId: UUID_1, targetUserId: UUID_2, action: 'INVALID', idempotencyKey: UUID_3 },
      }).success,
    ).toBe(false);

    expect(
      postScheduledV1.safeParse({
        ...baseEnvelope('content.post.scheduled.v1'),
        payload: { postId: UUID_1, authorId: UUID_2, scheduledAt: 'not-a-date', mediaIds: [UUID_3], idempotencyKey: UUID_4 },
      }).success,
    ).toBe(false);

    expect(
      collectionUpdatedV1.safeParse({
        ...baseEnvelope('content.collection.updated.v1'),
        payload: { collectionId: UUID_1, ownerId: UUID_2, action: 'CREATED', idempotencyKey: UUID_3 },
      }).success,
    ).toBe(true);

    expect(
      storyReactedV1.safeParse({
        ...baseEnvelope('content.story.reacted.v1'),
        payload: { storyId: UUID_1, authorId: UUID_2, userId: UUID_3, emoji: '', idempotencyKey: UUID_4 },
      }).success,
    ).toBe(false);

    expect(
      loginAlertV1.safeParse({
        ...baseEnvelope('identity.login.alert.v1'),
        payload: { userId: UUID_1, sessionId: UUID_2 },
      }).success,
    ).toBe(true);
  });

  it('validates Phase 06 story, reel, and search contract constraints', () => {
    expect(storyRepliedV1.safeParse({ ...baseEnvelope('content.story.replied.v1'), payload: { storyId: UUID_1, authorId: UUID_2, userId: UUID_3, body: '', idempotencyKey: UUID_4 } }).success).toBe(false);
    expect(storyExpiredV1.safeParse({ ...baseEnvelope('content.story.expired.v1'), payload: { storyId: UUID_1, authorId: UUID_2, expiredAt: NOW } }).success).toBe(true);
    expect(reelPublishedV1.safeParse({ ...baseEnvelope('content.reel.published.v1'), payload: { reelId: UUID_1, authorId: UUID_2, mediaId: UUID_3, durationMs: 0, idempotencyKey: UUID_4 } }).success).toBe(false);
    expect(reelViewedV1.safeParse({ ...baseEnvelope('content.reel.viewed.v1'), payload: { reelId: UUID_1, authorId: UUID_2, viewerId: UUID_3, watchDurationMs: -1, idempotencyKey: UUID_4 } }).success).toBe(false);
    expect(searchDocumentIndexedV1.safeParse({ ...baseEnvelope('search.document.indexed.v1'), payload: { documentId: 'u1', documentType: 'USER', title: 'genx' } }).success).toBe(true);
    expect(searchDocumentIndexedV1.safeParse({ ...baseEnvelope('search.document.indexed.v1'), payload: { documentId: 'u1', documentType: 'STORY', title: 'genx' } }).success).toBe(false);
  });
});
