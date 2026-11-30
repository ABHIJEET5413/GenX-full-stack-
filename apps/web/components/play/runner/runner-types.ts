export type LaneIndex = -1 | 0 | 1;

export type ObstacleKind =
  | 'TRAIN_STATIC'
  | 'TRAIN_MOVING'
  | 'TRAIN_RAMP'
  | 'BARRIER_LOW'
  | 'BARRIER_HIGH';

export type PowerupKind =
  | 'JETPACK'
  | 'MAGNET'
  | 'SNEAKERS'
  | 'MULTIPLIER'
  | 'HOVERBOARD';

export interface RunnerObstacle {
  id: number;
  kind: ObstacleKind;
  lane: LaneIndex;
  z: number; // distance ahead of player (0 = player plane)
  length: number;
  height: number; // world units
  color: string;
  accent: string;
  hit: boolean;
}

export interface RunnerCoin {
  id: number;
  lane: LaneIndex;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

export interface RunnerPowerup {
  id: number;
  kind: PowerupKind;
  lane: LaneIndex;
  y: number;
  z: number;
  collected: boolean;
}

export interface RunnerParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface ActivePowerups {
  jetpack: number; // seconds left
  magnet: number;
  sneakers: number;
  multiplier: number;
  hoverboard: number;
}

export interface RunnerCallbacks {
  onCoin?: () => void;
  onJump?: () => void;
  onRoll?: () => void;
  onPowerup?: (kind: PowerupKind) => void;
  onShieldSave?: () => void;
  onStumble?: () => void;
  onGameOver?: (summary: RunnerSummary) => void;
}

export interface RunnerSummary {
  score: number;
  coins: number;
  distance: number;
  maxMultiplier: number;
  durationMs: number;
  cause: string;
}

export interface RunnerState {
  phase: 'READY' | 'RUNNING' | 'PAUSED' | 'OVER';
  elapsedMs: number;
  speed: number; // world units per second
  distance: number;
  score: number;
  coins: number;
  baseMultiplier: number;
  maxMultiplier: number;
  lane: LaneIndex;
  x: number; // interpolated lane x (-1..1)
  y: number; // vertical altitude (0 = ground)
  vy: number;
  rollTimer: number;
  invulnTimer: number;
  shakeTimer: number;
  monsterDist: number; // 0 = caught, 1.2 = right behind, 6.5 = far back
  monsterWarning: boolean;
  stumbleTimer: number;
  hoverboardCharges: number;
  powerups: ActivePowerups;
  obstacles: RunnerObstacle[];
  coinsList: RunnerCoin[];
  powerupItems: RunnerPowerup[];
  particles: RunnerParticle[];
  nextEntityId: number;
  nextSpawnZ: number;
  trackOffset: number;
  gameOverCause: string;
}

export const LANE_WIDTH = 2.6;
export const TRAIN_ROOF_Y = 2.55;
export const JETPACK_Y = 6.2;
export const BASE_SPEED = 24;
export const MAX_SPEED = 52;
