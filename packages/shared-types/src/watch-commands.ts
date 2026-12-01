import { z } from 'zod';

export type WatchEffectKind =
  | 'kiss'
  | 'hug'
  | 'hearts'
  | 'petals'
  | 'confetti'
  | 'note'
  | 'stars'
  | 'popcorn'
  | 'moonlight'
  | 'butterfly'
  | 'heartbeat'
  | 'fireworks';

export type WatchSlashCommandSpec = {
  command: WatchEffectKind;
  aliases?: readonly string[];
  label: string;
  description: string;
  icon: string;
  accent: string;
  category: 'romantic' | 'playful' | 'secret';
  secret: boolean;
  acceptsText?: boolean;
  acceptsTarget?: boolean;
  placeholder?: string;
  durationMs: number;
  soundPreset: 'chime' | 'warm' | 'sparkle' | 'pop' | 'pulse';
};

/**
 * Extensible registry of Watch Together slash-command effects.
 * Adding a new trick only requires appending an entry here and its canvas recipe.
 */
export const WATCH_SLASH_COMMANDS: readonly WatchSlashCommandSpec[] = [
  {
    command: 'kiss',
    aliases: ['kisses'],
    label: 'Floating Kisses',
    description: 'Drifting soft kisses with rose sparkles across the screen',
    icon: '💋',
    accent: '#ff4d94',
    category: 'romantic',
    secret: false,
    acceptsTarget: true,
    durationMs: 2_800,
    soundPreset: 'chime',
  },
  {
    command: 'hug',
    aliases: ['cuddle'],
    label: 'Warm Hug',
    description: 'Send a glowing warm peach-gold embrace to the room',
    icon: '🫂',
    accent: '#f59e0b',
    category: 'romantic',
    secret: false,
    acceptsTarget: true,
    durationMs: 2_600,
    soundPreset: 'warm',
  },
  {
    command: 'hearts',
    aliases: ['love'],
    label: 'Heart Shower',
    description: 'Layered translucent hearts floating upward in sync',
    icon: '💖',
    accent: '#ec4899',
    category: 'romantic',
    secret: false,
    acceptsTarget: true,
    durationMs: 2_900,
    soundPreset: 'chime',
  },
  {
    command: 'petals',
    aliases: ['flowers', 'rose'],
    label: 'Flower Rain',
    description: 'Cherry blossoms and rose petals gently fluttering past',
    icon: '🌸',
    accent: '#fb7185',
    category: 'romantic',
    secret: false,
    durationMs: 3_000,
    soundPreset: 'sparkle',
  },
  {
    command: 'note',
    aliases: ['lovenote'],
    label: 'Love Note',
    description: 'Float a sweet short ribbon note over the screen',
    icon: '💌',
    accent: '#f43f5e',
    category: 'romantic',
    secret: false,
    acceptsText: true,
    placeholder: '/note Miss you already!',
    durationMs: 3_200,
    soundPreset: 'warm',
  },
  {
    command: 'confetti',
    aliases: ['party'],
    label: 'Confetti Burst',
    description: 'Celebratory ribbons popping cleanly from the corners',
    icon: '🎉',
    accent: '#a855f7',
    category: 'playful',
    secret: false,
    durationMs: 2_700,
    soundPreset: 'pop',
  },
  {
    command: 'stars',
    aliases: ['wish'],
    label: 'Starry Wishes',
    description: 'Gliding shooting stars across the cinema sky',
    icon: '✨',
    accent: '#38bdf8',
    category: 'playful',
    secret: false,
    durationMs: 2_600,
    soundPreset: 'sparkle',
  },
  {
    command: 'popcorn',
    aliases: ['snack'],
    label: 'Movie Popcorn',
    description: 'Playful popping popcorn along the bottom edge',
    icon: '🍿',
    accent: '#facc15',
    category: 'playful',
    secret: false,
    durationMs: 2_500,
    soundPreset: 'pop',
  },
  // Hidden / unlockable easter-egg commands
  {
    command: 'moonlight',
    aliases: ['moon'],
    label: 'Moonlight Fireflies',
    description: 'Secret: silver fireflies & soft moonlight glow',
    icon: '🌙',
    accent: '#93c5fd',
    category: 'secret',
    secret: true,
    durationMs: 3_000,
    soundPreset: 'sparkle',
  },
  {
    command: 'butterfly',
    aliases: ['butterflies'],
    label: 'Iridescent Butterflies',
    description: 'Secret: glowing butterflies fluttering across the screen',
    icon: '🦋',
    accent: '#c084fc',
    category: 'secret',
    secret: true,
    durationMs: 3_000,
    soundPreset: 'sparkle',
  },
  {
    command: 'heartbeat',
    aliases: ['pulse'],
    label: 'Synced Heartbeat',
    description: 'Secret: gentle double-pulse rose glow around the frame',
    icon: '💓',
    accent: '#fb7185',
    category: 'secret',
    secret: true,
    acceptsTarget: true,
    durationMs: 2_400,
    soundPreset: 'pulse',
  },
  {
    command: 'fireworks',
    aliases: ['sparkler'],
    label: 'Corner Fireworks',
    description: 'Secret: pastel sky sparklers in the upper theater corners',
    icon: '🎆',
    accent: '#f472b6',
    category: 'secret',
    secret: true,
    durationMs: 2_900,
    soundPreset: 'pop',
  },
] as const;

export const WATCH_EFFECT_KINDS = WATCH_SLASH_COMMANDS.map((c) => c.command) as [WatchEffectKind, ...WatchEffectKind[]];
export const watchEffectKindSchema = z.enum(WATCH_EFFECT_KINDS);

const COMMAND_LOOKUP = new Map<string, WatchSlashCommandSpec>();
for (const spec of WATCH_SLASH_COMMANDS) {
  COMMAND_LOOKUP.set(spec.command, spec);
  for (const alias of spec.aliases ?? []) {
    COMMAND_LOOKUP.set(alias, spec);
  }
}

export function findWatchSlashCommand(rawName: string): WatchSlashCommandSpec | null {
  const clean = rawName.trim().toLowerCase().replace(/^\/+/, '');
  return COMMAND_LOOKUP.get(clean) ?? null;
}

export type ParsedWatchSlashInput =
  | { kind: 'NOT_COMMAND' }
  | { kind: 'COMMAND'; spec: WatchSlashCommandSpec; arg: string }
  | { kind: 'UNKNOWN'; rawCommand: string };

export function parseWatchSlashCommand(rawInput: string): ParsedWatchSlashInput {
  const trimmed = rawInput.trim();
  if (!trimmed.startsWith('/')) return { kind: 'NOT_COMMAND' };
  const match = /^\/([a-zA-Z0-9_-]+)(?:\s+([\s\S]*))?$/.exec(trimmed);
  if (!match) return { kind: 'UNKNOWN', rawCommand: trimmed.slice(1, 24) };
  const rawCmd = (match[1] ?? '').toLowerCase();
  const arg = (match[2] ?? '').trim().slice(0, 80);
  const spec = findWatchSlashCommand(rawCmd);
  if (!spec) return { kind: 'UNKNOWN', rawCommand: rawCmd };
  return { kind: 'COMMAND', spec, arg };
}
