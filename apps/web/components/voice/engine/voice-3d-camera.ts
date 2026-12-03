'use client';

import * as THREE from 'three';
import type { KeyInputState, LocalPlayerPhysics, SeatOccupancyInfo } from './voice-3d-controller';
import type { SeatVisualState, SolarisHallRefs } from './voice-3d-hall';
import type { Voice3DAvatarRoster } from './voice-3d-scene-roster';
import type { Voice3DSoundEngine } from './voice-3d-sound';
import { HALL_BOUNDS, HALL_SEAT_SLOTS } from './voice-3d-types';

export type EntryStepState = {
  entryElapsed: number;
  entryDone: boolean;
  doorOpenedSfx: boolean;
  doorClosedSfx: boolean;
};

export function stepDoorEntryCinematic(opts: {
  dt: number;
  state: EntryStepState;
  hall: SolarisHallRefs;
  sound: Voice3DSoundEngine;
  localPhys: LocalPlayerPhysics;
  camera: THREE.PerspectiveCamera;
  camPosCurrent: THREE.Vector3;
  camLookCurrent: THREE.Vector3;
  onProgress?: ((phase: 'APPROACH' | 'DOORS_OPEN' | 'ENTER' | 'PLAYING', progress: number) => void) | undefined;
}): void {
  const { dt, state, hall, sound, localPhys, camera, camPosCurrent, camLookCurrent, onProgress } = opts;
  state.entryElapsed += dt;
  const t = state.entryElapsed;
  const doorOpenAngle =
    t < 0.9 ? 0 : t < 1.9 ? ((t - 0.9) / 1.0) * 1.42 : t < 3.1 ? 1.42 : t < 4.0 ? (1 - (t - 3.1) / 0.9) * 1.42 : 0;

  if (t >= 0.92 && !state.doorOpenedSfx) { state.doorOpenedSfx = true; sound.playDoorOpen(); }
  if (t >= 3.65 && !state.doorClosedSfx) { state.doorClosedSfx = true; sound.playDoorClose(); }

  hall.leftDoorPivot.rotation.y = doorOpenAngle;
  hall.rightDoorPivot.rotation.y = -doorOpenAngle;
  hall.doorSpillLight.intensity = (doorOpenAngle / 1.42) * 8.5;

  const walkFrac = Math.min(1, t / 3.4);
  const smoothZ = HALL_BOUNDS.foyerStartZ + (HALL_BOUNDS.entryStopZ - HALL_BOUNDS.foyerStartZ) * walkFrac;
  const prevZ = localPhys.z;
  localPhys.x = 0; localPhys.y = 0; localPhys.z = smoothZ; localPhys.yaw = Math.PI;
  localPhys.speed = walkFrac < 0.99 ? Math.abs(smoothZ - prevZ) / Math.max(0.001, dt) : 0;

  const desiredCam = new THREE.Vector3(
    Math.sin(t * 0.45) * 0.42 * (1 - Math.min(1, t / 4.2)),
    1.62 + Math.min(1, t / 4.2) * 0.18,
    smoothZ + 2.75 + Math.min(1, t / 4.2) * 0.45,
  );
  const desiredLook = new THREE.Vector3(0, 1.54, smoothZ - 4.8);
  camPosCurrent.lerp(desiredCam, 1 - Math.exp(-dt * 4.5));
  camLookCurrent.lerp(desiredLook, 1 - Math.exp(-dt * 5.0));
  camera.position.copy(camPosCurrent);
  camera.lookAt(camLookCurrent);

  const phase = t < 0.95 ? 'APPROACH' : t < 2.1 ? 'DOORS_OPEN' : t < 4.15 ? 'ENTER' : 'PLAYING';
  onProgress?.(phase, Math.min(1, t / 4.2));
  if (t >= 4.2) { state.entryDone = true; localPhys.speed = 0; sound.startAmbience(); }
}

export function stepThirdPersonOrbitCamera(opts: {
  dt: number;
  localPhys: LocalPlayerPhysics;
  mySeatIndex: number | null;
  camYaw: number;
  camPitch: number;
  camDist: number;
  camera: THREE.PerspectiveCamera;
  camPosCurrent: THREE.Vector3;
  camLookCurrent: THREE.Vector3;
}): void {
  const { dt, localPhys, mySeatIndex, camYaw, camPitch, camDist, camera, camPosCurrent, camLookCurrent } = opts;
  const anchorY = localPhys.y + (mySeatIndex !== null ? 1.24 : 1.48);
  const horiz = Math.cos(camPitch) * camDist;
  const desiredX = Math.max(-8.8, Math.min(8.8, localPhys.x + Math.sin(camYaw) * horiz));
  const desiredY = Math.max(1.25, Math.min(4.8, anchorY + Math.sin(camPitch) * camDist));
  const desiredZ = Math.max(-8.2, Math.min(6.95, localPhys.z + Math.cos(camYaw) * horiz));
  // Aim across the lounge ahead of the player so panoramic skyline, sofas & upper mezzanine fill the frame
  const lookAhead = mySeatIndex !== null ? 1.8 : 3.2;
  const lookX = localPhys.x - Math.sin(camYaw) * lookAhead;
  const lookZ = localPhys.z - Math.cos(camYaw) * lookAhead;
  const lookY = mySeatIndex !== null ? 1.38 : 1.54;
  camPosCurrent.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), 1 - Math.exp(-dt * 8.5));
  camLookCurrent.lerp(new THREE.Vector3(lookX, lookY, lookZ), 1 - Math.exp(-dt * 11));
  camera.position.copy(camPosCurrent);
  camera.lookAt(camLookCurrent);
}

/** Cinematic elevated 3/4 orbit camera framing the circular Truth & Dare table, bottle & skyline */
export function stepTruthDareTableCamera(opts: {
  dt: number;
  camYaw: number;
  camPitch: number;
  camDist: number;
  tableRadius: number;
  camera: THREE.PerspectiveCamera;
  camPosCurrent: THREE.Vector3;
  camLookCurrent: THREE.Vector3;
}): void {
  const { dt, camYaw, camPitch, camDist, tableRadius, camera, camPosCurrent, camLookCurrent } = opts;
  const dist = Math.max(tableRadius + 2.6, Math.min(7.2, camDist + 1.25));
  const pitch = Math.max(0.24, Math.min(0.68, camPitch + 0.24));
  const cx = 0;
  const cz = -0.45;
  const horiz = Math.cos(pitch) * dist;
  const desiredX = Math.max(-8.2, Math.min(8.2, cx + Math.sin(camYaw) * horiz));
  const desiredY = Math.max(2.0, Math.min(4.7, 1.15 + Math.sin(pitch) * dist));
  const desiredZ = Math.max(-7.2, Math.min(6.8, cz + Math.cos(camYaw) * horiz));
  camPosCurrent.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), 1 - Math.exp(-dt * 6.5));
  camLookCurrent.lerp(new THREE.Vector3(cx, 0.96, cz), 1 - Math.exp(-dt * 9.0));
  camera.position.copy(camPosCurrent);
  camera.lookAt(camLookCurrent);
}

export function computeSeatVisualStates(opts: {
  entryDone: boolean;
  localPhys: LocalPlayerPhysics;
  mySeatIndex: number | null;
  seatOccupancy: Map<number, SeatOccupancyInfo>;
}): Map<number, SeatVisualState> {
  const seatStates = new Map<number, SeatVisualState>();
  for (const slot of HALL_SEAT_SLOTS) {
    const occ = opts.seatOccupancy.get(slot.seatIndex);
    if (opts.mySeatIndex === slot.seatIndex) seatStates.set(slot.seatIndex, 'MINE');
    else if (occ?.occupantProfileId) seatStates.set(slot.seatIndex, 'OCCUPIED');
    else if (occ?.locked) seatStates.set(slot.seatIndex, 'LOCKED');
    else if (opts.entryDone && opts.mySeatIndex === null && Math.hypot(opts.localPhys.x - slot.x, opts.localPhys.z - slot.z) <= slot.interactRadius) {
      seatStates.set(slot.seatIndex, 'PROXIMITY');
    } else seatStates.set(slot.seatIndex, 'OPEN');
  }
  return seatStates;
}

export function applyKeyToInput(keys: KeyInputState, e: KeyboardEvent, pressed: boolean): void {
  const k = e.key.toLowerCase();
  if (k === 'w' || e.key === 'ArrowUp') keys.forward = pressed;
  if (k === 's' || e.key === 'ArrowDown') keys.backward = pressed;
  if (k === 'a' || e.key === 'ArrowLeft') keys.left = pressed;
  if (k === 'd' || e.key === 'ArrowRight') keys.right = pressed;
  if (e.key === 'Shift') keys.brisk = pressed;
  if (k === 'q') keys.orbitLeft = pressed;
  if (k === 'e' && (!pressed || e.altKey)) keys.orbitRight = pressed;
}

export function raycastHallInteraction(opts: {
  clientX: number;
  clientY: number;
  dom: HTMLElement;
  camera: THREE.PerspectiveCamera;
  roster: Voice3DAvatarRoster;
  hall: SolarisHallRefs;
  companionEnabled: boolean;
  onClickAvatar?: ((profileId: string) => void) | undefined;
  onClickSeat?: ((seatIndex: number) => void) | undefined;
}): void {
  const rect = opts.dom.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((opts.clientX - rect.left) / rect.width) * 2 - 1,
    -((opts.clientY - rect.top) / rect.height) * 2 + 1,
  );
  const ray = new THREE.Raycaster();
  ray.setFromCamera(ndc, opts.camera);
  const pid = opts.roster.pickAvatar(ray);
  if (pid) { opts.onClickAvatar?.(pid); return; }
  const seatHits = ray.intersectObjects([...opts.hall.seatClickMeshes.keys()], false);
  if (seatHits.length > 0) {
    const sIdx = opts.hall.seatClickMeshes.get(seatHits[0]!.object);
    if (sIdx !== undefined && (sIdx !== 100 || opts.companionEnabled)) opts.onClickSeat?.(sIdx);
  }
}
