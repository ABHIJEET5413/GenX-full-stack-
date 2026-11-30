import { z } from 'zod';

export const DM_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;
export const DM_VIDEO_MIME_TYPES = ['video/mp4'] as const;
export const DM_AUDIO_MIME_TYPES = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/wav'] as const;
export const DM_ALL_MIME_TYPES = [
  ...DM_IMAGE_MIME_TYPES,
  ...DM_VIDEO_MIME_TYPES,
  ...DM_AUDIO_MIME_TYPES,
] as const;

export const DM_MAX_IMAGE_BYTES = 25 * 1024 * 1024;
export const DM_MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const DM_MAX_AUDIO_BYTES = 25 * 1024 * 1024;
export const DM_MAX_AUDIO_DURATION_MS = 5 * 60 * 1000;

export const conversationFolderSchema = z.enum(['inbox', 'requests', 'archived']);
export const dmMessageTypeSchema = z.enum(['TEXT', 'IMAGE', 'VIDEO', 'GIF', 'AUDIO', 'POST_SHARE', 'WATCH_INVITE', 'SYSTEM']);
export const dmReportReasonSchema = z.enum(['SPAM', 'FAKE_ACCOUNT', 'HARASSMENT', 'OTHER']);

export const dmMediaAttachmentSchema = z
  .object({
    mediaId: z.string().uuid().optional(),
    objectKey: z.string().trim().min(1).max(512).optional(),
    url: z.string().trim().url().max(2_048).optional(),
    contentType: z.string().trim().min(1).max(120),
    width: z.number().int().positive().max(10_000).optional(),
    height: z.number().int().positive().max(10_000).optional(),
    durationMs: z.number().int().min(0).max(DM_MAX_AUDIO_DURATION_MS).optional(),
    posterUrl: z.string().trim().url().max(2_048).optional(),
  })
  .strict();

export const dmSendMessageBodySchema = z
  .object({
    recipientId: z.string().uuid().optional(),
    type: dmMessageTypeSchema.default('TEXT'),
    text: z.string().trim().min(1).max(4_000).optional(),
    body: z.string().trim().min(1).max(4_000).optional(),
    mediaUrls: z.array(dmMediaAttachmentSchema).max(10).optional(),
    mediaMeta: z.record(z.string(), z.unknown()).optional(),
    sharedPostId: z.string().uuid().optional(),
    replyToMessageId: z.string().uuid().optional(),
    idempotencyKey: z.string().uuid().optional(),
  })
  .strict()
  .superRefine((input, context) => {
    const contentText = input.text ?? input.body;
    const hasMedia = (input.mediaUrls?.length ?? 0) > 0;
    if (!contentText && !hasMedia && !input.sharedPostId) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Message text, media, or shared post is required',
        path: ['text'],
      });
    }
    if (input.type === 'POST_SHARE' && !input.sharedPostId) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'sharedPostId is required for POST_SHARE messages',
        path: ['sharedPostId'],
      });
    }
  });

export const dmDirectSendSchema = z
  .object({
    recipientId: z.string().uuid(),
    type: dmMessageTypeSchema.default('TEXT'),
    text: z.string().trim().min(1).max(4_000).optional(),
    body: z.string().trim().min(1).max(4_000).optional(),
    mediaUrls: z.array(dmMediaAttachmentSchema).max(10).optional(),
    mediaMeta: z.record(z.string(), z.unknown()).optional(),
    sharedPostId: z.string().uuid().optional(),
    replyToMessageId: z.string().uuid().optional(),
    idempotencyKey: z.string().uuid().optional(),
  })
  .strict();

export const dmIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const dmReactBodySchema = z
  .object({
    emoji: z.string().trim().min(1).max(16),
    idempotencyKey: z.string().uuid().optional(),
  })
  .strict();

export const dmUnsendBodySchema = z
  .object({
    idempotencyKey: z.string().uuid().optional(),
  })
  .strict();

export const dmUploadInitSchema = z
  .object({
    filename: z.string().trim().min(1).max(255),
    contentType: z.enum(DM_ALL_MIME_TYPES),
    contentLength: z.number().int().positive().max(DM_MAX_VIDEO_BYTES),
    durationMs: z.number().int().min(0).max(DM_MAX_AUDIO_DURATION_MS).optional(),
    idempotencyKey: z.string().uuid().optional(),
  })
  .strict()
  .superRefine((input, context) => {
    const baseMime = input.contentType.toLowerCase();
    if ((DM_IMAGE_MIME_TYPES as readonly string[]).includes(baseMime) && input.contentLength > DM_MAX_IMAGE_BYTES) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Images and GIFs must be 25MB or smaller',
        path: ['contentLength'],
      });
    }
    if ((DM_AUDIO_MIME_TYPES as readonly string[]).includes(baseMime) && input.contentLength > DM_MAX_AUDIO_BYTES) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Voice notes must be 25MB or smaller',
        path: ['contentLength'],
      });
    }
    if ((DM_VIDEO_MIME_TYPES as readonly string[]).includes(baseMime) && input.contentLength > DM_MAX_VIDEO_BYTES) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Videos must be 100MB or smaller',
        path: ['contentLength'],
      });
    }
  });

export const dmCreateReportSchema = z
  .object({
    targetUserId: z.string().uuid(),
    conversationId: z.string().uuid().optional(),
    reason: dmReportReasonSchema,
    details: z.string().trim().max(1_000).optional(),
    idempotencyKey: z.string().uuid().optional(),
  })
  .strict();

export const activityStatusSchema = z.object({ showActivityStatus: z.boolean() }).strict();

export const gifSearchQuerySchema = z
  .object({
    q: z.string().trim().max(100).default(''),
    limit: z.coerce.number().int().min(1).max(30).default(18),
  })
  .strict();

export const optionalIdempotencyBodySchema = z
  .object({
    idempotencyKey: z.string().uuid().optional(),
  })
  .strict();
