'use client';

import * as THREE from 'three';
import type { AvatarEmoteId } from './voice-3d-types';
import type { AvatarAnimKey, HumanAvatarRig } from './voice-3d-avatar';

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
  rig.emoteTimer = emote === 'CHEER' ? 2.8 : 2.3;
}

function transitionAnim(rig: HumanAvatarRig, nextKey: AvatarAnimKey, fadeSec = 0.26): void {
  if (rig.activeAnim === nextKey) return;
  const nextAct = rig.actions[nextKey];
  if (!nextAct) return;
  const prevAct = rig.activeAnim ? rig.actions[rig.activeAnim] : undefined;
  nextAct.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
  if (prevAct && prevAct !== nextAct) {
    prevAct.crossFadeTo(nextAct, fadeSec, false);
  }
  rig.activeAnim = nextKey;
}

/**
 * Steps skeletal motion-capture playback, speed-matched anti-slide locomotion,
 * smooth sit/stand seating alignment, talking gestures, emotes & speaking floor aura.
 */
export function updateHumanAvatarRig(rig: HumanAvatarRig, p: AvatarUpdateParams): void {
  const { dt, elapsed, moveSpeed, turnRate, seated, speaking, hasPartnerBond, onFootstep } = p;
  const smooth = 1 - Math.exp(-dt * 9.5);

  const targetSit = seated ? 1 : 0;
  rig.sitBlend = lerp(rig.sitBlend, targetSit, 1 - Math.exp(-dt * 6.5));
  const standFactor = 1 - rig.sitBlend;

  // Anti-slide footstep cadence strictly synchronized to horizontal velocity
  const STRIDE_LENGTH = 1.24;
  const walkBlend = Math.min(1, moveSpeed / 1.9) * standFactor;
  if (walkBlend > 0.08) {
    rig.stridePhase += ((moveSpeed * dt) / STRIDE_LENGTH) * Math.PI * 2;
    const stepSide = Math.sin(rig.stridePhase) >= 0 ? 1 : -1;
    if (rig.lastStepSide !== 0 && stepSide !== rig.lastStepSide && onFootstep) {
      onFootstep(moveSpeed > 2.6);
    }
    rig.lastStepSide = stepSide;
  } else {
    rig.lastStepSide = 0;
  }

  // Advance emote countdown
  if (rig.emoteId && rig.emoteTimer > 0) {
    rig.emoteTimer = Math.max(0, rig.emoteTimer - dt);
    if (rig.emoteTimer === 0) rig.emoteId = null;
  }

  // Pick optimal motion-capture state for Rocketbox AnimationMixer
  if (rig.mixer && rig.ready) {
    let desired: AvatarAnimKey = 'idle';
    if (rig.emoteId) {
      if (rig.emoteId === 'CLAP') desired = 'clap';
      else if (rig.emoteId === 'CHEER' || rig.emoteId === 'WAVE' || rig.emoteId === 'HEART') desired = 'cheer';
      else desired = 'talk';
    } else if (seated) {
      desired = 'sit';
    } else if (moveSpeed > 0.14) {
      desired = 'walk';
    } else if (speaking) {
      desired = 'talk';
    }

    if (desired !== rig.activeAnim) {
      const fade = desired === 'sit' || rig.activeAnim === 'sit' ? 0.34 : 0.22;
      transitionAnim(rig, desired, fade);
    }

    // Match walk clip playback rate to actual movement speed to eliminate foot sliding
    if (rig.activeAnim === 'walk' && rig.actions.walk) {
      const rate = THREE.MathUtils.clamp(moveSpeed / 1.38, 0.58, 1.85);
      rig.actions.walk.setEffectiveTimeScale(rate);
    }

    rig.mixer.update(dt);

    // Subtle additive head nod / turn lean layered on top of mocap pose
    if (rig.headBone) {
      const talkNod = speaking ? Math.sin(elapsed * 7.2) * 0.05 : 0;
      const bowPitch = rig.emoteId === 'BOW' ? 0.24 : 0;
      rig.headBone.rotation.z += talkNod + bowPitch;
    }
    if (rig.spineBone && standFactor > 0.2) {
      rig.spineBone.rotation.x += THREE.MathUtils.clamp(-turnRate * 0.05, -0.1, 0.1) * standFactor;
    }
  }

  // Grounding & sofa/armchair cushion alignment (Rocketbox sit_f/sit_m already lowers Bip01 to ~0.59m)
  const seatAdjY = ((p.seatHeight ?? 0.45) - 0.45) * 0.65;
  rig.modelWrap.position.y = lerp(0.018, 0.018 + seatAdjY, rig.sitBlend);
  rig.modelWrap.position.z = lerp(0, 0.06, rig.sitBlend);
  rig.modelWrap.rotation.z = lerp(rig.modelWrap.rotation.z, -turnRate * 0.025 * standFactor, smooth);

  // Fade contact shadow slightly beneath sofa when seated, crisp beneath shoes when standing
  const shadowMat = rig.contactShadow.material as THREE.MeshBasicMaterial;
  shadowMat.opacity = lerp(0.56, 0.22, rig.sitBlend);
  rig.contactShadow.position.z = lerp(0, 0.28, rig.sitBlend);

  const ringMat = rig.speakRing.material as THREE.MeshBasicMaterial;
  ringMat.opacity = lerp(ringMat.opacity, speaking ? 0.52 + Math.sin(elapsed * 7.5) * 0.2 : 0.0, smooth);
  const ringPulse = speaking ? 1 + Math.sin(elapsed * 5.5) * 0.07 : 1;
  rig.speakRing.scale.set(ringPulse, ringPulse, 1);

  const haloMat = rig.bondHalo.material as THREE.MeshBasicMaterial;
  haloMat.opacity = lerp(haloMat.opacity, hasPartnerBond ? 0.44 + Math.sin(elapsed * 3) * 0.14 : 0, smooth);
}
