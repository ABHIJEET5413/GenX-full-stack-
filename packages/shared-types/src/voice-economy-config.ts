export type VoiceLevelTier = {
  level: number;
  name: string;
  emoji: string;
  minPopularity: number;
  accent: string;
};

export const VOICE_LEVEL_LADDER: readonly VoiceLevelTier[] = [
  { level: 1, name: 'Spark', emoji: '✨', minPopularity: 0, accent: '#94a3b8' },
  { level: 2, name: 'Bronze', emoji: '🥉', minPopularity: 100, accent: '#cd7f32' },
  { level: 3, name: 'Silver', emoji: '🥈', minPopularity: 350, accent: '#cbd5e1' },
  { level: 4, name: 'Gold', emoji: '🥇', minPopularity: 800, accent: '#fbbf24' },
  { level: 5, name: 'Platinum', emoji: '💠', minPopularity: 1_600, accent: '#38bdf8' },
  { level: 6, name: 'Sapphire', emoji: '🔹', minPopularity: 3_000, accent: '#3b82f6' },
  { level: 7, name: 'Ruby', emoji: '♦️', minPopularity: 5_000, accent: '#f43f5e' },
  { level: 8, name: 'Emerald', emoji: '💚', minPopularity: 8_000, accent: '#10b981' },
  { level: 9, name: 'Diamond I', emoji: '💎', minPopularity: 12_000, accent: '#67e8f9' },
  { level: 10, name: 'Diamond II', emoji: '💎✨', minPopularity: 18_000, accent: '#22d3ee' },
  { level: 11, name: 'Diamond III', emoji: '💎🔥', minPopularity: 26_000, accent: '#06b6d4' },
  { level: 12, name: 'Ace', emoji: '♠️', minPopularity: 38_000, accent: '#c084fc' },
  { level: 13, name: 'Master', emoji: '🏆', minPopularity: 55_000, accent: '#f59e0b' },
  { level: 14, name: 'Crown', emoji: '👑', minPopularity: 80_000, accent: '#facc15' },
  { level: 15, name: 'Celestial', emoji: '🌟', minPopularity: 120_000, accent: '#a78bfa' },
  { level: 16, name: 'Mythic', emoji: '⚜️', minPopularity: 180_000, accent: '#f472b6' },
] as const;

export function computeVoiceLevel(popularity: number): VoiceLevelTier {
  const safe = Math.max(0, Math.floor(popularity));
  let matched = VOICE_LEVEL_LADDER[0]!;
  for (const tier of VOICE_LEVEL_LADDER) {
    if (safe >= tier.minPopularity) matched = tier;
    else break;
  }
  return matched;
}

export function computeVoiceLevelProgress(popularity: number): {
  current: VoiceLevelTier;
  next: VoiceLevelTier | null;
  progressPct: number;
  pointsToNext: number;
} {
  const safe = Math.max(0, Math.floor(popularity));
  const current = computeVoiceLevel(safe);
  const next = VOICE_LEVEL_LADDER.find((t) => t.level === current.level + 1) ?? null;
  if (!next) return { current, next: null, progressPct: 100, pointsToNext: 0 };
  const span = Math.max(1, next.minPopularity - current.minPopularity);
  const gained = Math.max(0, safe - current.minPopularity);
  return {
    current,
    next,
    progressPct: Math.min(100, Math.round((gained / span) * 100)),
    pointsToNext: Math.max(0, next.minPopularity - safe),
  };
}

export type VoiceGiftTier = 'STARTER' | 'SWEET' | 'LUXURY' | 'MYTHIC';
export type VoiceGiftAnimKind = 'SEAT_FLOAT' | 'SEAT_AURA' | 'ROOM_CANVAS' | 'ROOM_SPECTACLE';

export type VoiceGiftSpec = {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  popularity: number;
  tier: VoiceGiftTier;
  animKind: VoiceGiftAnimKind;
  accent: string;
  bondXpBonus?: number;
  tagline: string;
};

export const VOICE_GIFT_CATALOG: readonly VoiceGiftSpec[] = [
  { id: 'spark_rose', name: 'Velvet Rose', emoji: '🌹', cost: 5, popularity: 50, tier: 'STARTER', animKind: 'SEAT_FLOAT', accent: '#fb7185', tagline: 'A warm classic rose' },
  { id: 'glow_coffee', name: 'Midnight Chai', emoji: '☕', cost: 10, popularity: 100, tier: 'STARTER', animKind: 'SEAT_FLOAT', accent: '#f59e0b', tagline: 'Late-night cozy energy' },
  { id: 'star_spark', name: 'Shooting Star', emoji: '🌠', cost: 15, popularity: 150, tier: 'STARTER', animKind: 'SEAT_FLOAT', accent: '#38bdf8', tagline: 'Wish upon a voice' },
  { id: 'heart_lollipop', name: 'Sweet Pulse', emoji: '🍭', cost: 20, popularity: 200, tier: 'STARTER', animKind: 'SEAT_FLOAT', accent: '#f472b6', tagline: 'Bright sweet vibes' },
  { id: 'aurora_butterfly', name: 'Aurora Butterfly', emoji: '🦋', cost: 35, popularity: 350, tier: 'SWEET', animKind: 'SEAT_AURA', accent: '#2dd4bf', tagline: 'Glowing aurora wings' },
  { id: 'velvet_kiss', name: 'Crimson Kiss', emoji: '💋', cost: 50, popularity: 500, tier: 'SWEET', animKind: 'SEAT_AURA', accent: '#ff2e93', tagline: 'Soft sparkling kiss' },
  { id: 'moon_lantern', name: 'Sky Lantern', emoji: '🏮', cost: 65, popularity: 650, tier: 'SWEET', animKind: 'SEAT_AURA', accent: '#fbbf24', tagline: 'Floating golden wish' },
  { id: 'crystal_bouquet', name: 'Prism Bouquet', emoji: '💐', cost: 80, popularity: 800, tier: 'SWEET', animKind: 'SEAT_AURA', accent: '#c084fc', tagline: 'Radiant floral shower' },
  { id: 'golden_mic', name: 'Golden Mic', emoji: '🎙️', cost: 120, popularity: 1_200, tier: 'LUXURY', animKind: 'ROOM_CANVAS', accent: '#fbbf24', tagline: 'Spotlight for the star speaker' },
  { id: 'couple_rings', name: 'Twin Rings', emoji: '💍', cost: 180, popularity: 1_800, tier: 'LUXURY', animKind: 'ROOM_CANVAS', accent: '#f472b6', bondXpBonus: 25, tagline: 'Shimmering bond tribute (+25 Bond XP)' },
  { id: 'firework_crown', name: 'Royal Crown', emoji: '👑', cost: 250, popularity: 2_500, tier: 'LUXURY', animKind: 'ROOM_CANVAS', accent: '#facc15', tagline: 'Crowning moment across the room' },
  { id: 'aurora_coupe', name: 'Starlight Coupe', emoji: '🏎️', cost: 300, popularity: 3_000, tier: 'LUXURY', animKind: 'ROOM_CANVAS', accent: '#38bdf8', tagline: 'Arrives in pure starlight' },
  { id: 'aether_phoenix', name: 'Aether Phoenix', emoji: '🦅', cost: 500, popularity: 5_000, tier: 'MYTHIC', animKind: 'ROOM_SPECTACLE', accent: '#f97316', tagline: 'Wings of golden aurora soar room-wide' },
  { id: 'starlight_citadel', name: 'Starlight Citadel', emoji: '🏰', cost: 1_000, popularity: 10_000, tier: 'MYTHIC', animKind: 'ROOM_SPECTACLE', accent: '#a78bfa', tagline: 'Legendary floating palace celebration' },
] as const;

export const findVoiceGift = (giftId: string): VoiceGiftSpec | undefined =>
  VOICE_GIFT_CATALOG.find((g) => g.id === giftId);

export type VoiceExpressionSpec = { id: string; emoji: string; label: string };
export const VOICE_SEAT_EXPRESSIONS: readonly VoiceExpressionSpec[] = [
  { id: 'laugh', emoji: '😂', label: 'Laugh' },
  { id: 'blush', emoji: '🥰', label: 'Warm' },
  { id: 'clap', emoji: '👏', label: 'Applause' },
  { id: 'fire', emoji: '🔥', label: 'Fire' },
  { id: 'wow', emoji: '😮', label: 'Shock' },
  { id: 'vibe', emoji: '✨', label: 'Vibe' },
  { id: 'crown', emoji: '👑', label: 'Respect' },
  { id: 'sleep', emoji: '😴', label: 'Sleepy' },
] as const;

export const VOICE_ROOM_BACKGROUNDS = [
  { id: 'AETHER_AURORA', name: 'Aether Aurora', accent: '#2dd4bf' },
  { id: 'CELESTIAL_DUSK', name: 'Celestial Dusk', accent: '#fbbf24' },
  { id: 'GOLDEN_PAVILION', name: 'Golden Pavilion', accent: '#f59e0b' },
  { id: 'MIDNIGHT_GARDEN', name: 'Midnight Garden', accent: '#34d399' },
  { id: 'NEBULA_VELVET', name: 'Nebula Velvet', accent: '#a78bfa' },
  { id: 'STARLIGHT_HARBOR', name: 'Starlight Harbor', accent: '#38bdf8' },
] as const;

export type VoiceRoomBackgroundId = (typeof VOICE_ROOM_BACKGROUNDS)[number]['id'];

export const VOICE_BOND_TIERS = [
  { tier: 1, name: 'Spark', minXp: 0, emoji: '✨' },
  { tier: 2, name: 'Harmony', minXp: 50, emoji: '💫' },
  { tier: 3, name: 'Devotion', minXp: 180, emoji: '💞' },
  { tier: 4, name: 'Luminary', minXp: 450, emoji: '🌟' },
  { tier: 5, name: 'Eternal', minXp: 1_000, emoji: '👑' },
] as const;

export function computeBondTier(xp: number) {
  let matched: (typeof VOICE_BOND_TIERS)[number] = VOICE_BOND_TIERS[0];
  for (const t of VOICE_BOND_TIERS) {
    if (xp >= t.minXp) matched = t;
    else break;
  }
  return matched;
}

export type VoiceMissionPeriod = 'DAILY' | 'WEEKLY' | 'ONE_TIME';
export type VoiceMissionMetric =
  | 'ROOM_JOINS'
  | 'SEAT_TAKES'
  | 'CHAT_MESSAGES'
  | 'GIFTS_SENT'
  | 'ACTIVE_MINUTES'
  | 'DISTINCT_ROOMS'
  | 'POPULARITY_EARNED'
  | 'HOSTED_ACTIVE_ROOMS'
  | 'LEVEL_REACHED'
  | 'PARTNER_BONDS';

export type VoiceMissionSpec = {
  id: string;
  period: VoiceMissionPeriod;
  title: string;
  description: string;
  metric: VoiceMissionMetric;
  target: number;
  rewardCoins: number;
  icon: string;
};

export const VOICE_MISSIONS_CATALOG: readonly VoiceMissionSpec[] = [
  { id: 'daily_chat_5', period: 'DAILY', title: 'Say Hello', description: 'Send 5 messages in voice rooms today', metric: 'CHAT_MESSAGES', target: 5, rewardCoins: 10, icon: '💬' },
  { id: 'daily_gift_1', period: 'DAILY', title: 'Share the Spark', description: 'Send 1 gift to someone on a seat today', metric: 'GIFTS_SENT', target: 1, rewardCoins: 15, icon: '🎁' },
  { id: 'daily_time_10', period: 'DAILY', title: 'Hang Out 10m', description: 'Spend 10 active minutes in rooms today', metric: 'ACTIVE_MINUTES', target: 10, rewardCoins: 20, icon: '⏳' },
  { id: 'weekly_rooms_5', period: 'WEEKLY', title: 'Realm Explorer', description: 'Visit 5 different voice rooms this week', metric: 'DISTINCT_ROOMS', target: 5, rewardCoins: 50, icon: '🧭' },
  { id: 'weekly_gifts_5', period: 'WEEKLY', title: 'Generous Aura', description: 'Send 5 gifts this week', metric: 'GIFTS_SENT', target: 5, rewardCoins: 60, icon: '✨' },
  { id: 'weekly_pop_200', period: 'WEEKLY', title: 'Rising Voice', description: 'Earn 200 Popularity points this week', metric: 'POPULARITY_EARNED', target: 200, rewardCoins: 75, icon: '🌟' },
  { id: 'milestone_first_room', period: 'ONE_TIME', title: 'First Steps', description: 'Join your very first Voice Room', metric: 'ROOM_JOINS', target: 1, rewardCoins: 25, icon: '🚪' },
  { id: 'milestone_first_gift', period: 'ONE_TIME', title: 'First Tribute', description: 'Send your first gift in a Voice Room', metric: 'GIFTS_SENT', target: 1, rewardCoins: 25, icon: '🌹' },
  { id: 'milestone_first_host', period: 'ONE_TIME', title: 'Host Debut', description: 'Host a room with 2+ real listeners', metric: 'HOSTED_ACTIVE_ROOMS', target: 1, rewardCoins: 40, icon: '🎙️' },
  { id: 'milestone_first_levelup', period: 'ONE_TIME', title: 'Bronze Ascension', description: 'Reach Popularity Level 2 (Bronze)', metric: 'LEVEL_REACHED', target: 2, rewardCoins: 50, icon: '🥉' },
  { id: 'milestone_first_bond', period: 'ONE_TIME', title: 'Kindred Bond', description: 'Form your first Partner or Bestie bond', metric: 'PARTNER_BONDS', target: 1, rewardCoins: 50, icon: '💞' },
] as const;

export type VoiceEconomyConfig = {
  welcomeGrantCoins: number;
  dailyStreakCoins: readonly [number, number, number, number, number, number, number];
  roomTimeStepSeconds: number;
  roomTimeStepCoins: number;
  roomTimeDailyCapCoins: number;
  joinRoomMinSeconds: number;
  joinRoomDailyCoins: number;
  takeSeatDailyCoins: number;
  chatDailyCoins: number;
  hostActiveRoomMinListeners: number;
  hostActiveRoomMinSeconds: number;
  hostActiveRoomDailyCoins: number;
  handleEditCooldownDays: number;
  seatDisconnectGraceSeconds: number;
  roomIdleCleanupMinutes: number;
  chatRateLimitPerWindow: number;
  chatRateWindowSeconds: number;
  giftRateLimitPerWindow: number;
  giftRateWindowSeconds: number;
  roomCreateLimitPerHour: number;
};

export const DEFAULT_VOICE_ECONOMY_CONFIG: VoiceEconomyConfig = {
  welcomeGrantCoins: 200,
  dailyStreakCoins: [20, 25, 30, 40, 50, 65, 100],
  roomTimeStepSeconds: 300,
  roomTimeStepCoins: 5,
  roomTimeDailyCapCoins: 40,
  joinRoomMinSeconds: 30,
  joinRoomDailyCoins: 10,
  takeSeatDailyCoins: 15,
  chatDailyCoins: 5,
  hostActiveRoomMinListeners: 2,
  hostActiveRoomMinSeconds: 60,
  hostActiveRoomDailyCoins: 30,
  handleEditCooldownDays: 7,
  seatDisconnectGraceSeconds: 25,
  roomIdleCleanupMinutes: 30,
  chatRateLimitPerWindow: 8,
  chatRateWindowSeconds: 10,
  giftRateLimitPerWindow: 12,
  giftRateWindowSeconds: 15,
  roomCreateLimitPerHour: 6,
};

export function parseVoiceEconomyConfig(rawJson?: string): VoiceEconomyConfig {
  if (!rawJson) return DEFAULT_VOICE_ECONOMY_CONFIG;
  try {
    const parsed = JSON.parse(rawJson) as Partial<VoiceEconomyConfig>;
    return {
      ...DEFAULT_VOICE_ECONOMY_CONFIG,
      ...parsed,
      dailyStreakCoins:
        Array.isArray(parsed.dailyStreakCoins) && parsed.dailyStreakCoins.length === 7
          ? (parsed.dailyStreakCoins as VoiceEconomyConfig['dailyStreakCoins'])
          : DEFAULT_VOICE_ECONOMY_CONFIG.dailyStreakCoins,
    };
  } catch {
    return DEFAULT_VOICE_ECONOMY_CONFIG;
  }
}

export const VOICE_COMMUNITY_RULES =
  'Welcome to GenX Voice Rooms (18+): Be respectful. Strictly no sexual or explicit content, harassment, hate speech, illegal content, scams, or sharing personal contact info, phone numbers, handles, or links. Tap any seat or message to Report.';
