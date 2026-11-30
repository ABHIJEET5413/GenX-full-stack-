export type LaneIndex = -1 | 0 | 1;

export type RunnerPhase = 'LOADING' | 'READY' | 'PLAYING' | 'COUNTDOWN' | 'PAUSED' | 'OVER';

export type RunnerThemeId = 'SUNSET_YARD' | 'NEON_SUBWAY' | 'SKYLINE_OVERPASS';

export type TrainVariant = 'COMMUTER' | 'FREIGHT' | 'BULLET';

export type ObstacleKind = 'TRAIN_STATIC' | 'TRAIN_MOVING' | 'TRAIN_RAMP' | 'BARRIER_LOW' | 'BARRIER_HIGH';

export type PowerupKind = 'JETPACK' | 'MAGNET' | 'SNEAKERS' | 'MULTIPLIER' | 'HOVERBOARD';

export interface RunnerObstacle {
  id: number;
  kind: ObstacleKind;
  variant: TrainVariant;
  lane: LaneIndex;
  z: number;
  length: number;
  height: number;
  speed: number;
  paletteIndex: number;
}

export interface RunnerCoin {
  id: number;
  lane: LaneIndex;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

export interface RunnerPowerupItem {
  id: number;
  kind: PowerupKind;
  lane: LaneIndex;
  y: number;
  z: number;
  collected: boolean;
}

export interface RunnerBurstEvent {
  id: number;
  x: number;
  y: number;
  z: number;
  color: number;
  count: number;
}

export interface ActivePowerups {
  jetpack: number;
  magnet: number;
  sneakers: number;
  multiplier: number;
  hoverboard: number;
}

export interface RunnerTelemetry {
  jumps: number;
  rolls: number;
  laneSwitches: number;
  stumbles: number;
  powerupsPicked: number;
  themesReached: number;
}

export interface RunnerState {
  phase: RunnerPhase;
  elapsedMs: number;
  speed: number;
  distance: number;
  score: number;
  coins: number;
  coinCombo: number;
  coinComboTimer: number;
  baseMultiplier: number;
  maxMultiplier: number;
  theme: RunnerThemeId;
  themeIndex: number;
  lane: LaneIndex;
  x: number;
  vx: number;
  y: number;
  vy: number;
  onGround: boolean;
  onTrainRoof: boolean;
  coyoteTimer: number;
  rollTimer: number;
  jumpBufferTimer: number;
  rollBufferTimer: number;
  laneBufferDir: -1 | 0 | 1;
  laneBufferTimer: number;
  squashY: number;
  invulnTimer: number;
  shakeTrauma: number;
  monsterDist: number;
  monsterWarning: boolean;
  monsterLunge: number;
  stumbleTimer: number;
  stumbleAnimTimer: number;
  footstepAcc: number;
  hoverboardCharges: number;
  powerups: ActivePowerups;
  obstacles: RunnerObstacle[];
  coinsList: RunnerCoin[];
  powerupItems: RunnerPowerupItem[];
  burstQueue: RunnerBurstEvent[];
  telemetry: RunnerTelemetry;
  nextEntityId: number;
  nextSpawnZ: number;
  trackOffset: number;
  gameOverCause: string;
}

export interface RunnerResult {
  score: number;
  coins: number;
  distance: number;
  maxMultiplier: number;
  durationMs: number;
  cause: string;
  telemetry: RunnerTelemetry;
}

export interface RunnerCallbacks {
  onCoin?: (combo: number) => void;
  onPowerup?: (kind: PowerupKind) => void;
  onJump?: () => void;
  onRoll?: () => void;
  onLaneSwitch?: () => void;
  onFootstep?: () => void;
  onStumble?: () => void;
  onShieldSave?: () => void;
  onThemeChange?: (theme: RunnerThemeId) => void;
  onGameOver?: (result: RunnerResult) => void;
}

export const LANE_WIDTH = 2.95;
export const TRAIN_ROOF_Y = 3.1;
export const JETPACK_Y = 7.4;
export const BASE_SPEED = 24;
export const MAX_SPEED = 54;
export const THEME_DISTANCE = 550;

export const THEME_ORDER: RunnerThemeId[] = ['SUNSET_YARD', 'NEON_SUBWAY', 'SKYLINE_OVERPASS'];

export const THEME_LABELS: Record<RunnerThemeId, { name: string; tagline: string }> = {
  SUNSET_YARD: { name: 'Sunset Metro Yard', tagline: 'Golden-hour rail yard & sunlit blocks' },
  NEON_SUBWAY: { name: 'Neon Subway Undercity', tagline: 'High-speed subterranean metro tunnels' },
  SKYLINE_OVERPASS: { name: 'Skyline Hyper-Overpass', tagline: 'Elevated cyber skybridge above the clouds' },
};
