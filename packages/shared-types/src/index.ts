import { z } from 'zod';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1_000;
const isWithinFutureWindow = (date: Date, maxAheadMs: number): boolean => date > new Date() && date.getTime() <= Date.now() + maxAheadMs;
const cursorQueryFields = { cursor: z.string().min(1).max(256).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) };
const queryBoolean = z.union([z.boolean(), z.enum(['true', 'false']).transform((value) => value === 'true')]);

export const emailSchema = z.string().trim().toLowerCase().email().max(254);
export const passwordSchema = z.string().min(12).max(128);
export const birthDateSchema = z.coerce.date().refine((value) => value <= new Date(), 'Birth date cannot be in the future');
export const registerRequestSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._]{3,30}$/),
  dateOfBirth: birthDateSchema,
  idempotencyKey: z.string().uuid()
}).strict();
export const totpCodeSchema = z.string().regex(/^\d{6}$/);
export const loginRequestSchema = z.object({ email: emailSchema, password: passwordSchema, totpCode: totpCodeSchema.optional() }).strict();
export const totpVerifySchema = z.object({ code: totpCodeSchema }).strict();
export const sessionParamsSchema = z.object({ sessionId: z.string().uuid() }).strict();
export const relationshipActionSchema = z.object({ targetUserId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const blockActionSchema = relationshipActionSchema;
export const relationshipListQuerySchema = z.object({ cursor: z.string().min(1).max(256).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) }).strict();
export const relationshipPreferenceSchema = relationshipActionSchema.extend({ preference: z.enum(['MUTE', 'RESTRICT', 'CLOSE_FRIEND']) });
export const profileUpdateSchema = z.object({ displayName: z.string().trim().min(1).max(80), bio: z.string().trim().max(160).optional(), avatarMediaId: z.string().uuid().optional(), isPrivate: z.boolean() }).strict();
export const profileParamsSchema = z.object({ userId: z.string().uuid() }).strict();
export const postTaggedUserSchema = z.object({
  username: z.string().trim().min(1).max(30),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
}).strict();
export const postMediaMetaItemSchema = z.object({
  mediaId: z.string().uuid(),
  aspectRatio: z.string().trim().max(16).optional(),
  filterName: z.string().trim().max(32).optional(),
  coverFrameMs: z.number().int().min(0).optional(),
  trimStartMs: z.number().int().min(0).optional(),
  trimEndMs: z.number().int().min(0).optional(),
  taggedUsers: z.array(postTaggedUserSchema).max(20).optional(),
}).strict();
export const createPostSchema = z.object({
  idempotencyKey: z.string().uuid(),
  caption: z.string().trim().max(2_200).optional(),
  mediaIds: z.array(z.string().uuid()).min(1).max(10),
  mediaAltText: z.array(z.object({ mediaId: z.string().uuid(), altText: z.string().trim().min(1).max(1_000) }).strict()).max(10).optional(),
  mediaMeta: z.array(postMediaMetaItemSchema).max(10).optional(),
  tags: z.array(z.string().trim().toLowerCase().regex(/^[a-z0-9_]{1,50}$/)).max(20).optional(),
  location: z.string().trim().max(120).optional(),
  hideLikeCount: z.boolean().optional(),
  commentsDisabled: z.boolean().optional(),
  scheduledAt: z.coerce.date().optional(),
}).strict().superRefine((input, context) => {
  if (new Set(input.mediaIds).size !== input.mediaIds.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Media IDs must be unique', path: ['mediaIds'] });
  const descriptions = input.mediaAltText ?? [];
  if (new Set(descriptions.map((item) => item.mediaId)).size !== descriptions.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Media alt text entries must be unique', path: ['mediaAltText'] });
  if (descriptions.some((item) => !input.mediaIds.includes(item.mediaId))) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Media alt text must refer to an attached asset', path: ['mediaAltText'] });
  const metas = input.mediaMeta ?? [];
  if (new Set(metas.map((item) => item.mediaId)).size !== metas.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Media metadata entries must be unique', path: ['mediaMeta'] });
  if (metas.some((item) => !input.mediaIds.includes(item.mediaId))) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Media metadata must refer to an attached asset', path: ['mediaMeta'] });
  if (new Set(input.tags ?? []).size !== (input.tags ?? []).length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Tags must be unique', path: ['tags'] });
  if (input.scheduledAt && !isWithinFutureWindow(input.scheduledAt, THIRTY_DAYS_MS)) context.addIssue({ code: z.ZodIssueCode.custom, message: 'scheduledAt must be within the next 30 days', path: ['scheduledAt'] });
});
export const updatePostSchema = z.object({
  caption: z.string().trim().max(2_200).nullable().optional(),
  location: z.string().trim().max(120).nullable().optional(),
  hideLikeCount: z.boolean().optional(),
  commentsDisabled: z.boolean().optional(),
}).strict();
export const REEL_MAX_SIZE_BYTES = 100 * 1024 * 1024;
export const REEL_MAX_DURATION_MS = 90_000;

const uploadBaseSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'video/mp4']),
  contentLength: z.number().int().positive().max(500_000_000),
  kind: z.enum(['POST', 'REEL']).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

const refineReelUpload = (
  input: { kind?: 'POST' | 'REEL' | undefined; contentType: string; contentLength: number },
  context: z.RefinementCtx,
) => {
  if (input.kind === 'REEL') {
    if (input.contentType !== 'video/mp4') {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Reels only support MP4 video files', path: ['contentType'] });
    }
    if (input.contentLength > REEL_MAX_SIZE_BYTES) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Reel video must be 100MB or smaller', path: ['contentLength'] });
    }
  }
};

export const createUploadSchema = uploadBaseSchema.superRefine(refineReelUpload);
export const createMultipartUploadSchema = uploadBaseSchema
  .extend({ partSize: z.number().int().min(5_000_000).max(100_000_000).default(10_000_000) })
  .strict()
  .superRefine((input, context) => {
    refineReelUpload(input, context);
    if (Math.ceil(input.contentLength / input.partSize) > 10000) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Upload has too many parts', path: ['partSize'] });
    }
  });
export const completeMultipartUploadSchema = z.object({ mediaId: z.string().uuid(), idempotencyKey: z.string().uuid(), parts: z.array(z.object({ partNumber: z.number().int().min(1).max(10_000), eTag: z.string().trim().min(1).max(512) }).strict()).min(1).max(10_000) }).strict().superRefine((input, context) => { if (new Set(input.parts.map((part) => part.partNumber)).size !== input.parts.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Part numbers must be unique', path: ['parts'] }); });
export const completeUploadSchema = z.object({ mediaId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const contentListQuerySchema = z.object({ cursor: z.string().min(1).max(256).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) }).strict();
export const postActionSchema = z.object({ postId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const postParamsSchema = z.object({ postId: z.string().uuid() }).strict();
export const commentParamsSchema = z.object({ commentId: z.string().uuid() }).strict();
export const idParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const createCommentSchema = z.object({
  postId: z.string().uuid(),
  parentCommentId: z.string().uuid().optional(),
  parentId: z.string().uuid().optional(),
  body: z.string().trim().min(1).max(2_200),
  idempotencyKey: z.string().uuid().optional(),
}).strict();
export const postCreateCommentBodySchema = z.object({
  body: z.string().trim().min(1).max(2_200),
  parentId: z.string().uuid().optional(),
  parentCommentId: z.string().uuid().optional(),
  idempotencyKey: z.string().uuid().optional(),
}).strict();
export const commentListQuerySchema = contentListQuerySchema.extend({
  parentCommentId: z.string().uuid().optional(),
  parentId: z.string().uuid().optional(),
});
export const commentLikeOptionalBodySchema = z.object({ idempotencyKey: z.string().uuid().optional() }).strict();
export const shareRecipientsQuerySchema = z.object({ query: z.string().trim().max(100).default('') }).strict();
export const sharePostBodySchema = z.object({
  recipientIds: z.array(z.string().uuid()).min(1).max(15),
  message: z.string().trim().max(1_000).optional(),
}).strict();
export const feedListQuerySchema = contentListQuerySchema;
export const createStorySchema = z.object({ idempotencyKey: z.string().uuid(), mediaIds: z.array(z.string().uuid()).min(1).max(10), audience: z.enum(['PUBLIC', 'FOLLOWERS', 'CLOSE_FRIENDS', 'CUSTOM']), audienceUserIds: z.array(z.string().uuid()).max(50).optional(), expiresAt: z.coerce.date().optional() }).strict().superRefine((input, context) => {
  if (new Set(input.mediaIds).size !== input.mediaIds.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Media IDs must be unique', path: ['mediaIds'] });
  if (input.audience === 'CUSTOM' && !input.audienceUserIds?.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Custom stories require audience members', path: ['audienceUserIds'] });
  if (input.audience !== 'CUSTOM' && input.audienceUserIds?.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Audience members are only valid for custom stories', path: ['audienceUserIds'] });
  if (input.expiresAt && (input.expiresAt <= new Date() || input.expiresAt.getTime() > Date.now() + 48 * 60 * 60 * 1_000)) context.addIssue({ code: z.ZodIssueCode.custom, message: 'expiresAt must be within the next 48 hours', path: ['expiresAt'] });
});
export const storyParamsSchema = z.object({ storyId: z.string().uuid() }).strict();
export const createConversationSchema = z.object({ memberIds: z.array(z.string().uuid()).min(2).max(50), idempotencyKey: z.string().uuid() }).strict().superRefine((input, context) => { if (new Set(input.memberIds).size !== input.memberIds.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Conversation members must be unique', path: ['memberIds'] }); });
export const createMessageRequestSchema = z.object({ recipientId: z.string().uuid(), body: z.string().trim().min(1).max(4_000), idempotencyKey: z.string().uuid() }).strict();
export const respondMessageRequestSchema = z.object({ requestId: z.string().uuid(), action: z.enum(['ACCEPT', 'DECLINE']), idempotencyKey: z.string().uuid() }).strict();
export const messageRequestListQuerySchema = z.object({ cursor: z.string().min(1).max(256).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) }).strict();
export const sendMessageSchema = z.object({ conversationId: z.string().uuid(), replyToMessageId: z.string().uuid().optional(), body: z.string().trim().min(1).max(4_000).optional(), attachmentMediaId: z.string().uuid().optional(), attachmentType: z.enum(['IMAGE', 'VIDEO', 'AUDIO_VOICE', 'FILE']).optional(), linkPreviewUrl: z.string().trim().url().max(2_048).optional(), vanishAt: z.coerce.date().optional(), idempotencyKey: z.string().uuid() }).strict().superRefine((input, context) => {
  if (!input.body && !input.attachmentMediaId) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Message body is required when no attachment is provided', path: ['body'] });
  if (input.vanishAt && !isWithinFutureWindow(input.vanishAt, THIRTY_DAYS_MS)) context.addIssue({ code: z.ZodIssueCode.custom, message: 'vanishAt must be within the next 30 days', path: ['vanishAt'] });
});
export const messageReceiptSchema = z.object({ messageId: z.string().uuid(), status: z.enum(['DELIVERED', 'READ']), idempotencyKey: z.string().uuid() }).strict();
export const editMessageSchema = z.object({ messageId: z.string().uuid(), body: z.string().trim().min(1).max(4_000), idempotencyKey: z.string().uuid() }).strict();
export const unsendMessageSchema = z.object({ messageId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const messageReactionSchema = z.object({ messageId: z.string().uuid(), emoji: z.string().trim().min(1).max(16), idempotencyKey: z.string().uuid() }).strict();
export const messagePinSchema = z.object({ messageId: z.string().uuid(), pinned: z.boolean(), idempotencyKey: z.string().uuid() }).strict();
export const conversationMuteSchema = z.object({ conversationId: z.string().uuid(), muted: z.boolean(), idempotencyKey: z.string().uuid() }).strict();
export const conversationArchiveSchema = z.object({ conversationId: z.string().uuid(), archived: z.boolean(), idempotencyKey: z.string().uuid() }).strict();
export const messageSearchQuerySchema = z.object({ conversationId: z.string().uuid().optional(), query: z.string().trim().min(1).max(120), cursor: z.string().min(1).max(256).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) }).strict();
export const notificationListQuerySchema = z.object({ cursor: z.string().min(1).max(256).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) }).strict();
export const markNotificationReadSchema = z.object({ notificationId: z.string().uuid() }).strict();
export const authErrorSchema = z.object({ code: z.string(), message: z.string(), requestId: z.string() });
export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type AuthError = z.infer<typeof authErrorSchema>;

// Social Graph Wave 1
export const followRequestRespondSchema = z.object({ requesterId: z.string().uuid(), action: z.enum(['ACCEPT', 'DECLINE']), idempotencyKey: z.string().uuid() }).strict();
export const preferenceListQuerySchema = z.object({ preference: z.enum(['MUTE', 'RESTRICT', 'CLOSE_FRIEND']), ...cursorQueryFields }).strict();
export const presenceVisibilitySchema = z.object({ visibility: z.enum(['EVERYONE', 'FOLLOWERS', 'NOBODY']) }).strict();
export const verificationRequestSchema = z.object({ reason: z.string().trim().min(10).max(500), idempotencyKey: z.string().uuid() }).strict();

// Content Wave 1
export const createCollectionSchema = z.object({ name: z.string().trim().min(1).max(80), isPrivate: z.boolean().default(true), idempotencyKey: z.string().uuid() }).strict();
export const collectionItemActionSchema = z.object({ collectionId: z.string().uuid(), postId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const collectionParamsSchema = z.object({ collectionId: z.string().uuid() }).strict();

// Messaging Wave 1
export const conversationListQuerySchema = z
  .object({
    ...cursorQueryFields,
    includeArchived: queryBoolean.optional(),
    folder: z.enum(['inbox', 'requests', 'archived']).optional(),
  })
  .strict();
export const conversationMessagesQuerySchema = z.object({ ...cursorQueryFields }).strict();
export const conversationParamsSchema = z.object({ conversationId: z.string().uuid() }).strict();
export const forwardMessageSchema = z.object({ messageId: z.string().uuid(), targetConversationId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const messageStarSchema = z.object({ messageId: z.string().uuid(), starred: z.boolean(), idempotencyKey: z.string().uuid() }).strict();
export const linkPreviewRequestSchema = z.object({ url: z.string().trim().url().max(2_048) }).strict();
export const presenceUpdateSchema = z.object({ status: z.enum(['ONLINE', 'AWAY', 'OFFLINE']) }).strict();
export const presenceQuerySchema = z.object({ userIds: z.array(z.string().uuid()).max(50) }).strict();

// Stories Wave 2 prep
export const storyListQuerySchema = z.object({ authorId: z.string().uuid().optional(), ...cursorQueryFields }).strict();
export const storyReactionSchema = z.object({ storyId: z.string().uuid(), emoji: z.string().trim().min(1).max(16), idempotencyKey: z.string().uuid() }).strict();
export const storyReplySchema = z.object({ storyId: z.string().uuid(), body: z.string().trim().min(1).max(1_000), idempotencyKey: z.string().uuid() }).strict();
export const storyPollCreateSchema = z.object({ storyId: z.string().uuid(), question: z.string().trim().min(1).max(140), options: z.array(z.string().trim().min(1).max(100)).min(2).max(4), idempotencyKey: z.string().uuid() }).strict();
export const storyPollVoteSchema = z.object({ pollId: z.string().uuid(), optionIndex: z.number().int().min(0).max(3), idempotencyKey: z.string().uuid() }).strict();
export const createHighlightSchema = z.object({ title: z.string().trim().min(1).max(60), storyIds: z.array(z.string().uuid()).min(1).max(50), coverMediaId: z.string().uuid().optional(), idempotencyKey: z.string().uuid() }).strict();

const hashtagSchema = z.string().trim().toLowerCase().regex(/^[a-z0-9_]{1,50}$/);

// Stories Phase 06
export const storyFeedQuerySchema = z.object({ ...cursorQueryFields }).strict();
export const storyViewActionSchema = z.object({ storyId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const storyQuestionCreateSchema = z.object({ storyId: z.string().uuid(), prompt: z.string().trim().min(1).max(140), idempotencyKey: z.string().uuid() }).strict();
export const storyQuestionAnswerSchema = z.object({ questionId: z.string().uuid(), body: z.string().trim().min(1).max(500), idempotencyKey: z.string().uuid() }).strict();
export const highlightItemActionSchema = z.object({ highlightId: z.string().uuid(), storyId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const highlightListQuerySchema = z.object({ userId: z.string().uuid().optional(), ...cursorQueryFields }).strict();

// Reels, Hashtags & Explore Phase 06
export const createReelSchema = z.object({
  idempotencyKey: z.string().uuid(),
  mediaId: z.string().uuid(),
  caption: z.string().trim().max(2_200).optional(),
  durationMs: z.number().int().positive().max(REEL_MAX_DURATION_MS),
  audioTrack: z.string().trim().max(120).optional(),
  tags: z.array(hashtagSchema).max(20).optional(),
  scheduledAt: z.coerce.date().optional(),
}).strict().superRefine((input, context) => {
  if (input.scheduledAt && !isWithinFutureWindow(input.scheduledAt, THIRTY_DAYS_MS)) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'scheduledAt must be within the next 30 days', path: ['scheduledAt'] });
  }
});
export const reelListQuerySchema = z.object({ ...cursorQueryFields }).strict();
export const reelViewSchema = z.object({ reelId: z.string().uuid(), watchDurationMs: z.number().int().min(0).max(600_000), idempotencyKey: z.string().uuid() }).strict();
export const exploreQuerySchema = z.object({ topic: z.string().trim().max(50).optional(), ...cursorQueryFields }).strict();
export const exploreTrendingTypeSchema = z
  .string()
  .trim()
  .transform((value) => value.toLowerCase())
  .pipe(z.enum(['all', 'photos', 'videos']));
export const exploreTrendingWindowSchema = z
  .string()
  .trim()
  .transform((value) => value.toLowerCase())
  .pipe(z.enum(['day', 'week']));
export const exploreTrendingQuerySchema = z.object({
  type: exploreTrendingTypeSchema.default('all'),
  window: exploreTrendingWindowSchema.default('week'),
  cursor: z.string().min(1).max(256).optional(),
  limit: z.coerce.number().int().min(1).max(30).default(18),
}).strict();
export const exploreNearbyQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(30).default(6),
}).strict();
export const updateLocationSchema = z.object({
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
}).strict();
export const locationVisibilitySchema = z.object({
  showNearby: z.boolean(),
}).strict();
export const hashtagParamsSchema = z.object({ tag: hashtagSchema }).strict();

// Search Phase 06
export const searchTypeSchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(z.enum(['ALL', 'USERS', 'HASHTAGS', 'POSTS']));
export const autocompleteQuerySchema = z.object({
  q: z.string().trim().max(100).default(''),
  type: searchTypeSchema.default('ALL'),
  limit: z.coerce.number().int().min(1).max(20).default(8),
}).strict();
export const searchQuerySchema = z.object({
  q: z.string().trim().max(100).default(''),
  type: searchTypeSchema.default('ALL'),
  ...cursorQueryFields,
}).strict();
export const searchIndexDocumentSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['USER', 'POST', 'REEL', 'HASHTAG']),
  title: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().max(500).optional(),
  tags: z.array(z.string().trim().min(1).max(100)).optional(),
  score: z.number().default(0),
  createdAt: z.coerce.date().optional(),
}).strict();

// Calls, Live & Watch Party Phase 07
export const callParamsSchema = z.object({ callId: z.string().uuid() }).strict();
export const createCallSchema = z.object({
  participantIds: z.array(z.string().uuid()).min(1).max(16),
  mode: z.enum(['AUDIO', 'VIDEO', 'GROUP']),
  conversationId: z.string().uuid().optional(),
  idempotencyKey: z.string().uuid(),
}).strict();
export const respondCallSchema = z.object({
  action: z.enum(['ACCEPT', 'DECLINE', 'END', 'CANCEL']),
  reason: z.enum(['COMPLETED', 'DECLINED', 'MISSED', 'CANCELED', 'BUSY', 'FAILED', 'DISCONNECTED']).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();
export const callSignalSchema = z.object({
  kind: z.enum(['OFFER', 'ANSWER', 'ICE_CANDIDATE', 'SCREEN_SHARE', 'CAMERA_STATE']),
  payload: z.record(z.string(), z.unknown()),
}).strict();
export const callHistoryQuerySchema = z.object({ ...cursorQueryFields }).strict();

export const liveStreamParamsSchema = z.object({ streamId: z.string().uuid() }).strict();
export const createLiveStreamSchema = z.object({
  title: z.string().trim().min(1).max(140),
  idempotencyKey: z.string().uuid(),
}).strict();
export const liveStreamChatSchema = z.object({
  body: z.string().trim().min(1).max(500),
  idempotencyKey: z.string().uuid(),
}).strict();

export const watchPartyParamsSchema = z.object({ partyId: z.string().uuid() }).strict();
export const createWatchPartySchema = z.object({
  title: z.string().trim().min(1).max(140),
  sourceType: z.enum(['YOUTUBE', 'HLS', 'MP4']),
  sourceUrl: z.string().trim().url().max(2_048),
  idempotencyKey: z.string().uuid(),
}).strict();
export const watchPartyPlaybackSchema = z.object({
  status: z.enum(['PLAYING', 'PAUSED']),
  positionMs: z.number().int().min(0).max(86_400_000),
  playbackRate: z.number().min(0.25).max(3).default(1),
  expectedVersion: z.number().int().min(1),
  idempotencyKey: z.string().uuid(),
}).strict();
export const watchPartyChatSchema = z.object({
  body: z.string().trim().min(1).max(500),
  idempotencyKey: z.string().uuid(),
}).strict();

// Play & Games Phase 08
export const gameKindSchema = z.enum([
  'TIC_TAC_TOE',
  'ROCK_PAPER_SCISSORS',
  'GUESS_THE_WORD',
  'CHESS',
  'LUDO',
  'FLAPPY_BIRD',
]);
export const gameMatchParamsSchema = z.object({ matchId: z.string().uuid() }).strict();
export const createGameMatchSchema = z.object({
  kind: gameKindSchema,
  mode: z.enum(['PVP', 'SOLO', 'RANKED']).default('PVP'),
  opponentId: z.string().uuid().optional(),
  idempotencyKey: z.string().uuid(),
}).strict();
export const joinGameMatchSchema = z.object({
  role: z.enum(['PLAYER', 'SPECTATOR']).default('PLAYER'),
  idempotencyKey: z.string().uuid(),
}).strict();
export const gameMoveSchema = z.object({
  action: z.record(z.string(), z.unknown()),
  expectedTurn: z.number().int().min(0).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();
export const rematchGameSchema = z.object({
  idempotencyKey: z.string().uuid(),
}).strict();
export const gameListQuerySchema = z.object({
  kind: gameKindSchema.optional(),
  ...cursorQueryFields,
}).strict();
export const leaderboardQuerySchema = z.object({
  kind: gameKindSchema,
  ...cursorQueryFields,
}).strict();

// Explore Blind-Date Matchmaking Phase 08
export const blindDatePrefsSchema = z.object({
  interests: z.array(z.string().trim().min(1).max(32)).min(1).max(10),
  age: z.number().int().min(18).max(120),
  minAge: z.number().int().min(18).max(120),
  maxAge: z.number().int().min(18).max(120),
  blockedUserIds: z.array(z.string().uuid()).max(200).default([]),
  idempotencyKey: z.string().uuid(),
}).strict().refine((value) => value.minAge <= value.maxAge, {
  message: 'minAge must not exceed maxAge',
});
export const blindDateMatchParamsSchema = z.object({ sessionId: z.string().uuid() }).strict();
export const blindDateChatSchema = z.object({
  body: z.string().trim().min(1).max(500),
  idempotencyKey: z.string().uuid(),
}).strict();
export const blindDateActionSchema = z.object({
  idempotencyKey: z.string().uuid(),
}).strict();

// Communities, Pages, Events & Marketplace-Lite Phase 09
export const communityRoleSchema = z.enum(['OWNER', 'ADMIN', 'MODERATOR', 'MEMBER']);
export const communityParamsSchema = z.object({ communityId: z.string().uuid() }).strict();
export const communityMemberParamsSchema = z.object({ communityId: z.string().uuid(), memberId: z.string().uuid() }).strict();
export const createCommunitySchema = z.object({
  slug: z.string().trim().min(3).max(48).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1_000).default(''),
  topics: z.array(z.string().trim().min(1).max(32)).max(10).default([]),
  rules: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  idempotencyKey: z.string().uuid(),
}).strict();
export const joinCommunitySchema = z.object({ idempotencyKey: z.string().uuid() }).strict();
export const updateMemberRoleSchema = z.object({
  role: communityRoleSchema,
  idempotencyKey: z.string().uuid(),
}).strict();
export const createModerationItemSchema = z.object({
  targetType: z.enum(['POST', 'COMMENT', 'USER']),
  targetId: z.string().uuid(),
  reason: z.string().trim().min(3).max(300),
  idempotencyKey: z.string().uuid(),
}).strict();
export const moderationParamsSchema = z.object({ communityId: z.string().uuid(), itemId: z.string().uuid() }).strict();
export const resolveModerationSchema = z.object({
  decision: z.enum(['APPROVED', 'REMOVED', 'DISMISSED']),
  note: z.string().trim().max(300).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();
export const createCreatorPageSchema = z.object({
  slug: z.string().trim().min(3).max(48).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(48),
  idempotencyKey: z.string().uuid(),
}).strict();
export const pageParamsSchema = z.object({ pageId: z.string().uuid() }).strict();
export const recordPageInsightSchema = z.object({
  metric: z.enum(['VIEW', 'FOLLOW', 'CLICK']),
  count: z.number().int().min(1).max(10_000).default(1),
  idempotencyKey: z.string().uuid(),
}).strict();
export const createEventSchema = z.object({
  communityId: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(140),
  startsAtIso: z.string().datetime({ offset: true }),
  timezone: z.string().trim().min(1).max(64),
  location: z.string().trim().min(1).max(200),
  idempotencyKey: z.string().uuid(),
}).strict();
export const eventParamsSchema = z.object({ eventId: z.string().uuid() }).strict();
export const rsvpEventSchema = z.object({
  status: z.enum(['GOING', 'MAYBE', 'NOT_GOING']),
  idempotencyKey: z.string().uuid(),
}).strict();
export const createListingSchema = z.object({
  title: z.string().trim().min(2).max(140),
  priceCents: z.number().int().min(0).max(100_000_000),
  currency: z.string().trim().length(3).default('USD'),
  location: z.string().trim().min(1).max(120),
  idempotencyKey: z.string().uuid(),
}).strict();
export const communityListQuerySchema = z.object({ ...cursorQueryFields }).strict();

// Creator Tools, Search & Recommendations Phase 10
export const linkInBioItemSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: z.string().trim().url().max(500),
}).strict();
export const upsertBioLinksSchema = z.object({
  headline: z.string().trim().max(160).default(''),
  links: z.array(linkInBioItemSchema).max(12),
  idempotencyKey: z.string().uuid(),
}).strict();
export const creatorHandleParamsSchema = z.object({ userId: z.string().uuid() }).strict();
export const recommendQuerySchema = z.object({
  surface: z.enum(['HOME', 'EXPLORE', 'REELS']).default('EXPLORE'),
  experimentKey: z.string().trim().min(1).max(64).default('feed_rank_v1'),
  ...cursorQueryFields,
}).strict();
export const createSubscriptionSchema = z.object({
  creatorId: z.string().uuid(),
  tier: z.enum(['SUPPORTER', 'PRO']).default('SUPPORTER'),
  testMode: z.literal(true).default(true),
  idempotencyKey: z.string().uuid(),
}).strict();
export const createTipSchema = z.object({
  creatorId: z.string().uuid(),
  amountCents: z.number().int().min(100).max(50_000),
  currency: z.string().trim().length(3).default('USD'),
  note: z.string().trim().max(200).optional(),
  testMode: z.literal(true).default(true),
  idempotencyKey: z.string().uuid(),
}).strict();

// Trust, Safety, Data Rights & Admin Phase 11
export const createSafetyReportSchema = z.object({
  targetType: z.enum(['USER', 'POST', 'COMMENT', 'MESSAGE', 'COMMUNITY']),
  targetId: z.string().uuid(),
  category: z.enum(['HARASSMENT', 'SPAM', 'IMPERSONATION', 'CSAM', 'SELF_HARM', 'OTHER']),
  details: z.string().trim().min(5).max(1_000),
  idempotencyKey: z.string().uuid(),
}).strict();
export const safetyReportParamsSchema = z.object({ reportId: z.string().uuid() }).strict();
export const resolveSafetyReportSchema = z.object({
  decision: z.enum(['ACTION_TAKEN', 'DISMISSED', 'ESCALATED']),
  reason: z.string().trim().min(3).max(500),
  idempotencyKey: z.string().uuid(),
}).strict();
export const createAppealSchema = z.object({
  reportId: z.string().uuid(),
  statement: z.string().trim().min(5).max(1_000),
  idempotencyKey: z.string().uuid(),
}).strict();
export const updatePrivacySettingsSchema = z.object({
  ageYears: z.number().int().min(13).max(120),
  privateAccount: z.boolean().optional(),
  allowStrangerDms: z.boolean().optional(),
  personalizedAds: z.boolean().optional(),
  sensitiveContentFilter: z.enum(['STANDARD', 'STRICT']).optional(),
  watchInvitePolicy: z.enum(['EVERYONE', 'FOLLOWING', 'NOBODY']).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();
export const dataRightRequestSchema = z.object({
  idempotencyKey: z.string().uuid(),
  confirmPhrase: z.string().trim().max(40).optional(),
}).strict();
export const trustListQuerySchema = z.object({ ...cursorQueryFields }).strict();

// Rebuilt Authentication & Anonymous Access Control Schemas
export const isAtLeastAge = (dob: Date, minAge: number, now = new Date()): boolean => {
  if (Number.isNaN(dob.valueOf()) || dob > now) return false;
  let years = now.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < dob.getUTCDate())) years -= 1;
  return years >= minAge;
};

export const accountTypeSchema = z.enum(['ANONYMOUS', 'NORMAL']);
export type AccountType = z.infer<typeof accountTypeSchema>;

export const usernameV2Schema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,20}$/, 'Username must be 3-20 characters using letters, numbers, or underscores');

export const authPasswordSchema = z.string().min(8, 'Password must be at least 8 characters').max(128);
export const adultOrTeenDobSchema = z.coerce
  .date()
  .refine((value) => !Number.isNaN(value.valueOf()) && value <= new Date(), 'Date of birth cannot be in the future')
  .refine((value) => isAtLeastAge(value, 13), 'You must be at least 13 years old');

export const authSignupSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(80),
    username: usernameV2Schema,
    dob: adultOrTeenDobSchema,
    email: emailSchema,
    password: authPasswordSchema,
    confirmPassword: z.string().min(1),
  })
  .strict()
  .superRefine((input, context) => {
    if (input.password !== input.confirmPassword) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Passwords do not match', path: ['confirmPassword'] });
    }
  });

export const authAnonymousSchema = z
  .object({
    username: usernameV2Schema,
  })
  .strict();

export const authLoginV2Schema = z
  .object({
    identifier: z.string().trim().min(1, 'Username or email is required').max(254),
    password: z.string().min(1, 'Password is required').max(128),
    totpCode: totpCodeSchema.optional(),
  })
  .strict();

export const authCompleteAccountSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(80),
    dob: adultOrTeenDobSchema,
    email: emailSchema,
    password: authPasswordSchema,
    confirmPassword: z.string().min(1).optional(),
  })
  .strict()
  .superRefine((input, context) => {
    if (input.confirmPassword !== undefined && input.password !== input.confirmPassword) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Passwords do not match', path: ['confirmPassword'] });
    }
  });

export * from './messaging.js';
export * from './calls.js';
export * from './notifications.js';
export * from './profile.js';
export * from './play-world.js';
export * from './watch-commands.js';
export * from './watch-together.js';
export * from './voice-economy-config.js';
export * from './voice-rooms.js';
