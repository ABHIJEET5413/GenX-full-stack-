import { describe, expect, it } from 'vitest';
import {
  activityStatusSchema,
  conversationListQuerySchema,
  DM_MAX_VIDEO_BYTES,
  dmCreateReportSchema,
  dmSendMessageBodySchema,
  dmUploadInitSchema,
} from './index.js';

describe('DM & messaging shared validation schemas', () => {
  it('validates conversation folders, text/media/post-share payloads, and upload size limits', () => {
    expect(conversationListQuerySchema.parse({ folder: 'requests', limit: '20' }).folder).toBe('requests');
    expect(
      dmSendMessageBodySchema.parse({ type: 'TEXT', text: 'hello' }).text,
    ).toBe('hello');
    expect(() =>
      dmSendMessageBodySchema.parse({ type: 'POST_SHARE', text: 'look' }),
    ).toThrow();
    expect(
      dmUploadInitSchema.parse({
        filename: 'voice.webm',
        contentType: 'audio/webm',
        contentLength: 1024,
        durationMs: 12000,
      }).contentType,
    ).toBe('audio/webm');
    expect(() =>
      dmUploadInitSchema.parse({
        filename: 'too-big.png',
        contentType: 'image/png',
        contentLength: DM_MAX_VIDEO_BYTES,
      }),
    ).toThrow();
    expect(
      dmCreateReportSchema.parse({
        targetUserId: '123e4567-e89b-12d3-a456-426614174000',
        reason: 'SPAM',
      }).reason,
    ).toBe('SPAM');
    expect(activityStatusSchema.parse({ showActivityStatus: false }).showActivityStatus).toBe(false);
  });
});
