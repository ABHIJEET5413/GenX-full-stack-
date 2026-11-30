import type { OnlineGameKey } from '../../../lib/play-api';

export type GameCategory = 'ALL' | '3D' | 'ACTION' | 'ARCADE' | 'SKILL';

export interface PlayGameMeta {
  key: OnlineGameKey;
  title: string;
  tagline: string;
  pitch: string;
  genre: string;
  tags: string[];
  categories: Exclude<GameCategory, 'ALL'>[];
  accentA: string;
  accentB: string;
  sessionTime: string;
  featured?: boolean;
}

export const ONLINE_GAMES_CATALOG: PlayGameMeta[] = [
  {
    key: 'NEON_RAIL_RUSH',
    title: 'Neon Rail Rush',
    tagline: 'Flagship 3D Endless Rail Runner',
    pitch: 'Sprint across 3 railway tracks, scale ramps onto train roofs, fire jetpacks & outrun the Shadow Beast across 3 dynamic worlds.',
    genre: '3D Endless Runner',
    tags: ['3D WebGL', '3 Worlds', '5 Power-Ups'],
    categories: ['3D', 'ACTION'],
    accentA: '#38bdf8',
    accentB: '#ec4899',
    sessionTime: '2–6 min',
    featured: true,
  },
  {
    key: 'APEX_TOWER_3D',
    title: 'Apex Tower 3D',
    tagline: '3D Crane Tower-Stacking Physics',
    pitch: 'Release architectural building blocks from a swinging 3D crane, balance real center-of-gravity sway, and stack as many floors as you can.',
    genre: '3D Crane Stacker',
    tags: ['3D Physics', '1 Pt / Block', 'Global Board'],
    categories: ['3D', 'SKILL'],
    accentA: '#f59e0b',
    accentB: '#ea580c',
    sessionTime: '1–4 min',
  },
  {
    key: 'VOID_STRIKERS',
    title: 'Void Strikers',
    tagline: 'Neon Starfighter Wave Survival',
    pitch: 'Pilot an interceptor through asteroid nebulae, upgrade twin plasma cannons, shatter alien squadrons, and defeat Dreadnought bosses.',
    genre: 'Arcade Shooter',
    tags: ['Boss Waves', 'Upgrades', '60fps'],
    categories: ['ACTION', 'ARCADE'],
    accentA: '#22d3ee',
    accentB: '#6366f1',
    sessionTime: '2–5 min',
  },
  {
    key: 'PRISM_BREAKER',
    title: 'Prism Breaker',
    tagline: 'Neon Glass Arcade Brick Blitz',
    pitch: 'Curve energy balls through crystalline neon fortresses, unleash multiball storms, magnetic catches, and twin paddle lasers.',
    genre: 'Arcade Puzzle',
    tags: ['Multiball', 'Lasers', 'Stages'],
    categories: ['ARCADE', 'SKILL'],
    accentA: '#34d399',
    accentB: '#f43f5e',
    sessionTime: '2–4 min',
  },
];
