export const BLOCK_W = 2.6;
export const BLOCK_H = 1.65;
export const BLOCK_D = 2.6;

/** Top surface Y of the concrete foundation plinth where Floor 1 lands. */
export const PAD_TOP_Y = 0;

/** Pendulum cable length from crane trolley pivot down to hanging block center. */
export const CABLE_LENGTH = 5.4;

/** Vertical gap between the current tower top surface and the hanging block bottom. */
export const DROP_CLEARANCE = 3.1;

/** Snappy arcade-realistic downward acceleration (world units / s^2). */
export const DROP_GRAVITY = 33.5;

/** Alignment thresholds relative to supporting block center along X. */
export const PERFECT_OFFSET = 0.24;
export const GOOD_OFFSET = 0.72;
export const MAX_LANDING_OFFSET = 1.44; // >55% overhang tips off edge immediately

/** Structural COM support margins before a lower joint gives way. */
export const BASE_SUPPORT_HALF = 1.38;
export const BLOCK_SUPPORT_HALF = BLOCK_W * 0.44; // 1.144

export type BlockSkinId =
  | 'LOBBY'
  | 'TERRACOTTA'
  | 'HARBOR'
  | 'SANDSTONE'
  | 'SAGE'
  | 'BRASS'
  | 'TERRACE';

export type DropQuality = 'PERFECT' | 'GOOD' | 'RISKY' | 'SAVED';

export type TowerFailReason = 'MISSED' | 'EDGE_SLIP' | 'COLLAPSED';

export type TowerSimPhase = 'IDLE' | 'SWINGING' | 'DROPPING' | 'SETTLING' | 'COLLAPSING' | 'ENDED';

export interface PlacedBlockState {
  id: number;
  floor: number; // 1-based floor number
  skin: BlockSkinId;
  /** Local horizontal X offset relative to the unswayed foundation center. */
  baseX: number;
  /** Unswayed center Y of this block. */
  baseY: number;
  /** Rendered world position (including dynamic tower sway or cannon-es collapse). */
  x: number;
  y: number;
  z: number;
  /** Quaternion [x, y, z, w] for full 3D rigid-body rotation during sway/collapse. */
  qx: number;
  qy: number;
  qz: number;
  qw: number;
  /** Landing impact squash/bounce timer (0..1). */
  landBounce: number;
  /** Whether this block has detached into a live cannon-es dynamic body. */
  detached: boolean;
}

export interface ActiveBlockState {
  id: number;
  floor: number;
  skin: BlockSkinId;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  rotZ: number;
  qx: number;
  qy: number;
  qz: number;
  qw: number;
  /** True while still suspended on crane slings; false after release. */
  attached: boolean;
  /** True if falling as a cannon-es rigid body after missing or slipping off an edge. */
  tumbling: boolean;
}

export interface CraneState {
  pivotX: number;
  pivotY: number;
  angle: number;
  angularVel: number;
  cableLength: number;
  /** 0 = latched to block, 1 = retracted up after release. */
  slingRetract: number;
}

export interface TowerHudSnapshot {
  blocksPlaced: number;
  streak: number;
  maxStreak: number;
  /** 0 (rock-solid) .. 1 (tipping point). */
  instability: number;
  /** Signed lean direction (-1 left, +1 right) for subtle HUD tilt meter. */
  leanSign: number;
  simPhase: TowerSimPhase;
  failReason: TowerFailReason | null;
}

export interface TowerSimCallbacks {
  onRelease?: (x: number, y: number) => void;
  onLand?: (info: {
    floor: number;
    quality: DropQuality;
    streak: number;
    x: number;
    y: number;
    instability: number;
    alignDelta: number;
  }) => void;
  onWobbleCreak?: (intensity: number) => void;
  onCollapseStart?: (info: {
    reason: TowerFailReason;
    breakFloor: number;
    x: number;
    y: number;
  }) => void;
  onDebrisImpact?: (strength: number, x: number, y: number) => void;
  onRunEnd?: (info: {
    blocksPlaced: number;
    maxStreak: number;
    perfectCount: number;
    reason: TowerFailReason;
  }) => void;
}
