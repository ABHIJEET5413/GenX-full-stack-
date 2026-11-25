import { z } from 'zod';

const uuid = () => z.string().uuid();
const isoDateTime = () => z.string().datetime();

export const baseEventSchema = z.object({
  eventId: uuid(),
  topic: z.string().min(1),
  version: z.number().int().positive().default(1),
  timestamp: isoDateTime(),
  aggregateId: z.string().min(1),
});

const eventSchema = <TTopic extends z.ZodType<string>, TPayload extends z.ZodTypeAny>(
  topic: TTopic,
  payload: TPayload,
) => baseEventSchema.extend({ topic, version: z.literal(1).default(1), payload });

// Auth domain
export const userRegisteredV1 = eventSchema(z.literal('identity.user.registered.v1'), z.object({ userId: uuid(), email: z.string().email(), username: z.string().min(1) }));
export const emailVerifiedV1 = eventSchema(z.literal('identity.user.email-verified.v1'), z.object({ userId: uuid() }));
export const sessionCreatedV1 = eventSchema(z.literal('identity.session.created.v1'), z.object({ sessionId: uuid(), userId: uuid(), familyId: uuid(), expiresAt: isoDateTime() }));
export const loginAlertV1 = eventSchema(z.literal('identity.login.alert.v1'), z.object({ userId: uuid(), sessionId: uuid(), method: z.enum(['PASSWORD', 'OAUTH', 'PASSKEY']).optional(), userAgent: z.string().min(1).optional() }));
export const passkeyRegisteredV1 = eventSchema(z.literal('identity.passkey.registered.v1'), z.object({ userId: uuid(), credentialId: z.string().min(1), deviceName: z.string().min(1).nullable().optional() }));

// Social domain
export const followCreatedV1 = eventSchema(z.literal('social.relationship.following.v1'), z.object({ sourceUserId: uuid(), targetUserId: uuid(), idempotencyKey: uuid() }));
export const followRemovedV1 = eventSchema(z.literal('social.relationship.removed.v1'), z.object({ sourceUserId: uuid(), targetUserId: uuid(), idempotencyKey: uuid() }));
export const blockCreatedV1 = eventSchema(z.literal('social.user.blocked.v1'), z.object({ sourceUserId: uuid(), targetUserId: uuid(), idempotencyKey: uuid() }));
export const followRespondedV1 = eventSchema(z.literal('social.follow.responded.v1'), z.object({ requesterId: uuid(), targetUserId: uuid(), action: z.enum(['ACCEPT', 'DECLINE']), idempotencyKey: uuid() }));
export const unfollowedV1 = eventSchema(z.literal('social.unfollowed.v1'), z.object({ sourceUserId: uuid(), targetUserId: uuid(), idempotencyKey: uuid() }));
export const unblockedV1 = eventSchema(z.literal('social.unblocked.v1'), z.object({ sourceUserId: uuid(), targetUserId: uuid(), idempotencyKey: uuid() }));

// Content domain
export const postPublishedV1 = eventSchema(z.literal('content.post.published.v1'), z.object({ postId: uuid(), authorId: uuid(), mediaIds: z.array(uuid()).min(1), tags: z.array(z.string()).default([]), idempotencyKey: uuid() }));
export const postScheduledV1 = eventSchema(z.literal('content.post.scheduled.v1'), z.object({ postId: uuid(), authorId: uuid(), scheduledAt: isoDateTime(), mediaIds: z.array(uuid()).min(1), idempotencyKey: uuid() }));
export const postLikedV1 = eventSchema(z.literal('content.post.liked.v1'), z.object({ postId: uuid(), userId: uuid(), idempotencyKey: uuid() }));
export const postSavedV1 = eventSchema(z.literal('content.post.saved.v1'), z.object({ postId: uuid(), userId: uuid(), idempotencyKey: uuid() }));
export const collectionUpdatedV1 = eventSchema(z.literal('content.collection.updated.v1'), z.object({ collectionId: uuid(), ownerId: uuid(), action: z.enum(['CREATED', 'ITEM_ADDED', 'ITEM_REMOVED', 'DELETED']), postId: uuid().nullable().optional(), idempotencyKey: uuid() }));
export const commentCreatedV1 = eventSchema(z.literal('content.comment.created.v1'), z.object({ commentId: uuid(), postId: uuid(), authorId: uuid(), parentCommentId: uuid().nullable(), idempotencyKey: uuid() }));
export const mediaUploadCompletedV1 = eventSchema(z.literal('content.media.upload-completed.v1'), z.object({ mediaId: uuid(), ownerId: uuid(), objectKey: z.string().min(1), contentType: z.string().min(1) }));
export const storyCreatedV1 = eventSchema(z.literal('content.story.created.v1'), z.object({ storyId: uuid(), authorId: uuid(), audience: z.enum(['PUBLIC', 'FOLLOWERS', 'CLOSE_FRIENDS', 'CUSTOM']), expiresAt: isoDateTime(), mediaIds: z.array(uuid()).min(1), idempotencyKey: uuid() }));
export const storyViewedV1 = eventSchema(z.literal('content.story.viewed.v1'), z.object({ storyId: uuid(), authorId: uuid(), viewerId: uuid() }));
export const storyReactedV1 = eventSchema(z.literal('content.story.reacted.v1'), z.object({ storyId: uuid(), authorId: uuid(), userId: uuid(), emoji: z.string().min(1), idempotencyKey: uuid() }));
export const storyRepliedV1 = eventSchema(z.literal('content.story.replied.v1'), z.object({ storyId: uuid(), authorId: uuid(), userId: uuid(), body: z.string().min(1), replyId: uuid().optional(), idempotencyKey: uuid() }));
export const storyExpiredV1 = eventSchema(z.literal('content.story.expired.v1'), z.object({ storyId: uuid(), authorId: uuid(), expiredAt: isoDateTime(), mediaIds: z.array(uuid()).default([]) }));
export const reelPublishedV1 = eventSchema(z.literal('content.reel.published.v1'), z.object({ reelId: uuid(), authorId: uuid(), mediaId: uuid(), durationMs: z.number().int().positive(), tags: z.array(z.string()).default([]), idempotencyKey: uuid() }));
export const reelViewedV1 = eventSchema(z.literal('content.reel.viewed.v1'), z.object({ reelId: uuid(), authorId: uuid(), viewerId: uuid(), watchDurationMs: z.number().int().min(0), idempotencyKey: uuid() }));

// Messaging domain
export const messageCreatedV1 = eventSchema(z.literal('messaging.message.sent.v1'), z.object({ messageId: uuid(), conversationId: uuid(), senderId: uuid(), replyToMessageId: uuid().nullable(), vanishAt: isoDateTime().nullable(), idempotencyKey: uuid() }));
export const messageEditedV1 = eventSchema(z.literal('messaging.message.edited.v1'), z.object({ messageId: uuid(), conversationId: uuid(), senderId: uuid(), idempotencyKey: uuid() }));
export const messageUnsendV1 = eventSchema(z.literal('messaging.message.unsent.v1'), z.object({ messageId: uuid(), conversationId: uuid(), senderId: uuid(), idempotencyKey: uuid() }));
export const messageForwardedV1 = eventSchema(z.literal('messaging.message.forwarded.v1'), z.object({ sourceMessageId: uuid(), forwardedMessageId: uuid(), targetConversationId: uuid(), senderId: uuid(), idempotencyKey: uuid() }));
export const messageStarredV1 = eventSchema(z.literal('messaging.message.starred.v1'), z.object({ messageId: uuid(), conversationId: uuid(), userId: uuid(), starred: z.boolean(), idempotencyKey: uuid() }));
export const messageReactionV1 = eventSchema(z.enum(['messaging.message.reaction.added.v1', 'messaging.message.reaction.removed.v1']), z.object({ messageId: uuid(), conversationId: uuid(), userId: uuid(), emoji: z.string().min(1), idempotencyKey: uuid() }));
export const messagePinV1 = eventSchema(z.enum(['messaging.message.pin.added.v1', 'messaging.message.pin.removed.v1']), z.object({ messageId: uuid(), conversationId: uuid(), userId: uuid(), pinned: z.boolean(), idempotencyKey: uuid() }));
export const conversationCreatedV1 = eventSchema(z.literal('messaging.conversation.created.v1'), z.object({ conversationId: uuid(), creatorId: uuid(), memberIds: z.array(uuid()).min(1), idempotencyKey: uuid() }));
export const messageRequestCreatedV1 = eventSchema(z.literal('messaging.message-request.created.v1'), z.object({ requestId: uuid(), conversationId: uuid(), requesterId: uuid(), recipientId: uuid(), messageId: uuid(), idempotencyKey: uuid() }));
export const messageRequestRespondedV1 = eventSchema(z.enum(['messaging.message-request.accepted.v1', 'messaging.message-request.declined.v1']), z.object({ requestId: uuid(), conversationId: uuid(), requesterId: uuid(), recipientId: uuid(), action: z.enum(['ACCEPT', 'DECLINE']), idempotencyKey: uuid() }));

// Notification domain
export const notificationCreatedV1 = eventSchema(z.literal('messaging.notification.created.v1'), z.object({ notificationId: uuid(), recipientId: uuid(), type: z.string().min(1) }));

// Search domain
export const searchDocumentIndexedV1 = eventSchema(z.literal('search.document.indexed.v1'), z.object({ documentId: z.string().min(1), documentType: z.enum(['USER', 'POST', 'REEL', 'HASHTAG']), title: z.string().min(1), tags: z.array(z.string()).default([]), score: z.number().default(0), indexedAt: isoDateTime().optional() }));

// Realtime media domain (Phase 07)
export const callStartedV1 = eventSchema(z.literal('calls.call.started.v1'), z.object({ callId: uuid(), initiatorId: uuid(), mode: z.enum(['AUDIO', 'VIDEO', 'GROUP']), participantIds: z.array(uuid()).min(1), idempotencyKey: uuid() }));
export const callEndedV1 = eventSchema(z.literal('calls.call.ended.v1'), z.object({ callId: uuid(), actorId: uuid(), action: z.enum(['ACCEPT', 'DECLINE', 'END']), idempotencyKey: uuid() }));
export const liveStreamStartedV1 = eventSchema(z.literal('live.stream.started.v1'), z.object({ streamId: uuid(), hostId: uuid(), title: z.string().min(1), idempotencyKey: uuid() }));
export const liveStreamEndedV1 = eventSchema(z.literal('live.stream.ended.v1'), z.object({ streamId: uuid(), hostId: uuid(), replayUrl: z.string().optional(), idempotencyKey: uuid() }));
export const watchPartySyncedV1 = eventSchema(z.literal('watch.party.synced.v1'), z.object({ partyId: uuid(), actorId: uuid(), status: z.enum(['PLAYING', 'PAUSED']), positionMs: z.number().int().min(0), version: z.number().int().min(1), idempotencyKey: uuid() }));

// Play & Matchmaking domain (Phase 08)
export const gameMatchCreatedV1 = eventSchema(z.literal('games.match.created.v1'), z.object({ matchId: uuid(), kind: z.enum(['TIC_TAC_TOE', 'ROCK_PAPER_SCISSORS', 'GUESS_THE_WORD', 'CHESS', 'LUDO', 'FLAPPY_BIRD']), creatorId: uuid(), mode: z.enum(['PVP', 'SOLO', 'RANKED']), idempotencyKey: uuid() }));
export const gameMatchCompletedV1 = eventSchema(z.literal('games.match.completed.v1'), z.object({ matchId: uuid(), kind: z.enum(['TIC_TAC_TOE', 'ROCK_PAPER_SCISSORS', 'GUESS_THE_WORD', 'CHESS', 'LUDO', 'FLAPPY_BIRD']), winnerId: uuid().nullable(), playerIds: z.array(uuid()).min(1), eloDelta: z.number().int(), idempotencyKey: uuid() }));
export const blindDateMatchedV1 = eventSchema(z.literal('matchmaking.blind-date.matched.v1'), z.object({ sessionId: uuid(), participantIds: z.array(uuid()).length(2), compatibilityScore: z.number().min(0).max(1), idempotencyKey: uuid() }));
export const blindDateRevealedV1 = eventSchema(z.literal('matchmaking.blind-date.revealed.v1'), z.object({ sessionId: uuid(), participantIds: z.array(uuid()).length(2), status: z.enum(['PARTIAL_REVEAL', 'MUTUAL_REVEAL']), idempotencyKey: uuid() }));

// Communities, Pages, Events & Marketplace domain (Phase 09)
export const communityModerationResolvedV1 = eventSchema(z.literal('community.moderation.resolved.v1'), z.object({ communityId: uuid(), itemId: uuid(), moderatorId: uuid(), decision: z.enum(['APPROVED', 'REMOVED', 'DISMISSED']), idempotencyKey: uuid() }));
export const communityPageInsightV1 = eventSchema(z.literal('community.page.insight-recorded.v1'), z.object({ pageId: uuid(), actorId: uuid(), metric: z.enum(['VIEW', 'FOLLOW', 'CLICK']), count: z.number().int().min(1), idempotencyKey: uuid() }));
export const communityEventRsvpV1 = eventSchema(z.literal('community.event.rsvp.v1'), z.object({ eventId: uuid(), userId: uuid(), status: z.enum(['GOING', 'MAYBE', 'NOT_GOING']), idempotencyKey: uuid() }));
export const marketplaceListingCreatedV1 = eventSchema(z.literal('community.marketplace.listing-created.v1'), z.object({ listingId: uuid(), sellerId: uuid(), priceCents: z.number().int().min(0), currency: z.string().length(3), idempotencyKey: uuid() }));

// Creator & Recommendation domain (Phase 10)
export const creatorBioUpdatedV1 = eventSchema(z.literal('creator.bio.updated.v1'), z.object({ userId: uuid(), linkCount: z.number().int().min(0), idempotencyKey: uuid() }));
export const creatorTipSentV1 = eventSchema(z.literal('creator.tip.sent.v1'), z.object({ tipId: uuid(), senderId: uuid(), creatorId: uuid(), amountCents: z.number().int().min(100), currency: z.string().length(3), testMode: z.literal(true), idempotencyKey: uuid() }));
export const creatorSubscribedV1 = eventSchema(z.literal('creator.subscription.created.v1'), z.object({ subscriptionId: uuid(), subscriberId: uuid(), creatorId: uuid(), tier: z.enum(['SUPPORTER', 'PRO']), testMode: z.literal(true), idempotencyKey: uuid() }));

// Trust, Safety, Data Rights & Admin domain (Phase 11)
export const safetyReportCreatedV1 = eventSchema(z.literal('trust.report.created.v1'), z.object({ reportId: uuid(), reporterId: uuid(), targetType: z.enum(['USER', 'POST', 'COMMENT', 'MESSAGE', 'COMMUNITY']), targetId: uuid(), category: z.string().min(1), idempotencyKey: uuid() }));
export const safetyReportResolvedV1 = eventSchema(z.literal('trust.report.resolved.v1'), z.object({ reportId: uuid(), reviewerId: uuid(), decision: z.enum(['ACTION_TAKEN', 'DISMISSED', 'ESCALATED']), idempotencyKey: uuid() }));
export const dataExportRequestedV1 = eventSchema(z.literal('privacy.export.requested.v1'), z.object({ jobId: uuid(), userId: uuid(), idempotencyKey: uuid() }));
export const accountDeletionRequestedV1 = eventSchema(z.literal('privacy.deletion.requested.v1'), z.object({ jobId: uuid(), userId: uuid(), idempotencyKey: uuid() }));

export const TOPIC_REGISTRY = {
  'identity.user.registered.v1': userRegisteredV1,
  'identity.user.email-verified.v1': emailVerifiedV1,
  'identity.session.created.v1': sessionCreatedV1,
  'identity.login.alert.v1': loginAlertV1,
  'identity.passkey.registered.v1': passkeyRegisteredV1,
  'social.relationship.following.v1': followCreatedV1,
  'social.relationship.removed.v1': followRemovedV1,
  'social.user.blocked.v1': blockCreatedV1,
  'social.follow.responded.v1': followRespondedV1,
  'social.unfollowed.v1': unfollowedV1,
  'social.unblocked.v1': unblockedV1,
  'content.post.published.v1': postPublishedV1,
  'content.post.scheduled.v1': postScheduledV1,
  'content.post.liked.v1': postLikedV1,
  'content.post.saved.v1': postSavedV1,
  'content.collection.updated.v1': collectionUpdatedV1,
  'content.comment.created.v1': commentCreatedV1,
  'content.media.upload-completed.v1': mediaUploadCompletedV1,
  'content.story.created.v1': storyCreatedV1,
  'content.story.viewed.v1': storyViewedV1,
  'content.story.reacted.v1': storyReactedV1,
  'content.story.replied.v1': storyRepliedV1,
  'content.story.expired.v1': storyExpiredV1,
  'content.reel.published.v1': reelPublishedV1,
  'content.reel.viewed.v1': reelViewedV1,
  'messaging.message.sent.v1': messageCreatedV1,
  'messaging.message.edited.v1': messageEditedV1,
  'messaging.message.unsent.v1': messageUnsendV1,
  'messaging.message.forwarded.v1': messageForwardedV1,
  'messaging.message.starred.v1': messageStarredV1,
  'messaging.message.reaction.added.v1': messageReactionV1,
  'messaging.message.reaction.removed.v1': messageReactionV1,
  'messaging.message.pin.added.v1': messagePinV1,
  'messaging.message.pin.removed.v1': messagePinV1,
  'messaging.conversation.created.v1': conversationCreatedV1,
  'messaging.message-request.created.v1': messageRequestCreatedV1,
  'messaging.message-request.accepted.v1': messageRequestRespondedV1,
  'messaging.message-request.declined.v1': messageRequestRespondedV1,
  'messaging.notification.created.v1': notificationCreatedV1,
  'search.document.indexed.v1': searchDocumentIndexedV1,
  'calls.call.started.v1': callStartedV1,
  'calls.call.ended.v1': callEndedV1,
  'live.stream.started.v1': liveStreamStartedV1,
  'live.stream.ended.v1': liveStreamEndedV1,
  'watch.party.synced.v1': watchPartySyncedV1,
  'games.match.created.v1': gameMatchCreatedV1,
  'games.match.completed.v1': gameMatchCompletedV1,
  'matchmaking.blind-date.matched.v1': blindDateMatchedV1,
  'matchmaking.blind-date.revealed.v1': blindDateRevealedV1,
  'community.moderation.resolved.v1': communityModerationResolvedV1,
  'community.page.insight-recorded.v1': communityPageInsightV1,
  'community.event.rsvp.v1': communityEventRsvpV1,
  'community.marketplace.listing-created.v1': marketplaceListingCreatedV1,
  'creator.bio.updated.v1': creatorBioUpdatedV1,
  'creator.tip.sent.v1': creatorTipSentV1,
  'creator.subscription.created.v1': creatorSubscribedV1,
  'trust.report.created.v1': safetyReportCreatedV1,
  'trust.report.resolved.v1': safetyReportResolvedV1,
  'privacy.export.requested.v1': dataExportRequestedV1,
  'privacy.deletion.requested.v1': accountDeletionRequestedV1,
} as const;

export type BaseEvent = z.infer<typeof baseEventSchema>;
export type UserRegisteredV1 = z.infer<typeof userRegisteredV1>;
export type EmailVerifiedV1 = z.infer<typeof emailVerifiedV1>;
export type SessionCreatedV1 = z.infer<typeof sessionCreatedV1>;
export type LoginAlertV1 = z.infer<typeof loginAlertV1>;
export type PasskeyRegisteredV1 = z.infer<typeof passkeyRegisteredV1>;
export type FollowCreatedV1 = z.infer<typeof followCreatedV1>;
export type FollowRemovedV1 = z.infer<typeof followRemovedV1>;
export type BlockCreatedV1 = z.infer<typeof blockCreatedV1>;
export type FollowRespondedV1 = z.infer<typeof followRespondedV1>;
export type UnfollowedV1 = z.infer<typeof unfollowedV1>;
export type UnblockedV1 = z.infer<typeof unblockedV1>;
export type PostPublishedV1 = z.infer<typeof postPublishedV1>;
export type PostScheduledV1 = z.infer<typeof postScheduledV1>;
export type PostLikedV1 = z.infer<typeof postLikedV1>;
export type PostSavedV1 = z.infer<typeof postSavedV1>;
export type CollectionUpdatedV1 = z.infer<typeof collectionUpdatedV1>;
export type CommentCreatedV1 = z.infer<typeof commentCreatedV1>;
export type MediaUploadCompletedV1 = z.infer<typeof mediaUploadCompletedV1>;
export type StoryCreatedV1 = z.infer<typeof storyCreatedV1>;
export type StoryViewedV1 = z.infer<typeof storyViewedV1>;
export type StoryReactedV1 = z.infer<typeof storyReactedV1>;
export type StoryRepliedV1 = z.infer<typeof storyRepliedV1>;
export type StoryExpiredV1 = z.infer<typeof storyExpiredV1>;
export type ReelPublishedV1 = z.infer<typeof reelPublishedV1>;
export type ReelViewedV1 = z.infer<typeof reelViewedV1>;
export type MessageCreatedV1 = z.infer<typeof messageCreatedV1>;
export type MessageEditedV1 = z.infer<typeof messageEditedV1>;
export type MessageUnsendV1 = z.infer<typeof messageUnsendV1>;
export type MessageForwardedV1 = z.infer<typeof messageForwardedV1>;
export type MessageStarredV1 = z.infer<typeof messageStarredV1>;
export type MessageReactionV1 = z.infer<typeof messageReactionV1>;
export type MessagePinV1 = z.infer<typeof messagePinV1>;
export type ConversationCreatedV1 = z.infer<typeof conversationCreatedV1>;
export type MessageRequestCreatedV1 = z.infer<typeof messageRequestCreatedV1>;
export type MessageRequestRespondedV1 = z.infer<typeof messageRequestRespondedV1>;
export type NotificationCreatedV1 = z.infer<typeof notificationCreatedV1>;
export type SearchDocumentIndexedV1 = z.infer<typeof searchDocumentIndexedV1>;
export type GameMatchCreatedV1 = z.infer<typeof gameMatchCreatedV1>;
export type GameMatchCompletedV1 = z.infer<typeof gameMatchCompletedV1>;
export type BlindDateMatchedV1 = z.infer<typeof blindDateMatchedV1>;
export type BlindDateRevealedV1 = z.infer<typeof blindDateRevealedV1>;
export type CommunityModerationResolvedV1 = z.infer<typeof communityModerationResolvedV1>;
export type CommunityPageInsightV1 = z.infer<typeof communityPageInsightV1>;
export type CommunityEventRsvpV1 = z.infer<typeof communityEventRsvpV1>;
export type MarketplaceListingCreatedV1 = z.infer<typeof marketplaceListingCreatedV1>;
export type CreatorBioUpdatedV1 = z.infer<typeof creatorBioUpdatedV1>;
export type CreatorTipSentV1 = z.infer<typeof creatorTipSentV1>;
export type CreatorSubscribedV1 = z.infer<typeof creatorSubscribedV1>;
export type SafetyReportCreatedV1 = z.infer<typeof safetyReportCreatedV1>;
export type SafetyReportResolvedV1 = z.infer<typeof safetyReportResolvedV1>;
export type DataExportRequestedV1 = z.infer<typeof dataExportRequestedV1>;
export type AccountDeletionRequestedV1 = z.infer<typeof accountDeletionRequestedV1>;
export type EventTopic = keyof typeof TOPIC_REGISTRY;
export type DomainEvent = z.infer<(typeof TOPIC_REGISTRY)[EventTopic]>;
