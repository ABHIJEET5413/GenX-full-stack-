import { JETPACK_Y, TRAIN_ROOF_Y, type LaneIndex, type PowerupKind, type RunnerState } from './runner-types';

const LANES: readonly LaneIndex[] = [-1, 0, 1];
const TRAIN_PALETTE = [
  { color: '#2563eb', accent: '#38bdf8' },
  { color: '#db2777', accent: '#f472b6' },
  { color: '#7c3aed', accent: '#a78bfa' },
  { color: '#059669', accent: '#34d399' },
  { color: '#ea580c', accent: '#fbbf24' },
];

export function nextRunnerEntityId(state: RunnerState): number {
  const id = state.nextEntityId;
  state.nextEntityId += 1;
  return id;
}

export function addRunnerBurst(state: RunnerState, x: number, y: number, z: number, color: string, count: number): void {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const mag = 2.5 + Math.random() * 4.5;
    state.particles.push({
      x,
      y,
      z,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag + 2.2,
      life: 0.45,
      maxLife: 0.45,
      color,
      size: 4 + Math.random() * 4,
    });
  }
}

export function spawnCoinLine(
  state: RunnerState,
  lane: LaneIndex,
  startZ: number,
  count: number,
  y = 0.85,
  arc = false,
): void {
  for (let i = 0; i < count; i += 1) {
    const lift = arc ? Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 2.1 : 0;
    state.coinsList.push({
      id: nextRunnerEntityId(state),
      lane,
      x: lane,
      y: y + lift,
      z: startZ + i * 3.1,
      collected: false,
    });
  }
}

export function spawnAerialJetpackCoins(state: RunnerState): void {
  for (let seg = 0; seg < 6; seg += 1) {
    const lane = LANES[seg % 3] ?? 0;
    spawnCoinLine(state, lane, 26 + seg * 20, 6, JETPACK_Y + 0.4, false);
  }
}

export function spawnTrackChunk(state: RunnerState, zStart: number): void {
  const freeLane = LANES[Math.floor(Math.random() * 3)] ?? 0;
  for (const lane of LANES) {
    if (lane === freeLane) {
      if (Math.random() < 0.75) {
        spawnCoinLine(state, lane, zStart - 3, 5, 0.85, Math.random() < 0.3);
      } else {
        state.obstacles.push({
          id: nextRunnerEntityId(state),
          kind: 'BARRIER_LOW',
          lane,
          z: zStart + 4,
          length: 1.5,
          height: 1.25,
          color: '#ef4444',
          accent: '#f8fafc',
          hit: false,
        });
        spawnCoinLine(state, lane, zStart - 2, 5, 1.0, true);
      }
      continue;
    }

    const roll = Math.random();
    const pal = TRAIN_PALETTE[Math.floor(Math.random() * TRAIN_PALETTE.length)] ?? TRAIN_PALETTE[0]!;
    if (roll < 0.34) {
      state.obstacles.push({
        id: nextRunnerEntityId(state),
        kind: 'TRAIN_STATIC',
        lane,
        z: zStart,
        length: 18,
        height: TRAIN_ROOF_Y,
        color: pal.color,
        accent: pal.accent,
        hit: false,
      });
      if (Math.random() < 0.5) spawnCoinLine(state, lane, zStart + 1, 5, TRAIN_ROOF_Y + 0.85, false);
    } else if (roll < 0.54) {
      state.obstacles.push({
        id: nextRunnerEntityId(state),
        kind: 'TRAIN_RAMP',
        lane,
        z: zStart,
        length: 20,
        height: TRAIN_ROOF_Y,
        color: pal.color,
        accent: '#facc15',
        hit: false,
      });
      spawnCoinLine(state, lane, zStart + 5, 5, TRAIN_ROOF_Y + 0.85, false);
    } else if (roll < 0.72) {
      state.obstacles.push({
        id: nextRunnerEntityId(state),
        kind: 'TRAIN_MOVING',
        lane,
        z: zStart + 14,
        length: 17,
        height: TRAIN_ROOF_Y,
        color: '#0ea5e9',
        accent: '#f43f5e',
        hit: false,
      });
    } else if (roll < 0.86) {
      state.obstacles.push({
        id: nextRunnerEntityId(state),
        kind: 'BARRIER_HIGH',
        lane,
        z: zStart + 4,
        length: 1.4,
        height: 2.3,
        color: '#f59e0b',
        accent: '#0f172a',
        hit: false,
      });
      spawnCoinLine(state, lane, zStart, 4, 0.6, false);
    } else {
      state.obstacles.push({
        id: nextRunnerEntityId(state),
        kind: 'BARRIER_LOW',
        lane,
        z: zStart + 4,
        length: 1.4,
        height: 1.25,
        color: '#ef4444',
        accent: '#ffffff',
        hit: false,
      });
    }
  }

  if (Math.random() < 0.28) {
    const kinds: PowerupKind[] = ['JETPACK', 'MAGNET', 'SNEAKERS', 'MULTIPLIER', 'HOVERBOARD'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)] ?? 'MAGNET';
    state.powerupItems.push({
      id: nextRunnerEntityId(state),
      kind,
      lane: freeLane,
      y: 1.15,
      z: zStart + 12,
      collected: false,
    });
  }
}
