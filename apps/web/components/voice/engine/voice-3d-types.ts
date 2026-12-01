'use client';

export type VoiceAvatarBodyBase = 'MALE' | 'FEMALE';

export type VoiceAvatarConfig = {
  base: VoiceAvatarBodyBase;
  skinTone: string; // hex from SKIN_TONES
  hair: number; // 0..4
  outfit: number; // 0..4
  shoes: number; // 0..4
  glasses: number; // 0..4
};

export type GraphicsQuality = 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';

export type GraphicsPresetConfig = {
  id: GraphicsQuality;
  label: string;
  tagline: string;
  pixelRatioCap: number;
  shadows: boolean;
  shadowMapSize: number;
  bloom: boolean;
  bloomStrength: number;
  dof: boolean;
  reflections: boolean;
  particleScale: number;
};

export const GRAPHICS_PRESETS: Record<GraphicsQuality, GraphicsPresetConfig> = {
  LOW: {
    id: 'LOW',
    label: 'Low',
    tagline: 'Max FPS · Lightweight lighting',
    pixelRatioCap: 1.0,
    shadows: false,
    shadowMapSize: 512,
    bloom: false,
    bloomStrength: 0,
    dof: false,
    reflections: false,
    particleScale: 0.35,
  },
  MEDIUM: {
    id: 'MEDIUM',
    label: 'Medium',
    tagline: 'Balanced · Soft shadows',
    pixelRatioCap: 1.25,
    shadows: true,
    shadowMapSize: 1024,
    bloom: false,
    bloomStrength: 0,
    dof: false,
    reflections: true,
    particleScale: 0.65,
  },
  HIGH: {
    id: 'HIGH',
    label: 'High',
    tagline: 'Cinematic · HDRI, soft shadows & bloom',
    pixelRatioCap: 1.75,
    shadows: true,
    shadowMapSize: 2048,
    bloom: true,
    bloomStrength: 0.24,
    dof: false,
    reflections: true,
    particleScale: 1.0,
  },
  ULTRA: {
    id: 'ULTRA',
    label: 'Ultra',
    tagline: 'Showpiece · Full HDRI, SMAA & soft bloom',
    pixelRatioCap: 2.0,
    shadows: true,
    shadowMapSize: 2048,
    bloom: true,
    bloomStrength: 0.32,
    dof: true,
    reflections: true,
    particleScale: 1.35,
  },
};

export type SkinToneSwatch = {
  id: number;
  name: string;
  base: string;
  lip: string;
  blush: string;
  eyeIris: string;
};

export const SKIN_TONES: readonly SkinToneSwatch[] = [
  { id: 0, name: 'Porcelain Ivory', base: '#f4d9c6', lip: '#c87e74', blush: '#eab3a2', eyeIris: '#486b8a' },
  { id: 1, name: 'Warm Alabaster', base: '#ebbfa0', lip: '#be7268', blush: '#dfa08c', eyeIris: '#5a4635' },
  { id: 2, name: 'Golden Sand', base: '#dca47e', lip: '#af6559', blush: '#cf8c72', eyeIris: '#4a3625' },
  { id: 3, name: 'Honey Bronze', base: '#c5875f', lip: '#985549', blush: '#b57258', eyeIris: '#3c2a1d' },
  { id: 4, name: 'Sunlit Amber', base: '#ac6d47', lip: '#83453b', blush: '#9b5c42', eyeIris: '#312116' },
  { id: 5, name: 'Terracotta Caramel', base: '#8e5535', lip: '#6f3a31', blush: '#7f4730', eyeIris: '#291b12' },
  { id: 6, name: 'Deep Espresso', base: '#6a3d25', lip: '#562e27', blush: '#5d3221', eyeIris: '#21150e' },
  { id: 7, name: 'Obsidian Ebony', base: '#4a2919', lip: '#3f211c', blush: '#412316', eyeIris: '#1a110b' },
] as const;

export type WardrobeOption = {
  index: number;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
};

export const HAIR_OPTIONS: Record<VoiceAvatarBodyBase, readonly WardrobeOption[]> = {
  MALE: [
    { index: 0, name: 'Slick Undercut', primary: '#1b1817', secondary: '#2c2624', accent: '#3d3633' },
    { index: 1, name: 'Textured Quiff', primary: '#3b281c', secondary: '#523827', accent: '#6d4c37' },
    { index: 2, name: 'Swept Executive', primary: '#252120', secondary: '#3a3432', accent: '#524b48' },
    { index: 3, name: 'Curly Taper Fade', primary: '#171413', secondary: '#282320', accent: '#3b332e' },
    { index: 4, name: 'Sculpted Man Bun', primary: '#4c3424', secondary: '#654632', accent: '#d9b06b' },
  ],
  FEMALE: [
    { index: 0, name: 'Silk Layered Long', primary: '#1d1816', secondary: '#302724', accent: '#483a35' },
    { index: 1, name: 'Parisian Sleek Bob', primary: '#42291b', secondary: '#5d3a27', accent: '#7c5037' },
    { index: 2, name: 'High Sleek Ponytail', primary: '#241c1a', secondary: '#3b2e2a', accent: '#e5b869' },
    { index: 3, name: 'Hollywood Waves', primary: '#9c7142', secondary: '#b88a55', accent: '#d6ab72' },
    { index: 4, name: 'Chignon Royal Updo', primary: '#3a1d22', secondary: '#572b33', accent: '#e5b869' },
  ],
};

export const OUTFIT_OPTIONS: Record<VoiceAvatarBodyBase, readonly WardrobeOption[]> = {
  MALE: [
    { index: 0, name: 'Obsidian Tailored Suit', primary: '#171920', secondary: '#f3eee6', accent: '#b91c1c' },
    { index: 1, name: 'Midnight Executive Suit', primary: '#222b40', secondary: '#eef2f7', accent: '#3b5998' },
    { index: 2, name: 'Cream Cashmere & Chinos', primary: '#d6c6b2', secondary: '#2c2926', accent: '#9c6644' },
    { index: 3, name: 'Noir Leather Bomber', primary: '#232426', secondary: '#4d4637', accent: '#e2e8f0' },
    { index: 4, name: 'Terracotta Henley & Denim', primary: '#a63832', secondary: '#2c3d4f', accent: '#64748b' },
  ],
  FEMALE: [
    { index: 0, name: 'Obsidian Executive Blazer', primary: '#1b1d24', secondary: '#f4f4f6', accent: '#e5b869' },
    { index: 1, name: 'Charcoal Pinstripe Suit', primary: '#252830', secondary: '#e8eaef', accent: '#cbd5e1' },
    { index: 2, name: 'Espresso Suede & Denim', primary: '#472d21', secondary: '#5c728a', accent: '#c9935b' },
    { index: 3, name: 'Coral Tailored & Denim', primary: '#d96b7c', secondary: '#345274', accent: '#f5d0d6' },
    { index: 4, name: 'Amethyst Evening Lounge', primary: '#7e3c96', secondary: '#1f2024', accent: '#d8b4fe' },
  ],
};

export const SHOES_OPTIONS: Record<VoiceAvatarBodyBase, readonly WardrobeOption[]> = {
  MALE: [
    { index: 0, name: 'Patent Oxfords', primary: '#14151a', secondary: '#2a2c35', accent: '#e5b869' },
    { index: 1, name: 'Suede Chelsea Boots', primary: '#5a3a26', secondary: '#3e2718', accent: '#b88b58' },
    { index: 2, name: 'Velvet Loafers', primary: '#2d1421', secondary: '#190b12', accent: '#e5b869' },
    { index: 3, name: 'Minimalist Trainers', primary: '#ebe6de', secondary: '#d4cdc2', accent: '#1e212a' },
    { index: 4, name: 'Monk-Strap Brogues', primary: '#3d2417', secondary: '#26150d', accent: '#d4a85d' },
  ],
  FEMALE: [
    { index: 0, name: 'Stiletto Heels', primary: '#161821', secondary: '#2e3140', accent: '#e5b869' },
    { index: 1, name: 'Champagne Sandals', primary: '#d9b272', secondary: '#b9904f', accent: '#f8e2b2' },
    { index: 2, name: 'Suede Ankle Boots', primary: '#4f3324', secondary: '#362116', accent: '#d9a962' },
    { index: 3, name: 'Crimson Pointed Pumps', primary: '#7a1c2d', secondary: '#57111e', accent: '#e5b869' },
    { index: 4, name: 'Luxury Platform Sneakers', primary: '#f0ebe2', secondary: '#d8c29d', accent: '#e5b869' },
  ],
};

export const GLASSES_OPTIONS: Record<VoiceAvatarBodyBase, readonly WardrobeOption[]> = {
  MALE: [
    { index: 0, name: 'None', primary: 'transparent', secondary: 'transparent', accent: '#64748b' },
    { index: 1, name: 'Gold Aviators', primary: '#d9ae5e', secondary: '#1f2836', accent: '#f3d48e' },
    { index: 2, name: 'Tortoise Wayfarers', primary: '#5c3820', secondary: '#1b1d24', accent: '#b87f47' },
    { index: 3, name: 'Rimless Titanium', primary: '#cbd5e1', secondary: '#e2e8f0', accent: '#94a3b8' },
    { index: 4, name: 'Midnight Clubmasters', primary: '#181b22', secondary: '#202634', accent: '#e5b869' },
  ],
  FEMALE: [
    { index: 0, name: 'None', primary: 'transparent', secondary: 'transparent', accent: '#64748b' },
    { index: 1, name: 'Champagne Cat-Eye', primary: '#e0b76d', secondary: '#2c1f29', accent: '#f6dba0' },
    { index: 2, name: 'Oversized Tortoise', primary: '#6b3e24', secondary: '#231c1a', accent: '#c9935b' },
    { index: 3, name: 'Rose-Gold Round', primary: '#d6998d', secondary: '#f2e8e5', accent: '#ebb8ae' },
    { index: 4, name: 'Sleek Noir Specs', primary: '#171920', secondary: '#262b38', accent: '#e5b869' },
  ],
};

export type AvatarEmoteId = 'WAVE' | 'CLAP' | 'CHEER' | 'BOW' | 'HEART';

export const AVATAR_EMOTES: readonly { id: AvatarEmoteId; label: string; key: string }[] = [
  { id: 'WAVE', label: 'Wave', key: '1' },
  { id: 'CLAP', label: 'Applaud', key: '2' },
  { id: 'CHEER', label: 'Celebrate', key: '3' },
  { id: 'BOW', label: 'Salut', key: '4' },
  { id: 'HEART', label: 'Admire', key: '5' },
] as const;

export type HallSeatGeometry = {
  seatIndex: number;
  label: string;
  kind: 'BOSS' | 'COMPANION' | 'PLAYER';
  x: number;
  y: number;
  z: number;
  yaw: number; // Direction avatar faces when seated (radians, 0 = +Z)
  sitSeatHeight: number;
  interactRadius: number;
  standOffsetDist: number;
};

export const HALL_BOUNDS = {
  minX: -8.2,
  maxX: 8.2,
  minZ: -6.8,
  maxZ: 6.5,
  doorZ: 7.4,
  foyerStartZ: 10.2,
  entryStopZ: 3.65,
} as const;

export const HALL_SEAT_SLOTS: readonly HallSeatGeometry[] = [
  { seatIndex: 0, label: 'Leader Wingback Chair', kind: 'BOSS', x: -0.35, y: 0, z: -4.45, yaw: 0.08, sitSeatHeight: 0.46, interactRadius: 2.1, standOffsetDist: 1.3 },
  { seatIndex: 100, label: 'Leader Companion Chair', kind: 'COMPANION', x: 1.55, y: 0, z: -4.25, yaw: -0.24, sitSeatHeight: 0.44, interactRadius: 1.9, standOffsetDist: 1.25 },
  { seatIndex: 1, label: 'Lounge Sofa 1', kind: 'PLAYER', x: -3.55, y: 0, z: -2.25, yaw: 1.12, sitSeatHeight: 0.44, interactRadius: 2.0, standOffsetDist: 1.28 },
  { seatIndex: 2, label: 'Lounge Sofa 2', kind: 'PLAYER', x: -3.95, y: 0, z: 0.45, yaw: 1.58, sitSeatHeight: 0.44, interactRadius: 2.0, standOffsetDist: 1.28 },
  { seatIndex: 3, label: 'Lounge Sofa 3', kind: 'PLAYER', x: -2.65, y: 0, z: 2.85, yaw: 2.38, sitSeatHeight: 0.44, interactRadius: 2.0, standOffsetDist: 1.28 },
  { seatIndex: 4, label: 'Lounge Sofa 4', kind: 'PLAYER', x: 2.65, y: 0, z: 2.85, yaw: -2.38, sitSeatHeight: 0.44, interactRadius: 2.0, standOffsetDist: 1.28 },
  { seatIndex: 5, label: 'Lounge Sofa 5', kind: 'PLAYER', x: 3.95, y: 0, z: 0.45, yaw: -1.58, sitSeatHeight: 0.44, interactRadius: 2.0, standOffsetDist: 1.28 },
  { seatIndex: 6, label: 'Lounge Sofa 6', kind: 'PLAYER', x: 3.55, y: 0, z: -2.25, yaw: -1.12, sitSeatHeight: 0.44, interactRadius: 2.0, standOffsetDist: 1.28 },
] as const;

export type CircleCollider = { x: number; z: number; radius: number; companionOnly?: boolean };

export const HALL_STATIC_COLLIDERS: readonly CircleCollider[] = [
  { x: 0, z: -0.45, radius: 1.18 }, // Central stone & walnut coffee table
  { x: -0.35, z: -4.65, radius: 0.92 }, // Leader Wingback Chair
  { x: 1.55, z: -4.35, radius: 0.85, companionOnly: true }, // Optional Companion Chair
  { x: -1.95, z: -4.55, radius: 0.55 }, // Left side table & lamp
  { x: 2.95, z: -4.15, radius: 0.55 }, // Right side table & lamp
  { x: -3.75, z: -2.35, radius: 1.05 }, // Player Sofa 1
  { x: -4.15, z: 0.45, radius: 1.05 }, // Player Sofa 2
  { x: -2.8, z: 3.0, radius: 1.05 }, // Player Sofa 3
  { x: 2.8, z: 3.0, radius: 1.05 }, // Player Sofa 4
  { x: 4.15, z: 0.45, radius: 1.05 }, // Player Sofa 5
  { x: 3.75, z: -2.35, radius: 1.05 }, // Player Sofa 6
  { x: -7.1, z: -5.8, radius: 0.8 }, // Corner botanical plant NW
  { x: 7.0, z: -5.6, radius: 0.8 }, // Corner botanical plant NE
  { x: -7.2, z: 5.2, radius: 0.8 }, // Corner botanical plant SW
  { x: 7.2, z: 5.2, radius: 0.8 }, // Corner botanical plant SE
];

export function defaultAvatarConfig(gender?: string): VoiceAvatarConfig {
  return {
    base: gender === 'MALE' ? 'MALE' : 'FEMALE',
    skinTone: SKIN_TONES[2]!.base,
    hair: 0,
    outfit: 0,
    shoes: 0,
    glasses: 0,
  };
}

export function normalizeClientAvatarConfig(raw: unknown, gender?: string): VoiceAvatarConfig {
  const fb = defaultAvatarConfig(gender);
  if (!raw || typeof raw !== 'object') return fb;
  const r = raw as Record<string, unknown>;
  const clamp = (v: unknown, max: number, def: number): number =>
    typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max ? v : def;
  const rawSkin = typeof r.skinTone === 'string' && /^#[0-9a-fA-F]{6}$/.test(r.skinTone) ? r.skinTone : fb.skinTone;
  const lockedBase: VoiceAvatarBodyBase =
    gender === 'MALE' ? 'MALE' : gender === 'FEMALE' ? 'FEMALE' : r.base === 'MALE' ? 'MALE' : r.base === 'FEMALE' ? 'FEMALE' : fb.base;
  return {
    base: lockedBase,
    skinTone: rawSkin,
    hair: clamp(r.hair, 4, fb.hair),
    outfit: clamp(r.outfit, 4, fb.outfit),
    shoes: clamp(r.shoes, 4, fb.shoes),
    glasses: clamp(r.glasses, 4, fb.glasses),
  };
}

export function findSkinSwatch(hex: string): SkinToneSwatch {
  const low = hex.toLowerCase();
  return SKIN_TONES.find((s) => s.base.toLowerCase() === low) ?? SKIN_TONES[2]!;
}

/**
 * Detects CPU software WebGL rasterizers (e.g. SwiftShader, llvmpipe, Microsoft Basic Render)
 * so we preserve full Ultra fidelity on real PC GPUs while pacing frame cost smoothly without a hardware GPU.
 */
export function isSoftwareWebGLContext(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  if (!gl) return false;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) ?? '').toLowerCase();
    return /swiftshader|llvmpipe|software|basic render|warp/.test(name);
  } catch {
    return false;
  }
}
