import { addRunnerBurst, spawnAerialJetpackCoins, spawnTrackChunk } from './runner-spawner';
import {
  BASE_SPEED,
  JETPACK_Y,
  MAX_SPEED,
  TRAIN_ROOF_Y,
  type LaneIndex,
  type RunnerCallbacks,
  type RunnerState,
} from './runner-types';

export function createInitialRunnerState(): RunnerState {
  const state: RunnerState = {
    phase: 'READY',
    elapsedMs: 0,
    speed: BASE_SPEED,
    distance: 0,
    score: 0,
    coins: 0,
    baseMultiplier: 1,
    maxMultiplier: 1,
    lane: 0,
    x: 0,
    y: 0,
    vy: 0,
    rollTimer: 0,
    invulnTimer: 0,
    shakeTimer: 0,
    monsterDist: 1.8,
    monsterWarning: true,
    stumbleTimer: 0,
    hoverboardCharges: 1,
    powerups: { jetpack: 0, magnet: 0, sneakers: 0, multiplier: 0, hoverboard: 0 },
    obstacles: [],
    coinsList: [],
    powerupItems: [],
    particles: [],
    nextEntityId: 1,
    nextSpawnZ: 42,
    trackOffset: 0,
    gameOverCause: '',
  };
  for (let i = 0; i < 6; i += 1) {
    spawnTrackChunk(state, 42 + i * 32);
  }
  state.nextSpawnZ = 42 + 6 * 32;
  return state;
}

export function steerLane(state: RunnerState, delta: -1 | 1): void {
  if (state.phase !== 'RUNNING') return;
  state.lane = Math.max(-1, Math.min(1, state.lane + delta)) as LaneIndex;
}

export function triggerJump(state: RunnerState, cb?: RunnerCallbacks): void {
  if (state.phase !== 'RUNNING' || state.powerups.jetpack > 0) return;
  const onSurface = state.y <= 0.05 || Math.abs(state.y - TRAIN_ROOF_Y) <= 0.14;
  if (!onSurface) return;
  state.rollTimer = 0;
  state.vy = state.powerups.sneakers > 0 ? 17.8 : 13.8;
  cb?.onJump?.();
}

export function triggerRoll(state: RunnerState, cb?: RunnerCallbacks): void {
  if (state.phase !== 'RUNNING' || state.powerups.jetpack > 0) return;
  if (state.y > 0.1) state.vy = -24;
  state.rollTimer = 0.62;
  cb?.onRoll?.();
}

export function activateHoverboard(state: RunnerState, cb?: RunnerCallbacks): boolean {
  if (state.phase !== 'RUNNING') return false;
  if (state.powerups.hoverboard > 0 || state.hoverboardCharges <= 0) return false;
  state.hoverboardCharges -= 1;
  state.powerups.hoverboard = 12;
  addRunnerBurst(state, state.x, state.y + 0.4, 0, '#00e5ff', 14);
  cb?.onPowerup?.('HOVERBOARD');
  return true;
}

/** Returns true if the run ended (game over), false if survived via shield/invuln. */
function handleCrash(state: RunnerState, cause: string, cb?: RunnerCallbacks): boolean {
  if (state.invulnTimer > 0) return false;

  if (state.powerups.hoverboard > 0) {
    state.powerups.hoverboard = 0;
    state.invulnTimer = 1.6;
    state.shakeTimer = 0.35;
    state.obstacles = state.obstacles.filter((o) => o.z > 24 || o.z < -4);
    addRunnerBurst(state, state.x, state.y + 1, 0, '#00e5ff', 22);
    cb?.onShieldSave?.();
    return false;
  }

  state.phase = 'OVER';
  state.monsterDist = 0;
  state.shakeTimer = 0.45;
  state.gameOverCause = cause;
  addRunnerBurst(state, state.x, state.y + 1, 0, '#ff2e93', 26);
  cb?.onGameOver?.({
    score: Math.floor(state.score),
    coins: state.coins,
    distance: Math.floor(state.distance),
    maxMultiplier: state.maxMultiplier,
    durationMs: Math.max(500, Math.round(state.elapsedMs)),
    cause,
  });
  return true;
}

/** Returns true if stumble led to monster catch (game over). */
function handleStumble(state: RunnerState, cb?: RunnerCallbacks): boolean {
  if (state.invulnTimer > 0) return false;
  if (state.monsterDist < 2.2) {
    return handleCrash(state, 'Caught by the Track Monster!', cb);
  }
  state.monsterDist = 1.2;
  state.monsterWarning = true;
  state.stumbleTimer = 5.5;
  state.invulnTimer = 0.85;
  state.shakeTimer = 0.22;
  cb?.onStumble?.();
  return false;
}

export function stepRunner(state: RunnerState, rawDt: number, cb?: RunnerCallbacks): void {
  if (state.phase !== 'RUNNING') return;
  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  state.elapsedMs += dt * 1000;

  const targetBaseSpeed = Math.min(MAX_SPEED, BASE_SPEED + state.distance * 0.011);
  state.speed = state.powerups.jetpack > 0 ? Math.max(targetBaseSpeed * 1.45, 44) : targetBaseSpeed;
  const dz = state.speed * dt;
  state.distance += dz * 0.55;
  state.trackOffset = (state.trackOffset + dz) % 6;

  state.baseMultiplier = Math.min(8, 1 + Math.floor(state.distance / 350));
  const activeMult = state.baseMultiplier * (state.powerups.multiplier > 0 ? 2 : 1);
  if (activeMult > state.maxMultiplier) state.maxMultiplier = activeMult;
  state.score += dz * 0.9 * activeMult;

  state.rollTimer = Math.max(0, state.rollTimer - dt);
  state.invulnTimer = Math.max(0, state.invulnTimer - dt);
  state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
  state.powerups.jetpack = Math.max(0, state.powerups.jetpack - dt);
  state.powerups.magnet = Math.max(0, state.powerups.magnet - dt);
  state.powerups.sneakers = Math.max(0, state.powerups.sneakers - dt);
  state.powerups.multiplier = Math.max(0, state.powerups.multiplier - dt);
  state.powerups.hoverboard = Math.max(0, state.powerups.hoverboard - dt);

  if (state.stumbleTimer <= 0 && state.elapsedMs > 4000) {
    state.monsterDist = Math.min(6.5, state.monsterDist + dt * 0.65);
  }
  state.monsterWarning = state.monsterDist < 2.6;
  state.x += (state.lane - state.x) * Math.min(1, dt * 15);

  let floorY = 0;
  for (const obs of state.obstacles) {
    if (obs.lane !== state.lane) continue;
    if (obs.kind === 'TRAIN_RAMP' && obs.z <= 1.2 && obs.z + obs.length >= -1.2) {
      const progress = Math.max(0, Math.min(1, (1.2 - obs.z) / 5.5));
      floorY = Math.max(floorY, progress * TRAIN_ROOF_Y);
    } else if ((obs.kind === 'TRAIN_STATIC' || obs.kind === 'TRAIN_MOVING') && obs.z <= 0.8 && obs.z + obs.length >= -0.8) {
      if (state.y >= TRAIN_ROOF_Y - 0.55) floorY = Math.max(floorY, TRAIN_ROOF_Y);
    }
  }

  if (state.powerups.jetpack > 0) {
    state.y += (JETPACK_Y - state.y) * Math.min(1, dt * 7);
    state.vy = 0;
    if (Math.random() < 0.6) addRunnerBurst(state, state.x, state.y - 0.1, -0.3, '#ffbe0b', 1);
  } else {
    state.vy -= 36 * dt;
    state.y += state.vy * dt;
    if (state.y <= floorY) {
      state.y = floorY;
      state.vy = 0;
    }
  }

  for (const obs of state.obstacles) {
    const moveBoost = obs.kind === 'TRAIN_MOVING' ? dz * 1.48 : dz;
    obs.z -= moveBoost;
    if (obs.hit || state.powerups.jetpack > 0) continue;

    const laneDist = Math.abs(state.x - obs.lane);
    const inZ = obs.z <= 1.0 && obs.z + obs.length >= -0.7;
    if (!inZ || laneDist > 0.56) continue;

    if (obs.kind === 'BARRIER_LOW') {
      if (state.y < 1.05) {
        obs.hit = true;
        if (handleCrash(state, 'Crashed into a rail barrier!', cb)) return;
      }
    } else if (obs.kind === 'BARRIER_HIGH') {
      if (state.rollTimer <= 0 && state.y < 2.2) {
        obs.hit = true;
        if (handleStumble(state, cb)) return;
      }
    } else if (obs.kind === 'TRAIN_RAMP') {
      if (obs.z < -2 && state.y < TRAIN_ROOF_Y - 0.7) {
        obs.hit = true;
        if (handleStumble(state, cb)) return;
      }
    } else if (obs.kind === 'TRAIN_STATIC' || obs.kind === 'TRAIN_MOVING') {
      if (state.y < TRAIN_ROOF_Y - 0.55) {
        obs.hit = true;
        const ended =
          laneDist > 0.36 && obs.z < -0.1
            ? handleStumble(state, cb)
            : handleCrash(state, obs.kind === 'TRAIN_MOVING' ? 'Hit by an oncoming express train!' : 'Slammed into a parked train!', cb);
        if (ended) return;
      }
    }
  }

  const magnetOn = state.powerups.magnet > 0;
  for (const c of state.coinsList) {
    c.z -= dz;
    if (c.collected) continue;
    if (magnetOn && c.z < 18 && c.z > -2) {
      c.x += (state.x - c.x) * Math.min(1, dt * 14);
      c.y += (state.y + 0.9 - c.y) * Math.min(1, dt * 14);
    }
    if (Math.abs(c.z) < 1.5 && Math.abs(c.x - state.x) < 0.72 && Math.abs(c.y - (state.y + 0.9)) < 1.35) {
      c.collected = true;
      state.coins += 1;
      state.score += 15 * activeMult;
      addRunnerBurst(state, c.x, c.y, 0, '#facc15', 5);
      cb?.onCoin?.();
    }
  }

  for (const p of state.powerupItems) {
    p.z -= dz;
    if (p.collected) continue;
    if (Math.abs(p.z) < 1.7 && Math.abs(p.lane - state.x) < 0.72 && Math.abs(p.y - (state.y + 0.9)) < 1.6) {
      p.collected = true;
      if (p.kind === 'JETPACK') {
        state.powerups.jetpack = 7.5;
        spawnAerialJetpackCoins(state);
      } else if (p.kind === 'MAGNET') state.powerups.magnet = 11;
      else if (p.kind === 'SNEAKERS') state.powerups.sneakers = 11;
      else if (p.kind === 'MULTIPLIER') state.powerups.multiplier = 11;
      else if (p.kind === 'HOVERBOARD') state.hoverboardCharges = Math.min(5, state.hoverboardCharges + 1);
      addRunnerBurst(state, p.lane, p.y, 0, '#00e5ff', 14);
      cb?.onPowerup?.(p.kind);
    }
  }

  for (const pt of state.particles) {
    pt.life -= dt;
    pt.x += pt.vx * dt * 0.25;
    pt.y += pt.vy * dt * 0.25;
    pt.vy -= 12 * dt;
  }

  state.obstacles = state.obstacles.filter((o) => o.z + o.length > -12);
  state.coinsList = state.coinsList.filter((c) => !c.collected && c.z > -6);
  state.powerupItems = state.powerupItems.filter((p) => !p.collected && p.z > -6);
  state.particles = state.particles.filter((pt) => pt.life > 0);

  state.nextSpawnZ -= dz;
  while (state.nextSpawnZ < 175) {
    spawnTrackChunk(state, state.nextSpawnZ);
    state.nextSpawnZ += Math.max(24, 34 - state.speed * 0.16);
  }
}
