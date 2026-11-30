import { queueRunnerBurst, spawnAerialJetpackCoins, spawnTrackChunk } from './runner-spawner';
import {
  BASE_SPEED,
  JETPACK_Y,
  LANE_WIDTH,
  MAX_SPEED,
  THEME_DISTANCE,
  THEME_ORDER,
  TRAIN_ROOF_Y,
  type LaneIndex,
  type RunnerCallbacks,
  type RunnerState,
} from './runner-types';

const INPUT_BUFFER_SEC = 0.14;
const COYOTE_TIME_SEC = 0.11;

export function createInitialRunnerState(): RunnerState {
  const state: RunnerState = {
    phase: 'READY',
    elapsedMs: 0,
    speed: BASE_SPEED,
    distance: 0,
    score: 0,
    coins: 0,
    coinCombo: 0,
    coinComboTimer: 0,
    baseMultiplier: 1,
    maxMultiplier: 1,
    theme: 'SUNSET_YARD',
    themeIndex: 0,
    lane: 0,
    x: 0,
    vx: 0,
    y: 0,
    vy: 0,
    onGround: true,
    onTrainRoof: false,
    coyoteTimer: COYOTE_TIME_SEC,
    rollTimer: 0,
    jumpBufferTimer: 0,
    rollBufferTimer: 0,
    laneBufferDir: 0,
    laneBufferTimer: 0,
    squashY: 1,
    invulnTimer: 0,
    shakeTrauma: 0,
    monsterDist: 2.35,
    monsterWarning: true,
    monsterLunge: 0,
    stumbleTimer: 4.5,
    stumbleAnimTimer: 0,
    footstepAcc: 0,
    hoverboardCharges: 1,
    powerups: { jetpack: 0, magnet: 0, sneakers: 0, multiplier: 0, hoverboard: 0 },
    obstacles: [],
    coinsList: [],
    powerupItems: [],
    burstQueue: [],
    telemetry: { jumps: 0, rolls: 0, laneSwitches: 0, stumbles: 0, powerupsPicked: 0, themesReached: 1 },
    nextEntityId: 1,
    nextSpawnZ: 38,
    trackOffset: 0,
    gameOverCause: '',
  };
  for (let i = 0; i < 6; i += 1) {
    spawnTrackChunk(state, 38 + i * 32);
  }
  state.nextSpawnZ = 38 + 6 * 32;
  return state;
}

export function steerLane(state: RunnerState, delta: -1 | 1, cb?: RunnerCallbacks): void {
  if (state.phase !== 'PLAYING') return;
  const next = Math.max(-1, Math.min(1, state.lane + delta)) as LaneIndex;
  if (next === state.lane) {
    state.laneBufferDir = delta;
    state.laneBufferTimer = INPUT_BUFFER_SEC;
    return;
  }
  state.lane = next;
  state.telemetry.laneSwitches += 1;
  cb?.onLaneSwitch?.();
}

export function triggerJump(state: RunnerState, cb?: RunnerCallbacks): void {
  if (state.phase !== 'PLAYING' || state.powerups.jetpack > 0) return;
  if (state.onGround || state.coyoteTimer > 0) {
    executeJump(state, cb);
  } else {
    state.jumpBufferTimer = INPUT_BUFFER_SEC;
  }
}

function executeJump(state: RunnerState, cb?: RunnerCallbacks): void {
  state.rollTimer = 0;
  state.onGround = false;
  state.onTrainRoof = false;
  state.coyoteTimer = 0;
  state.jumpBufferTimer = 0;
  state.vy = state.powerups.sneakers > 0 ? 18.4 : 14.4;
  state.squashY = 1.24;
  state.telemetry.jumps += 1;
  queueRunnerBurst(state, state.x, state.y + 0.15, 0, 0x38bdf8, 8);
  cb?.onJump?.();
}

export function triggerRoll(state: RunnerState, cb?: RunnerCallbacks): void {
  if (state.phase !== 'PLAYING' || state.powerups.jetpack > 0) return;
  if (state.y > 0.18) {
    state.vy = -27;
  }
  state.rollTimer = 0.62;
  state.rollBufferTimer = 0;
  state.squashY = 0.65;
  state.telemetry.rolls += 1;
  queueRunnerBurst(state, state.x, state.y + 0.25, 0, 0xfbbf24, 7);
  cb?.onRoll?.();
}

export function activateHoverboard(state: RunnerState, cb?: RunnerCallbacks): boolean {
  if (state.phase !== 'PLAYING') return false;
  if (state.powerups.hoverboard > 0 || state.hoverboardCharges <= 0) return false;
  state.hoverboardCharges -= 1;
  state.powerups.hoverboard = 12;
  state.squashY = 1.18;
  queueRunnerBurst(state, state.x, state.y + 0.4, 0, 0x00e5ff, 18);
  cb?.onPowerup?.('HOVERBOARD');
  return true;
}

function handleCrash(state: RunnerState, cause: string, cb?: RunnerCallbacks): boolean {
  if (state.invulnTimer > 0) return false;

  if (state.powerups.hoverboard > 0) {
    state.powerups.hoverboard = 0;
    state.invulnTimer = 1.65;
    state.shakeTrauma = 0.85;
    state.obstacles = state.obstacles.filter((o) => o.z > 28 || o.z < -4);
    queueRunnerBurst(state, state.x, state.y + 1.1, 0, 0x00e5ff, 28);
    cb?.onShieldSave?.();
    return false;
  }

  state.phase = 'OVER';
  state.monsterDist = 0.65;
  state.monsterLunge = 1;
  state.shakeTrauma = 1;
  state.gameOverCause = cause;
  queueRunnerBurst(state, state.x, state.y + 1.1, 0, 0xff2e93, 34);
  cb?.onGameOver?.({
    score: Math.floor(state.score),
    coins: state.coins,
    distance: Math.floor(state.distance),
    maxMultiplier: state.maxMultiplier,
    durationMs: Math.max(500, Math.round(state.elapsedMs)),
    cause,
    telemetry: { ...state.telemetry },
  });
  return true;
}

function handleStumble(state: RunnerState, cb?: RunnerCallbacks): boolean {
  if (state.invulnTimer > 0) return false;
  state.telemetry.stumbles += 1;
  if (state.monsterDist < 2.2) {
    return handleCrash(state, 'Caught by the Shadow Beast!', cb);
  }
  state.monsterDist = 1.45;
  state.monsterWarning = true;
  state.monsterLunge = 0.7;
  state.stumbleTimer = 5.5;
  state.stumbleAnimTimer = 0.6;
  state.invulnTimer = 0.9;
  state.shakeTrauma = 0.72;
  state.squashY = 0.74;
  queueRunnerBurst(state, state.x, state.y + 0.9, 0, 0xf97316, 16);
  cb?.onStumble?.();
  return false;
}

export function stepRunnerState(state: RunnerState, rawDt: number, cb?: RunnerCallbacks): void {
  if (state.phase !== 'PLAYING') return;
  const dt = Math.min(rawDt, 0.05);
  state.elapsedMs += dt * 1000;

  // Smooth progressive speed ramp + jetpack turbo surge
  const targetSpeed = Math.min(MAX_SPEED, BASE_SPEED + state.distance * 0.0155);
  state.speed = state.powerups.jetpack > 0 ? Math.max(targetSpeed + 14, 44) : targetSpeed;
  const dz = state.speed * dt;
  state.distance += dz;
  state.trackOffset = (state.trackOffset + dz) % 10000;

  // Theme progression every THEME_DISTANCE meters
  const nextThemeIdx = Math.floor(state.distance / THEME_DISTANCE) % THEME_ORDER.length;
  if (nextThemeIdx !== state.themeIndex) {
    state.themeIndex = nextThemeIdx;
    state.theme = THEME_ORDER[nextThemeIdx] ?? 'SUNSET_YARD';
    state.telemetry.themesReached = Math.max(state.telemetry.themesReached, Math.floor(state.distance / THEME_DISTANCE) + 1);
    cb?.onThemeChange?.(state.theme);
  }

  // Multiplier & score calculation
  state.baseMultiplier = Math.min(10, 1 + Math.floor(state.distance / 280));
  const effMult = state.baseMultiplier * (state.powerups.multiplier > 0 ? 2 : 1);
  if (effMult > state.maxMultiplier) state.maxMultiplier = effMult;
  state.score += dz * 2.1 * effMult;

  // Timers decay
  if (state.rollTimer > 0) state.rollTimer = Math.max(0, state.rollTimer - dt);
  if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
  if (state.shakeTrauma > 0) state.shakeTrauma = Math.max(0, state.shakeTrauma - dt * 2.1);
  if (state.stumbleAnimTimer > 0) state.stumbleAnimTimer = Math.max(0, state.stumbleAnimTimer - dt);
  if (state.monsterLunge > 0) state.monsterLunge = Math.max(0, state.monsterLunge - dt * 1.8);
  if (state.jumpBufferTimer > 0) state.jumpBufferTimer = Math.max(0, state.jumpBufferTimer - dt);
  if (state.laneBufferTimer > 0) state.laneBufferTimer = Math.max(0, state.laneBufferTimer - dt);
  if (state.coinComboTimer > 0) {
    state.coinComboTimer = Math.max(0, state.coinComboTimer - dt);
    if (state.coinComboTimer === 0) state.coinCombo = 0;
  }

  // Squash & stretch spring recovery
  state.squashY += (1 - state.squashY) * Math.min(1, dt * 14);

  // Power-up timers
  const p = state.powerups;
  if (p.jetpack > 0) p.jetpack = Math.max(0, p.jetpack - dt);
  if (p.magnet > 0) p.magnet = Math.max(0, p.magnet - dt);
  if (p.sneakers > 0) p.sneakers = Math.max(0, p.sneakers - dt);
  if (p.multiplier > 0) p.multiplier = Math.max(0, p.multiplier - dt);
  if (p.hoverboard > 0) p.hoverboard = Math.max(0, p.hoverboard - dt);

  // Monster chase distance recovery when player runs cleanly
  if (state.stumbleTimer > 0) {
    state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
  } else if (state.monsterDist < 4.6) {
    state.monsterDist = Math.min(4.6, state.monsterDist + dt * 0.65);
    if (state.monsterDist > 2.6) state.monsterWarning = false;
  }

  // Smooth spring lane steering (tracks vx for character & camera roll banking!)
  const targetX = state.lane * LANE_WIDTH;
  const prevX = state.x;
  state.x += (targetX - state.x) * Math.min(1, dt * 16.5);
  state.vx = (state.x - prevX) / Math.max(dt, 0.001);

  // Determine ground/ramp/train-roof support floor underneath player
  let supportY = 0;
  let onRoof = false;
  for (const obs of state.obstacles) {
    if (Math.abs(obs.lane * LANE_WIDTH - state.x) > 1.28) continue;
    if (obs.kind === 'TRAIN_RAMP' && obs.z <= 4.4 && obs.z >= -1.0) {
      const rampProgress = Math.max(0, Math.min(1, (4.4 - obs.z) / 4.4));
      supportY = Math.max(supportY, rampProgress * TRAIN_ROOF_Y);
      onRoof = rampProgress > 0.8;
    }
    if (obs.kind.startsWith('TRAIN') && obs.z <= 0.7 && obs.z + obs.length >= -0.7) {
      if (state.y >= TRAIN_ROOF_Y - 0.85) {
        supportY = Math.max(supportY, TRAIN_ROOF_Y);
        onRoof = true;
      }
    }
  }

  // Vertical motion (Jetpack aerial cruise vs gravity arc + coyote time + input buffer)
  const wasOnGround = state.onGround;
  if (p.jetpack > 0) {
    state.y += (JETPACK_Y - state.y) * Math.min(1, dt * 7);
    state.vy = 0;
    state.onGround = false;
    state.onTrainRoof = false;
  } else {
    state.vy -= 42 * dt;
    state.y += state.vy * dt;
    if (state.y <= supportY) {
      if (!wasOnGround && state.vy < -5) {
        state.squashY = 0.76;
        queueRunnerBurst(state, state.x, supportY + 0.1, 0, 0x94a3b8, 6);
      }
      state.y = supportY;
      state.vy = 0;
      state.onGround = true;
      state.onTrainRoof = onRoof;
      state.coyoteTimer = COYOTE_TIME_SEC;
      if (state.jumpBufferTimer > 0) {
        executeJump(state, cb);
      }
    } else {
      state.onGround = false;
      state.onTrainRoof = false;
      state.coyoteTimer = Math.max(0, state.coyoteTimer - dt);
    }
  }

  // Rhythmic grounded footstep cadence
  if (state.onGround && state.rollTimer <= 0 && p.jetpack <= 0) {
    state.footstepAcc += dz;
    if (state.footstepAcc >= 3.6) {
      state.footstepAcc = 0;
      cb?.onFootstep?.();
    }
  }

  // Move obstacles & resolve collisions
  for (const obs of state.obstacles) {
    obs.z -= (state.speed + obs.speed) * dt;
    if (p.jetpack > 0) continue;
    const laneDelta = Math.abs(obs.lane * LANE_WIDTH - state.x);
    if (laneDelta > 1.08) continue;

    if (obs.kind === 'BARRIER_LOW' && obs.z <= 0.75 && obs.z + obs.length >= -0.55) {
      if (state.y < 1.0) {
        if (handleStumble(state, cb)) return;
        obs.z = -20;
      }
    } else if (obs.kind === 'BARRIER_HIGH' && obs.z <= 0.75 && obs.z + obs.length >= -0.55) {
      const ducking = state.rollTimer > 0;
      if (!ducking && state.y < 2.2) {
        if (handleStumble(state, cb)) return;
        obs.z = -20;
      }
    } else if (obs.kind.startsWith('TRAIN')) {
      const nearFront = obs.z <= 0.62 && obs.z >= -1.1;
      const insideBody = obs.z < -0.5 && obs.z + obs.length > -0.4;
      if (obs.kind === 'TRAIN_RAMP' && nearFront) continue;
      if ((nearFront || insideBody) && state.y < TRAIN_ROOF_Y - 0.8) {
        if (nearFront) {
          if (handleCrash(state, obs.kind === 'TRAIN_MOVING' ? 'Hit by oncoming express train!' : 'Crashed into a parked rail car!', cb)) return;
        } else {
          state.x = state.lane * LANE_WIDTH;
          if (handleStumble(state, cb)) return;
        }
      }
    }
  }

  // Coins & Magnet attraction
  const magnetRange = p.magnet > 0 ? 11.5 : 0;
  for (const coin of state.coinsList) {
    coin.z -= dz;
    if (coin.collected) continue;
    if (magnetRange > 0 && coin.z < magnetRange && coin.z > -3.5) {
      coin.x += (state.x - coin.x) * Math.min(1, dt * 15);
      coin.y += (state.y + 1.0 - coin.y) * Math.min(1, dt * 15);
      coin.z += (0 - coin.z) * Math.min(1, dt * 10);
    }
    const dx = Math.abs(coin.x - state.x);
    const dy = Math.abs(coin.y - (state.y + 1.0));
    if (dx < 1.15 && dy < 1.35 && Math.abs(coin.z) < 1.45) {
      coin.collected = true;
      state.coins += 1;
      state.coinCombo += 1;
      state.coinComboTimer = 0.85;
      state.score += 15 * effMult;
      queueRunnerBurst(state, coin.x, coin.y, 0, 0xfacc15, 7);
      cb?.onCoin?.(state.coinCombo);
    }
  }

  // Power-up pickups
  for (const item of state.powerupItems) {
    item.z -= dz;
    if (item.collected) continue;
    const dx = Math.abs(item.lane * LANE_WIDTH - state.x);
    const dy = Math.abs(item.y - (state.y + 1.0));
    if (dx < 1.25 && dy < 1.5 && Math.abs(item.z) < 1.6) {
      item.collected = true;
      state.telemetry.powerupsPicked += 1;
      if (item.kind === 'JETPACK') {
        p.jetpack = 8;
        spawnAerialJetpackCoins(state);
      } else if (item.kind === 'MAGNET') p.magnet = 12;
      else if (item.kind === 'SNEAKERS') p.sneakers = 11;
      else if (item.kind === 'MULTIPLIER') p.multiplier = 12;
      else if (item.kind === 'HOVERBOARD') state.hoverboardCharges = Math.min(5, state.hoverboardCharges + 1);
      queueRunnerBurst(state, state.x, state.y + 1.2, 0, 0x38bdf8, 18);
      cb?.onPowerup?.(item.kind);
    }
  }

  // Cull past entities & spawn fresh chunks seamlessly ahead
  state.obstacles = state.obstacles.filter((o) => o.z + o.length > -14);
  state.coinsList = state.coinsList.filter((c) => !c.collected && c.z > -8);
  state.powerupItems = state.powerupItems.filter((i) => !i.collected && i.z > -8);

  state.nextSpawnZ -= dz;
  while (state.nextSpawnZ < 210) {
    spawnTrackChunk(state, state.nextSpawnZ);
    state.nextSpawnZ += 30 + Math.random() * 6;
  }
}
