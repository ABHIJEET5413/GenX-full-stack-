'use client';

import {
  HALL_BOUNDS,
  HALL_SEAT_SLOTS,
  HALL_STATIC_COLLIDERS,
  type HallSeatGeometry,
} from './voice-3d-types';

export type KeyInputState = {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  brisk: boolean;
  orbitLeft: boolean;
  orbitRight: boolean;
};

export type LocalPlayerPhysics = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  turnRate: number;
  speed: number;
};

export type SeatOccupancyInfo = {
  seatIndex: number;
  occupantProfileId: string | null;
  occupantName: string | null;
  locked: boolean;
};

export type ProximityPrompt =
  | { kind: 'STAND'; seatIndex: number; label: string }
  | { kind: 'SIT'; seatIndex: number; label: string; sofaKind: HallSeatGeometry['kind'] }
  | { kind: 'OCCUPIED'; seatIndex: number; label: string; occupantName: string }
  | { kind: 'BOSS_ONLY'; seatIndex: number; label: string; leaderName: string }
  | { kind: 'LOCKED'; seatIndex: number; label: string }
  | null;

const PLAYER_RADIUS = 0.42;
const WALK_SPEED = 2.4;
const BRISK_SPEED = 3.55;
const ACCEL = 12.0;
const DECEL = 14.5;

function normalizeAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

/** Weighty, smooth camera-relative PC character physics with circle-vs-circle & wall collision */
export function stepLocalPlayerPhysics(
  state: LocalPlayerPhysics,
  keys: KeyInputState,
  cameraYaw: number,
  dt: number,
  companionEnabled: boolean,
  truthDareExcludeRadius?: number,
): void {
  const inputZ = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
  const inputX = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

  let wishX = 0;
  let wishZ = 0;
  if (inputX !== 0 || inputZ !== 0) {
    // Camera forward vector projected onto XZ plane
    const fwdX = -Math.sin(cameraYaw);
    const fwdZ = -Math.cos(cameraYaw);
    const rightX = Math.cos(cameraYaw);
    const rightZ = -Math.sin(cameraYaw);
    wishX = fwdX * inputZ + rightX * inputX;
    wishZ = fwdZ * inputZ + rightZ * inputX;
    const len = Math.hypot(wishX, wishZ) || 1;
    wishX /= len;
    wishZ /= len;
  }

  const maxSpeed = keys.brisk ? BRISK_SPEED : WALK_SPEED;
  const targetVx = wishX * maxSpeed;
  const targetVz = wishZ * maxSpeed;
  const rate = inputX !== 0 || inputZ !== 0 ? ACCEL : DECEL;
  const blend = 1 - Math.exp(-rate * dt);

  state.vx += (targetVx - state.vx) * blend;
  state.vz += (targetVz - state.vz) * blend;
  if (Math.hypot(state.vx, state.vz) < 0.03 && inputX === 0 && inputZ === 0) {
    state.vx = 0;
    state.vz = 0;
  }

  state.x += state.vx * dt;
  state.z += state.vz * dt;

  // Perimeter wall boundaries
  state.x = Math.max(HALL_BOUNDS.minX, Math.min(HALL_BOUNDS.maxX, state.x));
  state.z = Math.max(HALL_BOUNDS.minZ, Math.min(HALL_BOUNDS.maxZ, state.z));

  if (truthDareExcludeRadius && truthDareExcludeRadius > 0) {
    // Spectators walk freely around the outer Truth & Dare circle perimeter without clipping seated players
    const dx = state.x - 0;
    const dz = state.z - -0.45;
    const dist = Math.hypot(dx, dz);
    if (dist < truthDareExcludeRadius) {
      const nx = dist > 0.001 ? dx / dist : 0;
      const nz = dist > 0.001 ? dz / dist : 1;
      state.x = nx * truthDareExcludeRadius;
      state.z = -0.45 + nz * truthDareExcludeRadius;
    }
  } else {
    // Furniture & sofa circle colliders in normal penthouse lounge mode
    for (const col of HALL_STATIC_COLLIDERS) {
      if (col.companionOnly && !companionEnabled) continue;
      const dx = state.x - col.x;
      const dz = state.z - col.z;
      const minDist = col.radius + PLAYER_RADIUS;
      const dist = Math.hypot(dx, dz);
      if (dist < minDist && dist > 0.0001) {
        const push = minDist - dist;
        state.x += (dx / dist) * push;
        state.z += (dz / dist) * push;
      }
    }
  }

  // Re-clamp inside hall bounds after pushout
  state.x = Math.max(HALL_BOUNDS.minX, Math.min(HALL_BOUNDS.maxX, state.x));
  state.z = Math.max(HALL_BOUNDS.minZ, Math.min(HALL_BOUNDS.maxZ, state.z));
  state.y = 0;

  state.speed = Math.hypot(state.vx, state.vz);
  if (state.speed > 0.12) {
    const desiredYaw = Math.atan2(state.vx, state.vz);
    const diff = normalizeAngle(desiredYaw - state.yaw);
    const turnStep = diff * (1 - Math.exp(-10.5 * dt));
    state.yaw = normalizeAngle(state.yaw + turnStep);
    state.turnRate = turnStep / Math.max(0.001, dt);
  } else {
    state.turnRate *= Math.exp(-10 * dt);
  }
}

/** Computes the exact stand-up spot right in front of a sofa so avatar never overlaps furniture */
export function getStandPositionForSeat(seatIndex: number): { x: number; y: number; z: number; yaw: number } {
  const slot = HALL_SEAT_SLOTS.find((s) => s.seatIndex === seatIndex);
  if (!slot) return { x: 0, y: 0, z: 3.4, yaw: Math.PI };
  return {
    x: slot.x + Math.sin(slot.yaw) * slot.standOffsetDist,
    y: slot.y,
    z: slot.z + Math.cos(slot.yaw) * slot.standOffsetDist,
    yaw: slot.yaw,
  };
}

/** Finds closest interactable sofa prompt for the local player */
export function detectNearbySeatPrompt(opts: {
  x: number;
  z: number;
  mySeatIndex: number | null;
  isLeader: boolean;
  leaderName: string;
  companionEnabled: boolean;
  seatMap: Map<number, SeatOccupancyInfo>;
}): ProximityPrompt {
  if (opts.mySeatIndex !== null) {
    const slot = HALL_SEAT_SLOTS.find((s) => s.seatIndex === opts.mySeatIndex);
    return { kind: 'STAND', seatIndex: opts.mySeatIndex, label: slot?.label ?? `Sofa ${opts.mySeatIndex}` };
  }

  let bestSlot: HallSeatGeometry | null = null;
  let bestDist = Infinity;
  for (const slot of HALL_SEAT_SLOTS) {
    if (slot.kind === 'COMPANION' && !opts.companionEnabled) continue;
    const d = Math.hypot(opts.x - slot.x, opts.z - slot.z);
    if (d <= slot.interactRadius && d < bestDist) {
      bestDist = d;
      bestSlot = slot;
    }
  }
  if (!bestSlot) return null;

  const occ = opts.seatMap.get(bestSlot.seatIndex);
  if (occ?.occupantProfileId) {
    return {
      kind: 'OCCUPIED',
      seatIndex: bestSlot.seatIndex,
      label: bestSlot.label,
      occupantName: occ.occupantName ?? 'Player',
    };
  }
  if (occ?.locked) {
    return { kind: 'LOCKED', seatIndex: bestSlot.seatIndex, label: bestSlot.label };
  }
  if (bestSlot.kind === 'BOSS' && !opts.isLeader) {
    return { kind: 'BOSS_ONLY', seatIndex: 0, label: bestSlot.label, leaderName: opts.leaderName };
  }
  if (bestSlot.kind === 'COMPANION' && opts.isLeader) {
    return { kind: 'BOSS_ONLY', seatIndex: 100, label: 'Guest Companion Seat', leaderName: 'Guests' };
  }
  return { kind: 'SIT', seatIndex: bestSlot.seatIndex, label: bestSlot.label, sofaKind: bestSlot.kind };
}
