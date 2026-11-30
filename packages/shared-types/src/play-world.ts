import { z } from 'zod';

export const playRealmSchema = z.enum(['HUB', 'ONLINE', 'COUPLE_NORMAL', 'COUPLE_NSFW']);
export const onlineGameKeySchema = z.enum([
  'NEON_RAIL_RUSH',
  'APEX_TOWER_3D',
  'VOID_STRIKERS',
  'PRISM_BREAKER',
]);
export const playLeaderboardGameKeySchema = z.enum([
  'OVERALL',
  'NEON_RAIL_RUSH',
  'APEX_TOWER_3D',
  'VOID_STRIKERS',
  'PRISM_BREAKER',
]);
export const playGameKeySchema = z.enum([
  'OVERALL',
  'NEON_RAIL_RUSH',
  'APEX_TOWER_3D',
  'VOID_STRIKERS',
  'PRISM_BREAKER',
  'COUPLE_SPARK',
  'COUPLE_TRUTH_DARE',
  'COUPLE_AFTER_DARK',
  'COUPLE_SPICY_WYR',
]);
export const playTierSchema = z.enum(['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND', 'APEX']);

export const playPresenceHeartbeatSchema = z.object({
  realm: playRealmSchema.default('HUB'),
  gameKey: z.string().trim().min(1).max(32).default('HUB'),
  activity: z.string().trim().min(1).max(64).default('In Play Hub'),
  username: z.string().trim().min(1).max(40).optional(),
  displayName: z.string().trim().min(1).max(80).optional(),
  avatarUrl: z.string().trim().max(512).nullable().optional(),
}).strict();

export const playRunStartSchema = z.object({
  gameKey: onlineGameKeySchema.default('NEON_RAIL_RUSH'),
}).strict();

export const playRunFinishSchema = z.object({
  runId: z.string().uuid(),
  runToken: z.string().min(16).max(512).optional(),
  gameKey: onlineGameKeySchema.default('NEON_RAIL_RUSH'),
  score: z.number().int().min(0).max(5_000_000),
  coins: z.number().int().min(0).max(250_000),
  distance: z.number().int().min(0).max(500_000),
  maxMultiplier: z.number().int().min(1).max(30).default(1),
  durationMs: z.number().int().min(500).max(7_200_000),
  idempotencyKey: z.string().uuid(),
  username: z.string().trim().min(1).max(40).optional(),
  displayName: z.string().trim().min(1).max(80).optional(),
  avatarUrl: z.string().trim().max(512).nullable().optional(),
}).strict();

export const playLeaderboardQuerySchema = z.object({
  gameKey: playLeaderboardGameKeySchema.default('OVERALL'),
  weekKey: z.string().regex(/^\d{4}-W\d{2}$/).optional(),
  cursor: z.string().min(1).max(256).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
}).strict();

export const playRoomCreateSchema = z.object({
  realm: z.enum(['ONLINE', 'COUPLE_NORMAL', 'COUPLE_NSFW']),
  gameKey: playGameKeySchema,
  inviteeUserId: z.string().uuid().optional(),
  fromUsername: z.string().trim().min(1).max(40).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

export const playRoomJoinSchema = z.object({
  code: z.string().trim().min(4).max(12),
  idempotencyKey: z.string().uuid(),
}).strict();

export const playInviteParamsSchema = z.object({
  inviteId: z.string().uuid(),
}).strict();

export const playInviteRespondSchema = z.object({
  action: z.enum(['ACCEPT', 'DECLINE']),
  idempotencyKey: z.string().uuid(),
}).strict();

export const playMatchmakeSchema = z.object({
  realm: z.enum(['ONLINE', 'COUPLE_NORMAL', 'COUPLE_NSFW']),
  gameKey: playGameKeySchema,
  username: z.string().trim().min(1).max(40).optional(),
  idempotencyKey: z.string().uuid(),
}).strict();

export type PlayRealm = z.infer<typeof playRealmSchema>;
export type OnlineGameKey = z.infer<typeof onlineGameKeySchema>;
export type PlayLeaderboardGameKey = z.infer<typeof playLeaderboardGameKeySchema>;
export type PlayGameKey = z.infer<typeof playGameKeySchema>;
export type PlayTier = z.infer<typeof playTierSchema>;
