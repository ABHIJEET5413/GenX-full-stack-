import { z } from 'zod';

export const WATCH_MAX_PARTICIPANTS = 12;
export const WATCH_MAX_ACTIVE_CAMERAS = 6;
export const WATCH_MAX_ACTIVE_MICS = 8;
export const WATCH_MAX_QUEUE_ITEMS = 25;
export const WATCH_INVITE_TTL_MS = 2 * 60 * 60 * 1000;
export const WATCH_INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000;

export const watchControlPolicySchema = z.enum(['HOST_ONLY', 'EVERYONE']);
export type WatchControlPolicy = z.infer<typeof watchControlPolicySchema>;

export const watchRoomThemeSchema = z.enum(['MIDNIGHT', 'CINEMA', 'SUNSET', 'LOFI']);
export type WatchRoomTheme = z.infer<typeof watchRoomThemeSchema>;

export const watchInvitePolicySchema = z.enum(['EVERYONE', 'FOLLOWING', 'NOBODY']);
export type WatchInvitePolicy = z.infer<typeof watchInvitePolicySchema>;

export const watchInviteStatusSchema = z.enum(['PENDING', 'ACCEPTED', 'IGNORED', 'EXPIRED', 'ROOM_ENDED']);
export type WatchInviteStatus = z.infer<typeof watchInviteStatusSchema>;

export const watchRoomStateSchema = z.enum(['ACTIVE', 'ENDED']);
export type WatchRoomState = z.infer<typeof watchRoomStateSchema>;

export const watchPlaybackStatusSchema = z.enum(['PLAYING', 'PAUSED', 'BUFFERING']);
export type WatchPlaybackStatus = z.infer<typeof watchPlaybackStatusSchema>;

export const watchReactionEmojiSchema = z.enum(['🔥', '😂', '❤️', '😮', '👏', '😭']);
export type WatchReactionEmoji = z.infer<typeof watchReactionEmojiSchema>;

export const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/** Extracts a valid 11-char YouTube video ID from standard watch, short, embed, live, or shorts URLs (or bare ID). */
export function extractYouTubeVideoId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_REGEX.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID_REGEX.test(seg) ? seg : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
      const v = parsed.searchParams.get('v');
      if (v && YOUTUBE_ID_REGEX.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live')) {
        return YOUTUBE_ID_REGEX.test(parts[1] ?? '') ? (parts[1] ?? null) : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function canonicalYouTubeUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export const watchQueueItemSchema = z.object({
  id: z.string().min(1).max(64),
  videoId: z.string().regex(YOUTUBE_ID_REGEX),
  url: z.string().url().max(512),
  title: z.string().trim().min(1).max(160),
  addedBy: z.string().uuid(),
  addedByName: z.string().trim().min(1).max(80),
}).strict();
export type WatchQueueItem = z.infer<typeof watchQueueItemSchema>;

export const watchCreateRoomSchema = z.object({
  title: z.string().trim().min(1).max(140),
  sourceType: z.enum(['YOUTUBE', 'HLS', 'MP4']).default('YOUTUBE'),
  sourceUrl: z.string().trim().min(1).max(2_048),
  videoTitle: z.string().trim().min(1).max(160).optional(),
  controlPolicy: watchControlPolicySchema.default('HOST_ONLY'),
  theme: watchRoomThemeSchema.default('MIDNIGHT'),
  hostUsername: z.string().trim().min(1).max(40).optional(),
  hostDisplayName: z.string().trim().min(1).max(80).optional(),
  hostAvatarUrl: z.string().trim().max(512).nullable().optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

export const watchJoinRoomSchema = z.object({
  inviteId: z.string().uuid().optional(),
  username: z.string().trim().min(1).max(40).optional(),
  displayName: z.string().trim().min(1).max(80).optional(),
  avatarUrl: z.string().trim().max(512).nullable().optional(),
}).strict();

export const watchLeaveRoomSchema = z.object({
  endRoomForAll: z.boolean().optional(),
}).strict();

export const watchSendInvitesSchema = z.object({
  recipientIds: z.array(z.string().uuid()).min(1).max(11),
  hostUsername: z.string().trim().min(1).max(40).optional(),
  hostDisplayName: z.string().trim().min(1).max(80).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

export const watchInviteParamsSchema = z.object({
  inviteId: z.string().uuid(),
}).strict();

export const watchRespondInviteSchema = z.object({
  action: z.enum(['ACCEPT', 'IGNORE']),
  username: z.string().trim().min(1).max(40).optional(),
  displayName: z.string().trim().min(1).max(80).optional(),
  avatarUrl: z.string().trim().max(512).nullable().optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

export const watchSyncPlaybackSchema = z.object({
  status: watchPlaybackStatusSchema,
  positionMs: z.number().int().min(0).max(86_400_000),
  playbackRate: z.number().min(0.25).max(2).default(1),
  expectedVersion: z.number().int().min(1),
  sourceUrl: z.string().trim().min(1).max(2_048).optional(),
  videoTitle: z.string().trim().min(1).max(160).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

export const watchUpdateSettingsSchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  controlPolicy: watchControlPolicySchema.optional(),
  locked: z.boolean().optional(),
  theme: watchRoomThemeSchema.optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

export const watchQueueMutationSchema = z.object({
  action: z.enum(['ADD', 'REMOVE', 'PLAY_NEXT', 'PLAY_ITEM']),
  url: z.string().trim().min(1).max(2_048).optional(),
  title: z.string().trim().min(1).max(160).optional(),
  itemId: z.string().min(1).max(64).optional(),
  addedByName: z.string().trim().min(1).max(80).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

export const watchModerationSchema = z.object({
  targetUserId: z.string().uuid(),
  action: z.enum(['KICK', 'BAN', 'TRANSFER_HOST', 'MUTE_VOICE']),
  reason: z.string().trim().max(240).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

export const watchMediaStateSchema = z.object({
  micEnabled: z.boolean(),
  camEnabled: z.boolean(),
}).strict();

export const watchReactionSchema = z.object({
  emoji: watchReactionEmojiSchema,
}).strict();

export const watchPostChatSchema = z.object({
  body: z.string().trim().min(1).max(500),
  senderUsername: z.string().trim().min(1).max(40).optional(),
  senderDisplayName: z.string().trim().min(1).max(80).optional(),
  senderAvatarUrl: z.string().trim().max(512).nullable().optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

export type WatchInviteDmMeta = {
  inviteId: string;
  partyId: string;
  roomTitle: string;
  videoTitle: string;
  videoId: string | null;
  hostId: string;
  hostUsername: string;
  hostName: string;
  status: WatchInviteStatus;
  expiresAt: string;
};
