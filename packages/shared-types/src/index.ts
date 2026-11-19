import { z } from 'zod';

export const emailSchema = z.string().trim().toLowerCase().email().max(254);
export const passwordSchema = z.string().min(12).max(128);
export const registerRequestSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._]{3,30}$/),
  idempotencyKey: z.string().uuid()
}).strict();
export const loginRequestSchema = z.object({ email: emailSchema, password: passwordSchema }).strict();
export const verifyEmailRequestSchema = z.object({ token: z.string().min(1) }).strict();
export const relationshipActionSchema = z.object({ targetUserId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const blockActionSchema = relationshipActionSchema;
export const relationshipListQuerySchema = z.object({ cursor: z.string().min(1).max(256).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) }).strict();
export const relationshipPreferenceSchema = relationshipActionSchema.extend({ preference: z.enum(['MUTE', 'RESTRICT', 'CLOSE_FRIEND']) });
export const profileUpdateSchema = z.object({ displayName: z.string().trim().min(1).max(80), bio: z.string().trim().max(160).optional(), isPrivate: z.boolean() }).strict();
export const profileParamsSchema = z.object({ userId: z.string().uuid() }).strict();
export const createPostSchema = z.object({ idempotencyKey: z.string().uuid(), caption: z.string().trim().max(2_200).optional(), mediaIds: z.array(z.string().uuid()).min(1).max(10), mediaAltText: z.array(z.object({ mediaId: z.string().uuid(), altText: z.string().trim().min(1).max(1_000) }).strict()).max(10).optional(), tags: z.array(z.string().trim().toLowerCase().regex(/^[a-z0-9_]{1,50}$/)).max(20).optional(), location: z.string().trim().max(120).optional() }).strict().superRefine((input, context) => {
  if (new Set(input.mediaIds).size !== input.mediaIds.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Media IDs must be unique', path: ['mediaIds'] });
  const descriptions = input.mediaAltText ?? [];
  if (new Set(descriptions.map((item) => item.mediaId)).size !== descriptions.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Media alt text entries must be unique', path: ['mediaAltText'] });
  if (descriptions.some((item) => !input.mediaIds.includes(item.mediaId))) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Media alt text must refer to an attached asset', path: ['mediaAltText'] });
  if (new Set(input.tags ?? []).size !== (input.tags ?? []).length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Tags must be unique', path: ['tags'] });
});
export const createUploadSchema = z.object({ filename: z.string().trim().min(1).max(255), contentType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'video/mp4']), contentLength: z.number().int().positive().max(500_000_000), idempotencyKey: z.string().uuid() }).strict();
export const createMultipartUploadSchema = createUploadSchema.extend({ partSize: z.number().int().min(5_000_000).max(100_000_000).default(10_000_000) }).strict().superRefine((input, context) => { if (Math.ceil(input.contentLength / input.partSize) > 10000) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Upload has too many parts', path: ['partSize'] }); });
export const completeMultipartUploadSchema = z.object({ mediaId: z.string().uuid(), idempotencyKey: z.string().uuid(), parts: z.array(z.object({ partNumber: z.number().int().min(1).max(10_000), eTag: z.string().trim().min(1).max(512) }).strict()).min(1).max(10_000) }).strict().superRefine((input, context) => { if (new Set(input.parts.map((part) => part.partNumber)).size !== input.parts.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Part numbers must be unique', path: ['parts'] }); });
export const completeUploadSchema = z.object({ mediaId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const contentListQuerySchema = z.object({ cursor: z.string().min(1).max(256).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) }).strict();
export const postActionSchema = z.object({ postId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const postParamsSchema = z.object({ postId: z.string().uuid() }).strict();
export const createCommentSchema = z.object({ postId: z.string().uuid(), parentCommentId: z.string().uuid().optional(), body: z.string().trim().min(1).max(2_000), idempotencyKey: z.string().uuid() }).strict();
export const commentListQuerySchema = contentListQuerySchema.extend({ parentCommentId: z.string().uuid().optional() });
export const feedListQuerySchema = contentListQuerySchema;
export const createConversationSchema = z.object({ memberIds: z.array(z.string().uuid()).min(2).max(50), idempotencyKey: z.string().uuid() }).strict().superRefine((input, context) => { if (new Set(input.memberIds).size !== input.memberIds.length) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Conversation members must be unique', path: ['memberIds'] }); });
export const sendMessageSchema = z.object({ conversationId: z.string().uuid(), replyToMessageId: z.string().uuid().optional(), body: z.string().trim().min(1).max(4_000), vanishAt: z.coerce.date().optional(), idempotencyKey: z.string().uuid() }).strict().superRefine((input, context) => { if (input.vanishAt && (input.vanishAt <= new Date() || input.vanishAt.getTime() > Date.now() + 30 * 24 * 60 * 60 * 1_000)) context.addIssue({ code: z.ZodIssueCode.custom, message: 'vanishAt must be within the next 30 days', path: ['vanishAt'] }); });
export const messageReceiptSchema = z.object({ messageId: z.string().uuid(), status: z.enum(['DELIVERED', 'READ']), idempotencyKey: z.string().uuid() }).strict();
export const editMessageSchema = z.object({ messageId: z.string().uuid(), body: z.string().trim().min(1).max(4_000), idempotencyKey: z.string().uuid() }).strict();
export const unsendMessageSchema = z.object({ messageId: z.string().uuid(), idempotencyKey: z.string().uuid() }).strict();
export const messageReactionSchema = z.object({ messageId: z.string().uuid(), emoji: z.string().trim().min(1).max(16), idempotencyKey: z.string().uuid() }).strict();
export const conversationMuteSchema = z.object({ conversationId: z.string().uuid(), muted: z.boolean(), idempotencyKey: z.string().uuid() }).strict();
export const conversationArchiveSchema = z.object({ conversationId: z.string().uuid(), archived: z.boolean(), idempotencyKey: z.string().uuid() }).strict();
export const messageSearchQuerySchema = z.object({ conversationId: z.string().uuid().optional(), query: z.string().trim().min(1).max(120), cursor: z.string().min(1).max(256).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) }).strict();
export const notificationListQuerySchema = z.object({ cursor: z.string().min(1).max(256).optional(), limit: z.coerce.number().int().min(1).max(50).default(20) }).strict();
export const markNotificationReadSchema = z.object({ notificationId: z.string().uuid() }).strict();
export const authErrorSchema = z.object({ code: z.string(), message: z.string(), requestId: z.string() });
export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type AuthError = z.infer<typeof authErrorSchema>;
