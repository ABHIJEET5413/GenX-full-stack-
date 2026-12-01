'use client';

import type * as THREE from 'three';
import type { AvatarEmoteId } from './voice-3d-types';
import type { HumanAvatarRig } from './voice-3d-avatar';

export type AvatarUpdateParams = {
  dt: number;
  elapsed: number;
  moveSpeed: number;
  turnRate: number;
  seated: boolean;
  seatHeight?: number;
  speaking: boolean;
  hasPartnerBond: boolean;
  onFootstep?: ((brisk: boolean) => void) | undefined;
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * Math.min(1, Math.max(0, t));

export function triggerAvatarEmote(rig: HumanAvatarRig, emote: AvatarEmoteId): void {
  rig.emoteId = emote;
  rig.emoteTimer = 2.1;
}

/** Updates weighted procedural skeletal animation (anti-slide stride, sit/stand blend, speaking, blink, emotes) */
export function updateHumanAvatarRig(rig: HumanAvatarRig, p: AvatarUpdateParams): void {
  const { dt, elapsed, moveSpeed, turnRate, seated, speaking, hasPartnerBond, onFootstep } = p;
  const smooth = 1 - Math.exp(-dt * 11);

  const targetSit = seated ? 1 : 0;
  rig.sitBlend = lerp(rig.sitBlend, targetSit, 1 - Math.exp(-dt * 7.5));
  const standFactor = 1 - rig.sitBlend;

  // Anti-slide stride phase strictly linked to horizontal displacement
  const STRIDE_LENGTH = 1.22;
  const walkBlend = Math.min(1, moveSpeed / 2.2) * standFactor;
  if (walkBlend > 0.02) {
    rig.stridePhase += ((moveSpeed * dt) / STRIDE_LENGTH) * Math.PI * 2;
    const stepSide = Math.sin(rig.stridePhase) >= 0 ? 1 : -1;
    if (rig.lastStepSide !== 0 && stepSide !== rig.lastStepSide && onFootstep) {
      onFootstep(moveSpeed > 2.7);
    }
    rig.lastStepSide = stepSide;
  } else {
    rig.lastStepSide = 0;
  }

  const s = Math.sin(rig.stridePhase);
  const c = Math.cos(rig.stridePhase);
  const breath = Math.sin(elapsed * 2.1) * 0.012;

  const walkBob = Math.abs(s) * 0.042 * walkBlend;
  const sitHipY = (p.seatHeight ?? 0.5) + 0.16;
  rig.hips.position.y = lerp(rig.baseHipY + walkBob + breath * 0.4, sitHipY, rig.sitBlend);
  rig.hips.position.z = lerp(0, 0.08, rig.sitBlend);
  rig.hips.rotation.y = lerp(rig.hips.rotation.y, s * 0.08 * walkBlend, smooth);
  rig.hips.rotation.z = lerp(rig.hips.rotation.z, -turnRate * 0.045 * standFactor, smooth);

  const legSwing = s * 0.56 * walkBlend;
  const leftKneeWalk = Math.max(0, -c) * 0.72 * walkBlend;
  const rightKneeWalk = Math.max(0, c) * 0.72 * walkBlend;

  rig.leftHip.rotation.x = lerp(rig.leftHip.rotation.x, lerp(legSwing, -1.46, rig.sitBlend), smooth);
  rig.rightHip.rotation.x = lerp(rig.rightHip.rotation.x, lerp(-legSwing, -1.46, rig.sitBlend), smooth);
  rig.leftHip.rotation.z = lerp(rig.leftHip.rotation.z, lerp(0, -0.08, rig.sitBlend), smooth);
  rig.rightHip.rotation.z = lerp(rig.rightHip.rotation.z, lerp(0, 0.08, rig.sitBlend), smooth);
  rig.leftShin.rotation.x = lerp(rig.leftShin.rotation.x, lerp(leftKneeWalk, 1.44, rig.sitBlend), smooth);
  rig.rightShin.rotation.x = lerp(rig.rightShin.rotation.x, lerp(rightKneeWalk, 1.44, rig.sitBlend), smooth);

  let targetSpineX = lerp(0.03 * walkBlend, -0.06, rig.sitBlend) + breath;
  const targetSpineY = -s * 0.12 * walkBlend;

  let lShX = lerp(-legSwing * 0.65, -0.45, rig.sitBlend);
  let rShX = lerp(legSwing * 0.65, -0.45, rig.sitBlend);
  let lShZ = lerp(0.08, 0.16, rig.sitBlend);
  let rShZ = lerp(-0.08, -0.16, rig.sitBlend);
  let lForeX = lerp(-0.18 - Math.max(0, s) * 0.25 * walkBlend, -0.68, rig.sitBlend);
  let rForeX = lerp(-0.18 - Math.max(0, -s) * 0.25 * walkBlend, -0.68, rig.sitBlend);

  if (rig.emoteId && rig.emoteTimer > 0) {
    rig.emoteTimer = Math.max(0, rig.emoteTimer - dt);
    const wave = Math.sin(elapsed * 11);
    if (rig.emoteId === 'WAVE') {
      rShX = -2.45;
      rShZ = -0.38 + wave * 0.22;
      rForeX = -0.55 + wave * 0.2;
    } else if (rig.emoteId === 'CLAP') {
      const clap = Math.abs(Math.sin(elapsed * 9.5));
      lShX = -0.95;
      rShX = -0.95;
      lShZ = -0.25 + clap * 0.22;
      rShZ = 0.25 - clap * 0.22;
      lForeX = -0.9;
      rForeX = -0.9;
    } else if (rig.emoteId === 'CHEER') {
      lShX = -2.75 + wave * 0.12;
      rShX = -2.75 - wave * 0.12;
      lShZ = 0.32;
      rShZ = -0.32;
    } else if (rig.emoteId === 'BOW') {
      targetSpineX = 0.42;
      rShX = -0.65;
      rForeX = -1.1;
    } else if (rig.emoteId === 'HEART') {
      lShX = -2.3;
      rShX = -2.3;
      lShZ = -0.36;
      rShZ = 0.36;
      lForeX = -1.1;
      rForeX = -1.1;
    }
    if (rig.emoteTimer === 0) rig.emoteId = null;
  } else if (speaking) {
    rForeX -= Math.abs(Math.sin(elapsed * 4.2)) * 0.22;
  }

  rig.spine.rotation.x = lerp(rig.spine.rotation.x, targetSpineX, smooth);
  rig.spine.rotation.y = lerp(rig.spine.rotation.y, targetSpineY, smooth);
  rig.leftShoulder.rotation.x = lerp(rig.leftShoulder.rotation.x, lShX, smooth);
  rig.rightShoulder.rotation.x = lerp(rig.rightShoulder.rotation.x, rShX, smooth);
  rig.leftShoulder.rotation.z = lerp(rig.leftShoulder.rotation.z, lShZ, smooth);
  rig.rightShoulder.rotation.z = lerp(rig.rightShoulder.rotation.z, rShZ, smooth);
  rig.leftForearm.rotation.x = lerp(rig.leftForearm.rotation.x, lForeX, smooth);
  rig.rightForearm.rotation.x = lerp(rig.rightForearm.rotation.x, rForeX, smooth);

  const headNod = speaking ? Math.sin(elapsed * 6.5) * 0.055 : Math.sin(elapsed * 0.9) * 0.025;
  const headYaw = Math.sin(elapsed * 0.55) * 0.06 * (1 - walkBlend);
  rig.head.rotation.x = lerp(rig.head.rotation.x, headNod, smooth);
  rig.head.rotation.y = lerp(rig.head.rotation.y, headYaw, smooth);
  const mouthOpen = speaking ? 1.0 + Math.abs(Math.sin(elapsed * 14)) * 1.15 : 1.0;
  rig.mouth.scale.x = lerp(rig.mouth.scale.x, mouthOpen, 0.35);

  rig.blinkTimer -= dt;
  if (rig.blinkTimer <= 0) rig.blinkTimer = 2.8 + Math.random() * 2.4;
  const blinkScale = rig.blinkTimer < 0.14 ? 1.15 : 0.16;
  rig.leftEyelid.scale.y = lerp(rig.leftEyelid.scale.y, blinkScale, 0.45);
  rig.rightEyelid.scale.y = lerp(rig.rightEyelid.scale.y, blinkScale, 0.45);

  const ringMat = rig.speakRing.material as THREE.MeshBasicMaterial;
  ringMat.opacity = lerp(ringMat.opacity, speaking ? 0.58 + Math.sin(elapsed * 8) * 0.24 : 0.0, smooth);
  const ringPulse = speaking ? 1 + Math.sin(elapsed * 6) * 0.08 : 1;
  rig.speakRing.scale.set(ringPulse, ringPulse, 1);

  const haloMat = rig.bondHalo.material as THREE.MeshBasicMaterial;
  haloMat.opacity = lerp(haloMat.opacity, hasPartnerBond ? 0.48 + Math.sin(elapsed * 3) * 0.14 : 0, smooth);
}
