import { z } from 'zod';

export const voiceGenderSchema = z.enum(['MALE', 'FEMALE', 'NON_BINARY', 'PREFER_NOT_TO_SAY']);
export type VoiceGender = z.infer<typeof voiceGenderSchema>;

export const VOICE_MAX_ROOM_USERS = 8;

export const voiceAvatarConfigSchema = z
  .object({
    base: z.enum(['MALE', 'FEMALE']),
    skinTone: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#d9a886'),
    hair: z.coerce.number().int().min(0).max(4).default(0),
    outfit: z.coerce.number().int().min(0).max(4).default(0),
    shoes: z.coerce.number().int().min(0).max(4).default(0),
    glasses: z.coerce.number().int().min(0).max(4).default(0),
  })
  .strict();

export type VoiceAvatarConfig = z.infer<typeof voiceAvatarConfigSchema>;

export function defaultAvatarConfigForGender(gender: VoiceGender): VoiceAvatarConfig {
  return {
    base: gender === 'MALE' ? 'MALE' : 'FEMALE',
    skinTone: '#d9a886',
    hair: 0,
    outfit: 0,
    shoes: 0,
    glasses: 0,
  };
}

export function normalizeAvatarConfig(raw: unknown, gender: VoiceGender): VoiceAvatarConfig {
  const fallback = defaultAvatarConfigForGender(gender);
  const parsed = voiceAvatarConfigSchema.safeParse(raw);
  if (!parsed.success) return fallback;
  const lockedBase: 'MALE' | 'FEMALE' =
    gender === 'MALE' ? 'MALE' : gender === 'FEMALE' ? 'FEMALE' : parsed.data.base;
  return { ...parsed.data, base: lockedBase };
}

export const voiceAvatarMoveSchema = z
  .object({
    roomId: z.string().uuid(),
    x: z.number().min(-18).max(18),
    y: z.number().min(-2).max(4),
    z: z.number().min(-18).max(18),
    rotY: z.number().min(-Math.PI * 4).max(Math.PI * 4),
    speed: z.number().min(0).max(10),
    animState: z.enum(['IDLE', 'WALK', 'TURN', 'SIT', 'STAND', 'REACT']),
    seatIndex: z.number().int().nullable(),
    micOn: z.boolean(),
    speaking: z.boolean(),
  })
  .strict();

export type VoiceAvatarMovePayload = z.infer<typeof voiceAvatarMoveSchema>;

export const voiceRoomTypeSchema = z.enum(['OPEN_SEATS', 'CIRCLE']);
export type VoiceRoomType = z.infer<typeof voiceRoomTypeSchema>;

export const voiceRoomPrivacySchema = z.enum(['PUBLIC', 'PASSCODE']);
export type VoiceRoomPrivacy = z.infer<typeof voiceRoomPrivacySchema>;

export const voiceRoomBackgroundSchema = z.enum([
  'AETHER_AURORA',
  'CELESTIAL_DUSK',
  'GOLDEN_PAVILION',
  'MIDNIGHT_GARDEN',
  'NEBULA_VELVET',
  'STARLIGHT_HARBOR',
]);

export const voiceRoomTagsSchema = z
  .array(z.string().trim().min(1).max(24))
  .max(4)
  .default([]);

export const voiceHandleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,20}$/, 'Voice username must be 3–20 lowercase letters, numbers, or underscores.');

export const voiceProfileCreateSchema = z
  .object({
    voiceHandle: voiceHandleSchema,
    displayName: z.string().trim().min(2).max(30),
    ageYears: z.coerce.number().int().min(1).max(120),
    gender: voiceGenderSchema,
    avatarUrl: z.string().trim().max(400_000).optional(),
    avatarConfig: voiceAvatarConfigSchema.optional(),
    bio: z.string().trim().max(120).optional(),
    acceptedRules: z.literal(true),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voiceProfileUpdateSchema = z
  .object({
    voiceHandle: voiceHandleSchema.optional(),
    displayName: z.string().trim().min(2).max(30).optional(),
    avatarUrl: z.string().trim().max(400_000).nullable().optional(),
    avatarConfig: voiceAvatarConfigSchema.optional(),
    bio: z.string().trim().max(120).optional(),
  })
  .strict();

export const voiceCorrectionRequestSchema = z
  .object({
    field: z.enum(['AGE', 'GENDER']),
    requestedValue: z.string().trim().min(1).max(32),
    reason: z.string().trim().min(8).max(400),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voiceRoomParamsSchema = z.object({ roomId: z.string().uuid() }).strict();
export const voiceProfileParamsSchema = z.object({ profileId: z.string().uuid() }).strict();
export const voiceBondParamsSchema = z.object({ bondId: z.string().uuid() }).strict();

export const voiceRoomCreateSchema = z
  .object({
    title: z.string().trim().min(2).max(60),
    topic: z.string().trim().max(120).optional(),
    roomType: voiceRoomTypeSchema.default('OPEN_SEATS'),
    seatCount: z.coerce.number().int().refine((v) => v === 6 || v === 8 || v === 10, {
      message: 'Seat count must be 6, 8, or 10',
    }).default(6),
    partnerSeatEnabled: z.boolean().default(false),
    seatApprovalRequired: z.boolean().default(false),
    background: voiceRoomBackgroundSchema.default('GOLDEN_PAVILION'),
    privacy: voiceRoomPrivacySchema.default('PUBLIC'),
    passcode: z.string().trim().regex(/^\d{4}$/).optional(),
    language: z.string().trim().toLowerCase().min(2).max(12).default('en'),
    tags: voiceRoomTagsSchema,
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voiceRoomUpdateSchema = z
  .object({
    title: z.string().trim().min(2).max(60).optional(),
    topic: z.string().trim().max(120).optional(),
    background: voiceRoomBackgroundSchema.optional(),
    privacy: voiceRoomPrivacySchema.optional(),
    passcode: z.string().trim().regex(/^\d{4}$/).nullable().optional(),
    seatCount: z.coerce.number().int().refine((v) => v === 6 || v === 8 || v === 10).optional(),
    partnerSeatEnabled: z.boolean().optional(),
    seatApprovalRequired: z.boolean().optional(),
    slowModeSec: z.coerce.number().int().refine((v) => v === 0 || v === 5 || v === 15 || v === 30).optional(),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voiceRoomJoinSchema = z
  .object({
    passcode: z.string().trim().max(12).optional(),
  })
  .strict();

export const voiceLobbyQuerySchema = z
  .object({
    tab: z.enum(['POPULAR', 'NEW', 'CIRCLE', 'FOLLOWING', 'RECENT']).default('POPULAR'),
    q: z.string().trim().max(64).optional(),
    language: z.string().trim().max(16).optional(),
    tag: z.string().trim().max(24).optional(),
    cursor: z.string().min(1).max(256).optional(),
    limit: z.coerce.number().int().min(1).max(40).default(18),
  })
  .strict();

export const voiceRankingQuerySchema = z
  .object({
    window: z.enum(['HOUR', 'DAY', 'WEEK']).default('DAY'),
    kind: z.enum(['PEOPLE', 'ROOMS', 'BONDS']).default('PEOPLE'),
    limit: z.coerce.number().int().min(1).max(30).default(15),
  })
  .strict();

export const voiceSeatIndexSchema = z.coerce.number().int().refine(
  (n) => (n >= 0 && n <= 10) || n === 100,
  { message: 'Invalid seat index' },
);

export const voiceSeatActionSchema = z
  .object({
    action: z.enum([
      'TAKE',
      'LEAVE',
      'SHIFT',
      'REQUEST',
      'CANCEL_REQUEST',
      'APPROVE_REQUEST',
      'DECLINE_REQUEST',
      'INVITE',
      'ACCEPT_INVITE',
      'DECLINE_INVITE',
      'LOCK',
      'UNLOCK',
      'MUTE_SEAT',
      'UNMUTE_SEAT',
      'REMOVE_FROM_SEAT',
      'SET_MIC',
    ]),
    seatIndex: voiceSeatIndexSchema.optional(),
    targetProfileId: z.string().uuid().optional(),
    micOn: z.boolean().optional(),
    idempotencyKey: z.string().uuid().optional(),
  })
  .strict();

export const voiceSeatExpressionSchema = z
  .object({
    expressionId: z.enum(['laugh', 'blush', 'clap', 'fire', 'wow', 'vibe', 'crown', 'sleep']),
  })
  .strict();

export const voiceChatCreateSchema = z
  .object({
    body: z.string().trim().min(1).max(320),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voiceGiftSendSchema = z
  .object({
    giftId: z.string().trim().min(1).max(40),
    quantity: z.coerce.number().int().min(1).max(99).default(1),
    targetMode: z.enum(['SINGLE', 'ALL_SEATED']).default('SINGLE'),
    recipientProfileId: z.string().uuid().optional(),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voicePresenceHeartbeatSchema = z
  .object({
    roomId: z.string().uuid().optional(),
    tabVisible: z.boolean(),
    activeInteraction: z.boolean().default(true),
    micSpeaking: z.boolean().default(false),
  })
  .strict();

export const voiceRewardClaimSchema = z
  .object({
    kind: z.enum(['DAILY_CHECKIN', 'MISSION', 'PARTICIPATION']),
    missionId: z.string().trim().max(64).optional(),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voiceModerationSchema = z
  .object({
    action: z.enum(['PROMOTE_MOD', 'DEMOTE_MOD', 'KICK', 'BAN', 'CLEAR_CHAT', 'SLOW_MODE']),
    targetProfileId: z.string().uuid().optional(),
    slowModeSec: z.coerce.number().int().refine((v) => v === 0 || v === 5 || v === 15 || v === 30).optional(),
    reason: z.string().trim().max(240).optional(),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voiceBondProposeSchema = z
  .object({
    targetProfileId: z.string().uuid(),
    bondType: z.enum(['PARTNER', 'BESTIE']).default('PARTNER'),
    roomId: z.string().uuid().optional(),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voiceBondRespondSchema = z
  .object({
    action: z.enum(['ACCEPT', 'DECLINE', 'UNBIND']),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voiceReportSchema = z
  .object({
    targetType: z.enum(['VOICE_PROFILE', 'VOICE_ROOM']),
    targetId: z.string().uuid(),
    roomId: z.string().uuid().optional(),
    category: z.enum(['SEXUAL_CONTENT', 'HARASSMENT', 'HATE_SPEECH', 'UNDERAGE', 'PERSONAL_INFO', 'SCAM', 'OTHER']),
    details: z.string().trim().min(4).max(500),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export const voiceBlockSchema = z
  .object({
    targetProfileId: z.string().uuid(),
    blocked: z.boolean(),
  })
  .strict();

export const voiceFollowHostSchema = z
  .object({
    targetProfileId: z.string().uuid(),
    following: z.boolean(),
  })
  .strict();

export const voiceAdminSuspendSchema = z
  .object({
    suspended: z.boolean(),
    reason: z.string().trim().min(4).max(300),
  })
  .strict();

export const voiceHistoryQuerySchema = z
  .object({
    cursor: z.string().min(1).max(256).optional(),
    limit: z.coerce.number().int().min(1).max(50).default(25),
    direction: z.enum(['ALL', 'SENT', 'RECEIVED']).default('ALL'),
  })
  .strict();

export const voiceGameKindSchema = z.enum(['TRUTH_OR_DARE']);
export type VoiceGameKind = z.infer<typeof voiceGameKindSchema>;

export const voiceGameSpinModeSchema = z.enum(['TURN_BY_TURN', 'LEADER_ONLY']);
export type VoiceGameSpinMode = z.infer<typeof voiceGameSpinModeSchema>;

export const voiceGamePhaseSchema = z.enum([
  'WAITING_PLAYERS',
  'READY_TO_SPIN',
  'CHOOSING',
  'PERFORMING',
]);
export type VoiceGamePhase = z.infer<typeof voiceGamePhaseSchema>;

export const voiceGameChoiceSchema = z.enum(['TRUTH', 'DARE']);
export type VoiceGameChoice = z.infer<typeof voiceGameChoiceSchema>;

export type VoiceGamePlayerDto = {
  profileId: string;
  displayName: string;
  voiceHandle: string;
  level: number;
  seatSlot: number;
  joinedAtMs: number;
};

export type VoiceGamePromptEntryDto = {
  id: string;
  authorProfileId: string;
  authorName: string;
  choice: VoiceGameChoice;
  text: string;
  createdAtMs: number;
};

export type VoiceRoomGameStateDto = {
  kind: VoiceGameKind;
  active: boolean;
  spinMode: VoiceGameSpinMode;
  phase: VoiceGamePhase;
  roundNumber: number;
  inviteWave: number;
  invitedProfileIds: string[];
  declinedProfileIds: string[];
  players: VoiceGamePlayerDto[];
  turnIndex: number;
  currentSpinnerProfileId: string | null;
  bottleAngle: number;
  spinStartAngle: number;
  spinStartedAtMs: number | null;
  spinDurationMs: number;
  selectedProfileId: string | null;
  lastSelectedProfileId: string | null;
  selectedChoice: VoiceGameChoice | null;
  prompts: VoiceGamePromptEntryDto[];
  activePromptId: string | null;
  canReinvite: boolean;
  updatedAtMs: number;
};

export const voiceGameActionSchema = z
  .object({
    action: z.enum([
      'START',
      'UPDATE_SETTINGS',
      'RESPOND_INVITE',
      'SEND_INVITE',
      'LEAVE_GAME',
      'SPIN',
      'CHOOSE',
      'SUBMIT_PROMPT',
      'SELECT_PROMPT',
      'COMPLETE_ROUND',
      'END',
    ]),
    kind: voiceGameKindSchema.optional(),
    spinMode: voiceGameSpinModeSchema.optional(),
    accept: z.boolean().optional(),
    choice: voiceGameChoiceSchema.optional(),
    text: z.string().trim().min(2).max(220).optional(),
    promptId: z.string().uuid().optional(),
    idempotencyKey: z.string().uuid().optional(),
  })
  .strict();

export type VoiceGameActionInput = z.infer<typeof voiceGameActionSchema>;
