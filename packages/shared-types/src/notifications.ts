import { z } from 'zod';

export const notificationTypeSchema = z.enum([
  'LIKE_POST',
  'LIKE_REEL',
  'LIKE_COMMENT',
  'COMMENT',
  'REPLY',
  'MENTION',
  'FOLLOW',
  'FOLLOW_REQUEST',
  'FOLLOW_REQUEST_ACCEPTED',
  'MESSAGE',
  'MISSED_CALL',
  'WATCH_INVITE',
  'SYSTEM',
  'MESSAGE_RECEIVED',
  'CALL',
]);
export type NotificationType = z.infer<typeof notificationTypeSchema>;

export const notificationPreferencesSchema = z.object({
  likes: z.boolean(),
  comments: z.boolean(),
  follows: z.boolean(),
  messages: z.boolean(),
}).strict();
export type NotificationPreferences = z.infer<typeof notificationPreferencesSchema>;

export const notificationIdParamsSchema = z.object({
  id: z.string().uuid(),
}).strict();

export const followRequestIdParamsSchema = z.object({
  id: z.string().uuid(),
}).strict();

export const commentLikeSchema = z.object({
  commentId: z.string().uuid(),
  idempotencyKey: z.string().uuid(),
}).strict();

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8).max(200),
}).strict();

export const sessionRevokeAllResultSchema = z.object({
  revokedCount: z.number().int().min(0),
});

export const internalNotificationEventSchema = z.object({
  kind: z.enum([
    'LIKE_POST',
    'UNLIKE_POST',
    'LIKE_REEL',
    'LIKE_COMMENT',
    'UNLIKE_COMMENT',
    'COMMENT',
    'COMMENT_DELETED',
    'REPLY',
    'MENTION',
    'FOLLOW',
    'UNFOLLOW',
    'FOLLOW_REQUEST',
    'FOLLOW_REQUEST_CANCEL',
    'FOLLOW_REQUEST_ACCEPTED',
    'FOLLOW_REQUEST_DECLINED',
    'AUTO_ACCEPT_FOLLOW_REQUESTS',
    'BLOCK_CLEANUP',
    'WATCH_INVITE',
    'SYSTEM',
  ]),
  recipientId: z.string().uuid(),
  actorId: z.string().uuid().optional(),
  postId: z.string().uuid().optional(),
  commentId: z.string().uuid().optional(),
  followRequestId: z.string().uuid().optional(),
  previewText: z.string().max(500).optional(),
  systemTitle: z.string().max(140).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
}).strict();
export type InternalNotificationEvent = z.infer<typeof internalNotificationEventSchema>;

export type NotificationActorDto = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
};

export type NotificationTargetDto = {
  kind: 'POST' | 'REEL' | 'COMMENT' | 'USER' | 'CONVERSATION' | 'CALL' | 'WATCH_PARTY' | 'SYSTEM';
  id: string;
  thumbnailUrl?: string | null;
  commentId?: string | null;
  conversationId?: string | null;
  mode?: 'AUDIO' | 'VIDEO' | null;
  inviteId?: string | null;
};

export type NotificationViewDto = {
  id: string;
  type: NotificationType;
  createdAt: string;
  readAt: string | null;
  isRead: boolean;
  count: number;
  otherActorsCount: number;
  previewText: string | null;
  actor: NotificationActorDto;
  target: NotificationTargetDto | null;
  followState: 'NONE' | 'PENDING' | 'FOLLOWING' | null;
  followsMe?: boolean;
  targetIsPrivate?: boolean;
  followRequestId: string | null;
  metadata?: Record<string, unknown> | null;
};

export type NotificationRealtimeNewPayload = {
  notification: NotificationViewDto;
  unreadCount: number;
  pendingFollowRequestsCount?: number;
};

export type NotificationRealtimeUpdatedPayload = {
  notification?: NotificationViewDto;
  deletedId?: string;
  readIds?: string[];
  readAll?: boolean;
  unreadCount: number;
  pendingFollowRequestsCount?: number;
};

export type FollowRequestItemDto = {
  id: string;
  requesterId: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  mutualFollowersCount: number;
  createdAt: string;
};
