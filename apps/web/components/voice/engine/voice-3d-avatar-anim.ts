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

const EMOTE_CLIP_MAP: Record<AvatarEmoteId, AvatarAnimKey> = {
  WAVE: 'wave',
  CLAP: 'clap',
  CHEER: 'cheer',
  BOW: 'bow',
  HEART: 'dance',
};

const EMOTE_COLOR_MAP: Record<AvatarEmoteId, string> = {
  WAVE: '#93c5fd',
  CLAP: '#f7dba0',
  CHEER: '#f5b841',
  BOW: '#d6c3a5',
  HEART: '#fb7185',
};

export function triggerAvatarEmote(rig: HumanAvatarRig, emote: AvatarEmoteId): void {
  rig.emoteId = emote;
  rig.emoteTimer = emote === 'HEART' ? 3.4 : emote === 'CHEER' ? 3.0 : 2.7;
  const mat = rig.emoteBurst.material as THREE.PointsMaterial;
  mat.color.set(EMOTE_COLOR_MAP[emote]);
}

function transitionAnim(rig: HumanAvatarRig, nextKey: AvatarAnimKey, fadeSec = 0.24): void {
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
 * Steps 9-clip skeletal motion-capture playback, speed-matched anti-slide locomotion,
 * distinct seated upper-body emotes (so seated players never clip out of chairs),
 * talking head motion, emote sparkle aura & speaking floor halo.
 */
export function updateHumanAvatarRig(rig: HumanAvatarRig, p: AvatarUpdateParams): void {
  const { dt, elapsed, moveSpeed, turnRate, seated, speaking, hasPartnerBond, onFootstep } = p;
  const smooth = 1 - Math.exp(-dt * 9.5);

  const targetSit = seated ? 1 : 0;
  rig.sitBlend = lerp(rig.sitBlend, targetSit, 1 - Math.exp(-dt * 6.5));
  const standFactor = 1 - rig.sitBlend;

  // Anti-slide footstep cadence synchronized strictly to ground speed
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

  if (rig.emoteId && rig.emoteTimer > 0) {
    rig.emoteTimer = Math.max(0, rig.emoteTimer - dt);
    if (rig.emoteTimer === 0) rig.emoteId = null;
  }

  if (rig.mixer && rig.ready) {
    let desired: AvatarAnimKey = 'idle';
    if (seated) {
      // Seated avatars always keep the seated lower-body clip; seated emotes layer cleanly on upper bones below
      desired = 'sit';
    } else if (rig.emoteId) {
      desired = EMOTE_CLIP_MAP[rig.emoteId];
    } else if (moveSpeed > 0.14) {
      desired = 'walk';
    } else if (speaking) {
      desired = 'talk';
    }

    if (desired !== rig.activeAnim) {
      const fade = desired === 'sit' || rig.activeAnim === 'sit' ? 0.34 : 0.22;
      transitionAnim(rig, desired, fade);
    }

    if (rig.activeAnim === 'walk' && rig.actions.walk) {
      rig.actions.walk.setEffectiveTimeScale(THREE.MathUtils.clamp(moveSpeed / 1.38, 0.58, 1.85));
    }

    rig.mixer.update(dt);

    // Distinct upper-body additive motion for seated emotes + standing bow emphasis + talking nod
    if (rig.emoteId && seated) {
      const w = Math.sin(elapsed * 9.5);
      if (rig.emoteId === 'WAVE' && rig.rUpperArm && rig.rForearm) {
        rig.rUpperArm.rotation.z += 1.35 + w * 0.22;
        rig.rForearm.rotation.y += 0.65 + w * 0.35;
      } else if (rig.emoteId === 'CLAP' && rig.lUpperArm && rig.rUpperArm && rig.lForearm && rig.rForearm) {
        const c = Math.abs(Math.sin(elapsed * 11));
        rig.lUpperArm.rotation.y += 0.65 - c * 0.24;
        rig.rUpperArm.rotation.y -= 0.65 - c * 0.24;
        rig.lForearm.rotation.z += 0.72;
        rig.rForearm.rotation.z += 0.72;
      } else if (rig.emoteId === 'CHEER' && rig.lUpperArm && rig.rUpperArm) {
        rig.lUpperArm.rotation.y += 0.45;
        rig.rUpperArm.rotation.y -= 0.45;
        rig.lUpperArm.rotation.z += 0.75 + w * 0.14;
        rig.rUpperArm.rotation.z += 0.75 - w * 0.14;
        if (rig.lForearm) rig.lForearm.rotation.z += 1.05;
        if (rig.rForearm) rig.rForearm.rotation.z += 1.05;
      } else if (rig.emoteId === 'BOW' && rig.spineBone && rig.headBone) {
        rig.spineBone.rotation.z -= 0.38;
        rig.headBone.rotation.z -= 0.25;
      } else if (rig.emoteId === 'HEART' && rig.spineBone && rig.lUpperArm && rig.rUpperArm) {
        rig.spineBone.rotation.x += Math.sin(elapsed * 5.2) * 0.16;
        rig.lUpperArm.rotation.y += 0.55;
        rig.rUpperArm.rotation.y -= 0.55;
        if (rig.lForearm) rig.lForearm.rotation.z += 0.9;
        if (rig.rForearm) rig.rForearm.rotation.z += 0.9;
      }
    } else if (rig.emoteId === 'BOW' && rig.spineBone && rig.headBone) {
      // Accentuate polite bow bend on top of bow presentation clip
      rig.spineBone.rotation.z -= 0.34;
      rig.headBone.rotation.z -= 0.2;
    }

    if (rig.headBone) {
      const talkNod = speaking ? Math.sin(elapsed * 7.2) * 0.05 : 0;
      rig.headBone.rotation.z += talkNod;
    }
    if (rig.spineBone && standFactor > 0.2) {
      rig.spineBone.rotation.x += THREE.MathUtils.clamp(-turnRate * 0.05, -0.1, 0.1) * standFactor;
    }
  }

  // Emote sparkle particle aura (rises gently around avatar while any emote plays, richest on HEART & CHEER)
  const burstMat = rig.emoteBurst.material as THREE.PointsMaterial;
  const burstTarget = rig.emoteId ? (rig.emoteId === 'HEART' || rig.emoteId === 'CHEER' ? 0.92 : 0.45) : 0;
  burstMat.opacity = lerp(burstMat.opacity, burstTarget, smooth);
  if (burstMat.opacity > 0.02) {
    rig.emoteBurst.rotation.y = elapsed * (rig.emoteId === 'HEART' ? 1.4 : 0.9);
    rig.emoteBurst.position.y = (seated ? -0.35 : 0) + Math.sin(elapsed * 3.2) * 0.08;
  }

  const seatAdjY = ((p.seatHeight ?? 0.45) - 0.45) * 0.65;
  rig.modelWrap.position.y = lerp(0.018, 0.018 + seatAdjY, rig.sitBlend);
  rig.modelWrap.position.z = lerp(0, 0.06, rig.sitBlend);
  rig.modelWrap.rotation.z = lerp(rig.modelWrap.rotation.z, -turnRate * 0.025 * standFactor, smooth);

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
