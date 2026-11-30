import {
  JETPACK_Y,
  LANE_WIDTH,
  TRAIN_ROOF_Y,
  type LaneIndex,
  type PowerupKind,
  type RunnerState,
  type TrainVariant,
} from './runner-types';

const LANES: LaneIndex[] = [-1, 0, 1];
const POWERUP_POOL: PowerupKind[] = ['JETPACK', 'MAGNET', 'SNEAKERS', 'MULTIPLIER', 'HOVERBOARD'];
const TRAIN_VARIANTS: TrainVariant[] = ['COMMUTER', 'FREIGHT', 'BULLET'];

export function queueRunnerBurst(state: RunnerState, x: number, y: number, z: number, color: number, count: number): void {
  if (state.burstQueue.length > 24) state.burstQueue.shift();
  state.burstQueue.push({ id: state.nextEntityId++, x, y, z, color, count });
}

export function spawnCoinLine(
  state: RunnerState,
  lane: LaneIndex,
  startZ: number,
  count: number,
  spacing: number,
  baseY: number,
  arcHeight = 0,
): void {
  for (let i = 0; i < count; i += 1) {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const y = baseY + Math.sin(t * Math.PI) * arcHeight;
    state.coinsList.push({
      id: state.nextEntityId++,
      lane,
      x: lane * LANE_WIDTH,
      y,
      z: startZ + i * spacing,
      collected: false,
    });
  }
}

export function spawnAerialJetpackCoins(state: RunnerState): void {
  for (let i = 0; i < 34; i += 1) {
    const laneIdx = (Math.floor(i / 5) % 3) - 1;
    const lane = laneIdx as LaneIndex;
    state.coinsList.push({
      id: state.nextEntityId++,
      lane,
      x: lane * LANE_WIDTH,
      y: JETPACK_Y + 0.5,
      z: 22 + i * 5.2,
      collected: false,
    });
  }
}

function pickTrainVariant(isMoving: boolean): TrainVariant {
  if (isMoving) return Math.random() < 0.65 ? 'BULLET' : 'COMMUTER';
  return TRAIN_VARIANTS[Math.floor(Math.random() * TRAIN_VARIANTS.length)] ?? 'COMMUTER';
}

/**
 * Guaranteed-fair chunk generator:
 * At least one lane is ALWAYS passable (completely clear, climbable ramp onto roof,
 * jumpable low barrier, or rollable high barrier), preventing impossible walls.
 */
export function spawnTrackChunk(state: RunnerState, baseZ: number): void {
  const difficulty = Math.min(1, state.distance / 1400);
  const openLane = LANES[Math.floor(Math.random() * LANES.length)] ?? 0;
  const otherLanes = LANES.filter((l) => l !== openLane);

  const roll = Math.random();
  if (roll < 0.34) {
    // Pattern A: Two parallel trains, one with a climbable ramp + golden rooftop coin line
    const rampLane = otherLanes[0] ?? -1;
    const trainLen = 19 + Math.floor(Math.random() * 6);
    state.obstacles.push({
      id: state.nextEntityId++,
      kind: 'TRAIN_RAMP',
      variant: 'FREIGHT',
      lane: rampLane,
      z: baseZ,
      length: trainLen,
      height: TRAIN_ROOF_Y,
      speed: 0,
      paletteIndex: Math.floor(Math.random() * 4),
    });
    // Enticing coins climbing up the ramp and running along the roof!
    spawnCoinLine(state, rampLane, baseZ - 4.2, 3, 1.8, 1.4, 1.4);
    spawnCoinLine(state, rampLane, baseZ + 2.5, 6, 2.7, TRAIN_ROOF_Y + 1.05, 0);

    const sideLane = otherLanes[1] ?? 1;
    const moving = Math.random() < 0.35 + difficulty * 0.35;
    state.obstacles.push({
      id: state.nextEntityId++,
      kind: moving ? 'TRAIN_MOVING' : 'TRAIN_STATIC',
      variant: pickTrainVariant(moving),
      lane: sideLane,
      z: baseZ + (moving ? 16 : 3),
      length: 18,
      height: TRAIN_ROOF_Y,
      speed: moving ? 13 + difficulty * 9 : 0,
      paletteIndex: Math.floor(Math.random() * 4),
    });

    // Clear lane gets a jumpable low barrier with coin arc OR clean coin line
    if (Math.random() < 0.5) {
      state.obstacles.push({
        id: state.nextEntityId++,
        kind: 'BARRIER_LOW',
        variant: 'COMMUTER',
        lane: openLane,
        z: baseZ + 7,
        length: 1.4,
        height: 1.25,
        speed: 0,
        paletteIndex: 0,
      });
      spawnCoinLine(state, openLane, baseZ + 2.8, 5, 2.1, 1.15, 2.2);
    } else {
      spawnCoinLine(state, openLane, baseZ + 1, 6, 2.6, 1.05, 0);
    }
  } else if (roll < 0.68) {
    // Pattern B: Mixed high/low barriers across 2 lanes + static/moving express train
    const trainLane = otherLanes[0] ?? 1;
    const moving = Math.random() < 0.45 + difficulty * 0.25;
    state.obstacles.push({
      id: state.nextEntityId++,
      kind: moving ? 'TRAIN_MOVING' : 'TRAIN_STATIC',
      variant: pickTrainVariant(moving),
      lane: trainLane,
      z: baseZ + (moving ? 14 : 2),
      length: 18,
      height: TRAIN_ROOF_Y,
      speed: moving ? 12 + difficulty * 8 : 0,
      paletteIndex: Math.floor(Math.random() * 4),
    });

    const barrierLane = otherLanes[1] ?? -1;
    const isHigh = Math.random() < 0.52;
    state.obstacles.push({
      id: state.nextEntityId++,
      kind: isHigh ? 'BARRIER_HIGH' : 'BARRIER_LOW',
      variant: 'COMMUTER',
      lane: barrierLane,
      z: baseZ + 4,
      length: 1.5,
      height: isHigh ? 2.65 : 1.25,
      speed: 0,
      paletteIndex: 1,
    });
    spawnCoinLine(
      state,
      barrierLane,
      baseZ + 0.5,
      5,
      2.2,
      isHigh ? 0.72 : 1.15,
      isHigh ? 0 : 2.1,
    );
    spawnCoinLine(state, openLane, baseZ + 4, 5, 2.5, 1.05, 0);
  } else {
    // Pattern C: Slalom triple-lane barriers (never blocking all 3 unconditionally)
    const lowLane = otherLanes[0] ?? -1;
    const highLane = otherLanes[1] ?? 1;
    state.obstacles.push({
      id: state.nextEntityId++,
      kind: 'BARRIER_LOW',
      variant: 'COMMUTER',
      lane: lowLane,
      z: baseZ + 2,
      length: 1.4,
      height: 1.25,
      speed: 0,
      paletteIndex: 0,
    });
    state.obstacles.push({
      id: state.nextEntityId++,
      kind: 'BARRIER_HIGH',
      variant: 'COMMUTER',
      lane: highLane,
      z: baseZ + 11,
      length: 1.5,
      height: 2.65,
      speed: 0,
      paletteIndex: 2,
    });
    spawnCoinLine(state, lowLane, baseZ - 1.5, 5, 2.0, 1.15, 2.2);
    spawnCoinLine(state, openLane, baseZ + 3, 6, 2.5, 1.05, 0);
  }

  // Spawn power-ups regularly so runs feel exciting and dynamic
  if (Math.random() < 0.36) {
    const kind = POWERUP_POOL[Math.floor(Math.random() * POWERUP_POOL.length)] ?? 'MAGNET';
    const onRoof = roll < 0.34 && Math.random() < 0.45;
    const pLane = onRoof ? (otherLanes[0] ?? openLane) : openLane;
    state.powerupItems.push({
      id: state.nextEntityId++,
      kind,
      lane: pLane,
      y: onRoof ? TRAIN_ROOF_Y + 1.3 : 1.25,
      z: baseZ + (onRoof ? 11 : 18),
      collected: false,
    });
  }
}
