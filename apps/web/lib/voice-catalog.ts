export type VoiceGender = 'MALE' | 'FEMALE' | 'NON_BINARY' | 'PREFER_NOT_TO_SAY';
export type VoiceRoomType = 'OPEN_SEATS' | 'CIRCLE';
export type VoiceRoomPrivacy = 'PUBLIC' | 'PASSCODE';
export type VoiceRoomBackgroundId =
  | 'AETHER_AURORA'
  | 'CELESTIAL_DUSK'
  | 'GOLDEN_PAVILION'
  | 'MIDNIGHT_GARDEN'
  | 'NEBULA_VELVET'
  | 'STARLIGHT_HARBOR';

export const VOICE_MAX_ROOM_USERS = 8;

export const isVoiceRoomsFeatureEnabled = (): boolean =>
  process.env.NEXT_PUBLIC_ENABLE_VOICE_ROOMS !== 'false';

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

export type VoiceGiftTier = 'STARTER' | 'SWEET' | 'LUXURY' | 'MYTHIC';

export type VoiceGiftItem = {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  popularity: number;
  tier: VoiceGiftTier;
  animKind: 'SEAT_FLOAT' | 'SEAT_AURA' | 'ROOM_CANVAS' | 'ROOM_SPECTACLE';
  accent: string;
  bondXpBonus?: number;
  tagline: string;
};

export const VOICE_GIFT_CATALOG: readonly VoiceGiftItem[] = [
  { id: 'spark_rose', name: 'Velvet Rose', emoji: '🌹', cost: 5, popularity: 50, tier: 'STARTER', animKind: 'SEAT_FLOAT', accent: '#fb7185', tagline: 'A warm classic rose' },
  { id: 'glow_coffee', name: 'Midnight Chai', emoji: '☕', cost: 10, popularity: 100, tier: 'STARTER', animKind: 'SEAT_FLOAT', accent: '#f59e0b', tagline: 'Late-night cozy energy' },
  { id: 'star_spark', name: 'Shooting Star', emoji: '🌠', cost: 15, popularity: 150, tier: 'STARTER', animKind: 'SEAT_FLOAT', accent: '#38bdf8', tagline: 'Wish upon a voice' },
  { id: 'heart_lollipop', name: 'Sweet Pulse', emoji: '🍭', cost: 20, popularity: 200, tier: 'STARTER', animKind: 'SEAT_FLOAT', accent: '#f472b6', tagline: 'Bright sweet vibes' },
  { id: 'aurora_butterfly', name: 'Aurora Butterfly', emoji: '🦋', cost: 35, popularity: 350, tier: 'SWEET', animKind: 'SEAT_AURA', accent: '#2dd4bf', tagline: 'Glowing aurora wings' },
  { id: 'velvet_kiss', name: 'Crimson Kiss', emoji: '💋', cost: 50, popularity: 500, tier: 'SWEET', animKind: 'SEAT_AURA', accent: '#ff2e93', tagline: 'Soft sparkling kiss' },
  { id: 'moon_lantern', name: 'Sky Lantern', emoji: '🏮', cost: 65, popularity: 650, tier: 'SWEET', animKind: 'SEAT_AURA', accent: '#fbbf24', tagline: 'Floating golden wish' },
  { id: 'crystal_bouquet', name: 'Prism Bouquet', emoji: '💐', cost: 80, popularity: 800, tier: 'SWEET', animKind: 'SEAT_AURA', accent: '#c084fc', tagline: 'Radiant floral shower' },
  { id: 'golden_mic', name: 'Golden Mic', emoji: '🎙️', cost: 120, popularity: 1_200, tier: 'LUXURY', animKind: 'ROOM_CANVAS', accent: '#fbbf24', tagline: 'Spotlight for the star speaker' },
  { id: 'couple_rings', name: 'Twin Rings', emoji: '💍', cost: 180, popularity: 1_800, tier: 'LUXURY', animKind: 'ROOM_CANVAS', accent: '#f472b6', bondXpBonus: 25, tagline: 'Bond tribute (+25 Bond XP)' },
  { id: 'firework_crown', name: 'Royal Crown', emoji: '👑', cost: 250, popularity: 2_500, tier: 'LUXURY', animKind: 'ROOM_CANVAS', accent: '#facc15', tagline: 'Crowning moment room-wide' },
  { id: 'aurora_coupe', name: 'Starlight Coupe', emoji: '🏎️', cost: 300, popularity: 3_000, tier: 'LUXURY', animKind: 'ROOM_CANVAS', accent: '#38bdf8', tagline: 'Arrives in pure starlight' },
  { id: 'aether_phoenix', name: 'Aether Phoenix', emoji: '🦅', cost: 500, popularity: 5_000, tier: 'MYTHIC', animKind: 'ROOM_SPECTACLE', accent: '#f97316', tagline: 'Wings of golden aurora soar' },
  { id: 'starlight_citadel', name: 'Starlight Citadel', emoji: '🏰', cost: 1_000, popularity: 10_000, tier: 'MYTHIC', animKind: 'ROOM_SPECTACLE', accent: '#a78bfa', tagline: 'Legendary floating palace' },
] as const;

export const VOICE_SEAT_EXPRESSIONS = [
  { id: 'laugh', emoji: '😂', label: 'Laugh' },
  { id: 'blush', emoji: '🥰', label: 'Warm' },
  { id: 'clap', emoji: '👏', label: 'Applause' },
  { id: 'fire', emoji: '🔥', label: 'Fire' },
  { id: 'wow', emoji: '😮', label: 'Shock' },
  { id: 'vibe', emoji: '✨', label: 'Vibe' },
  { id: 'crown', emoji: '👑', label: 'Respect' },
  { id: 'sleep', emoji: '😴', label: 'Sleepy' },
] as const;

export type VoiceExpressionId = (typeof VOICE_SEAT_EXPRESSIONS)[number]['id'];

export const VOICE_ROOM_BACKGROUNDS: readonly {
  id: VoiceRoomBackgroundId;
  name: string;
  accent: string;
  gradient: string;
}[] = [
  {
    id: 'AETHER_AURORA',
    name: 'Aether Aurora',
    accent: '#2dd4bf',
    gradient: 'radial-gradient(circle at 18% 14%, rgba(45,212,191,0.28), transparent 46%), radial-gradient(circle at 82% 20%, rgba(251,191,36,0.18), transparent 44%), linear-gradient(165deg, #07111e 0%, #090d1c 56%, #050711 100%)',
  },
  {
    id: 'CELESTIAL_DUSK',
    name: 'Celestial Dusk',
    accent: '#fbbf24',
    gradient: 'radial-gradient(circle at 50% 10%, rgba(251,191,36,0.28), transparent 48%), radial-gradient(circle at 14% 85%, rgba(244,63,94,0.2), transparent 50%), linear-gradient(165deg, #1b1024 0%, #0e0b1a 60%, #06060f 100%)',
  },
  {
    id: 'GOLDEN_PAVILION',
    name: 'Golden Pavilion',
    accent: '#f59e0b',
    gradient: 'radial-gradient(circle at 75% 18%, rgba(245,158,11,0.3), transparent 48%), radial-gradient(circle at 20% 78%, rgba(168,85,247,0.2), transparent 50%), linear-gradient(165deg, #1a140d 0%, #100d17 58%, #07070e 100%)',
  },
  {
    id: 'MIDNIGHT_GARDEN',
    name: 'Midnight Garden',
    accent: '#34d399',
    gradient: 'radial-gradient(circle at 22% 20%, rgba(16,185,129,0.28), transparent 48%), radial-gradient(circle at 80% 82%, rgba(56,189,248,0.18), transparent 48%), linear-gradient(165deg, #071716 0%, #09111c 58%, #050911 100%)',
  },
  {
    id: 'NEBULA_VELVET',
    name: 'Nebula Velvet',
    accent: '#a78bfa',
    gradient: 'radial-gradient(circle at 30% 12%, rgba(139,92,246,0.32), transparent 46%), radial-gradient(circle at 82% 76%, rgba(236,72,153,0.22), transparent 46%), linear-gradient(165deg, #140d28 0%, #0c0a1d 58%, #060611 100%)',
  },
  {
    id: 'STARLIGHT_HARBOR',
    name: 'Starlight Harbor',
    accent: '#38bdf8',
    gradient: 'radial-gradient(circle at 50% 0%, rgba(56,189,248,0.3), transparent 48%), radial-gradient(circle at 85% 85%, rgba(45,212,191,0.2), transparent 48%), linear-gradient(165deg, #071426 0%, #080f1e 60%, #050812 100%)',
  },
];

export const VOICE_LOBBY_TAGS = ['Chill', 'Late Night', 'Storytime', 'Friends', 'Debate', 'Poetry', 'Music Talk', 'Motivation'] as const;

export const VOICE_COMMUNITY_RULES =
  'GenX Voice Rooms (18+): Be respectful. Strictly no sexual or explicit content, harassment, hate speech, illegal content, scams, or sharing personal phone numbers, handles, or links. Tap any seat or room to Report.';

export function getRoomBackgroundGradient(id: string): string {
  return VOICE_ROOM_BACKGROUNDS.find((b) => b.id === id)?.gradient ?? VOICE_ROOM_BACKGROUNDS[0]!.gradient;
}
