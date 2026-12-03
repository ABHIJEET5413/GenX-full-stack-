'use client';

import * as THREE from 'three';
import {
  cloneRocketboxAvatar,
  createContactShadowPlane,
  loadMocapClip,
} from './voice-3d-assets';
import { buildGlassesGroup } from './voice-3d-avatar-wardrobe';
import { createSoftParticleTexture } from './voice-3d-materials';
import {
  HAIR_OPTIONS,
  SHOES_OPTIONS,
  type AvatarEmoteId,
  type VoiceAvatarConfig,
} from './voice-3d-types';
export { triggerAvatarEmote, updateHumanAvatarRig, type AvatarUpdateParams } from './voice-3d-avatar-anim';

export type AvatarAnimKey = 'idle' | 'walk' | 'sit' | 'talk' | 'wave' | 'clap' | 'cheer' | 'bow' | 'dance';

export type HumanAvatarRig = {
  root: THREE.Group;
  modelWrap: THREE.Group;
  contactShadow: THREE.Mesh;
  speakRing: THREE.Mesh;
  bondHalo: THREE.Mesh;
  emoteBurst: THREE.Points;
  mixer: THREE.AnimationMixer | null;
  actions: Partial<Record<AvatarAnimKey, THREE.AnimationAction>>;
  activeAnim: AvatarAnimKey | null;
  headBone: THREE.Object3D | null;
  spineBone: THREE.Object3D | null;
  lUpperArm: THREE.Object3D | null;
  rUpperArm: THREE.Object3D | null;
  lForearm: THREE.Object3D | null;
  rForearm: THREE.Object3D | null;
  ready: boolean;
  disposed: boolean;
  stridePhase: number;
  lastStepSide: number;
  sitBlend: number;
  emoteId: AvatarEmoteId | null;
  emoteTimer: number;
  baseGender: 'f' | 'm';
  dispose: () => void;
};

/** Gentle photographic tint adjustments so Hair/Skin/Shoes choices personalize the Rocketbox human naturally */
function applyAvatarPersonalization(model: THREE.Group, config: VoiceAvatarConfig): void {
  const hairOpt = HAIR_OPTIONS[config.base][config.hair];
  const accentOpt = SHOES_OPTIONS[config.base][config.shoes];
  const neutralSkin = new THREE.Color('#d8a98a');
  const targetSkin = new THREE.Color(config.skinTone);
  const skinGlaze = new THREE.Color('#ffffff').lerp(
    new THREE.Color(
      THREE.MathUtils.clamp(targetSkin.r / Math.max(0.22, neutralSkin.r), 0.72, 1.18),
      THREE.MathUtils.clamp(targetSkin.g / Math.max(0.22, neutralSkin.g), 0.70, 1.16),
      THREE.MathUtils.clamp(targetSkin.b / Math.max(0.22, neutralSkin.b), 0.68, 1.16),
    ),
    0.26,
  );
  const hairGlaze = hairOpt
    ? new THREE.Color('#ffffff').lerp(new THREE.Color(hairOpt.secondary), 0.22)
    : new THREE.Color('#ffffff');
  const bodyGlaze = accentOpt && config.shoes > 0
    ? new THREE.Color('#ffffff').lerp(new THREE.Color(accentOpt.primary), 0.1)
    : new THREE.Color('#ffffff');

  model.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!(m instanceof THREE.MeshStandardMaterial)) continue;
      if (m.userData.slot === 'head') m.color.copy(skinGlaze);
      else if (m.userData.slot === 'hair') m.color.copy(hairGlaze);
      else if (m.userData.slot === 'body') m.color.copy(bodyGlaze);
    }
  });
}

/** Attaches sculpted 3D eyewear cleanly onto the Bip01_Head bone in Rocketbox centimeter basis */
function attachEyewearToHead(model: THREE.Group, config: VoiceAvatarConfig): void {
  if (config.glasses <= 0) return;
  const headBone = model.getObjectByName('Bip01_Head');
  if (!headBone) return;
  const glasses = buildGlassesGroup(config.base, config.glasses);
  const mount = new THREE.Group();
  const invScale = 1 / Math.max(0.001, model.scale.x);
  mount.scale.setScalar(invScale);
  const basis = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, 1, 0),
  );
  mount.quaternion.setFromRotationMatrix(basis);
  mount.position.set(config.base === 'FEMALE' ? 9.2 : 9.8, 0.8, 0);
  mount.add(glasses);
  headBone.add(mount);
}

/**
 * Constructs a photorealistic Microsoft Rocketbox skeletal human avatar rig
 * with 9 distinct motion-captured skeletal animations (Idle, Walk, Sit, Talk, Wave, Clap, Cheer, Bow, Dance).
 */
export function createHumanAvatarRig(config: VoiceAvatarConfig, _velvetBump: THREE.Texture): HumanAvatarRig {
  const baseGender: 'f' | 'm' = config.base === 'FEMALE' ? 'f' : 'm';
  const avatarId = `${baseGender}${Math.max(0, Math.min(4, config.outfit))}`;

  const root = new THREE.Group();
  const modelWrap = new THREE.Group();
  root.add(modelWrap);

  const contactShadow = createContactShadowPlane(0.86, 0.86, 0.56);
  contactShadow.position.y = 0.021;
  root.add(contactShadow);

  const speakRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.50, 36),
    new THREE.MeshBasicMaterial({ color: '#e5b869', transparent: true, opacity: 0.0, side: THREE.DoubleSide }),
  );
  speakRing.rotation.x = -Math.PI / 2;
  speakRing.position.y = 0.024;
  root.add(speakRing);

  const bondHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.61, 36),
    new THREE.MeshBasicMaterial({ color: '#f472b6', transparent: true, opacity: 0.0, side: THREE.DoubleSide }),
  );
  bondHalo.rotation.x = -Math.PI / 2;
  bondHalo.position.y = 0.026;
  root.add(bondHalo);

  // Subtle floating 3D emote sparkle halo (rose for HEART, champagne-gold for CHEER/CLAP/WAVE/BOW)
  const burstPos = new Float32Array(18 * 3);
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    const r = 0.22 + (i % 3) * 0.14;
    burstPos[i * 3] = Math.cos(a) * r;
    burstPos[i * 3 + 1] = 1.2 + (i % 5) * 0.18;
    burstPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  const glowTex = createSoftParticleTexture();
  const emoteBurst = new THREE.Points(
    burstGeo,
    new THREE.PointsMaterial({
      color: '#f472b6', map: glowTex, size: 0.16, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  );
  root.add(emoteBurst);

  const rig: HumanAvatarRig = {
    root, modelWrap, contactShadow, speakRing, bondHalo, emoteBurst,
    mixer: null, actions: {}, activeAnim: null,
    headBone: null, spineBone: null, lUpperArm: null, rUpperArm: null, lForearm: null, rForearm: null,
    ready: false, disposed: false, stridePhase: 0, lastStepSide: 0, sitBlend: 0,
    emoteId: null, emoteTimer: 0, baseGender,
    dispose: () => {
      rig.disposed = true;
      rig.mixer?.stopAllAction();
      rig.mixer = null;
      burstGeo.dispose();
      glowTex.dispose();
      (emoteBurst.material as THREE.Material).dispose();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj === speakRing || obj === bondHalo || obj === contactShadow) obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    },
  };

  void Promise.all([
    cloneRocketboxAvatar(avatarId),
    loadMocapClip(`idle_${baseGender}`),
    loadMocapClip(`walk_${baseGender}`),
    loadMocapClip(`sit_${baseGender}`),
    loadMocapClip(`talk_${baseGender}`),
    loadMocapClip('wave'),
    loadMocapClip('clap'),
    loadMocapClip('cheer'),
    loadMocapClip('bow'),
    loadMocapClip('dance'),
  ]).then(([model, idleClip, walkClip, sitClip, talkClip, waveClip, clapClip, cheerClip, bowClip, danceClip]) => {
    if (rig.disposed || !model) return;
    applyAvatarPersonalization(model, config);
    attachEyewearToHead(model, config);
    modelWrap.add(model);

    const mixer = new THREE.AnimationMixer(model);
    rig.mixer = mixer;
    rig.headBone = model.getObjectByName('Bip01_Head') ?? null;
    rig.spineBone = model.getObjectByName('Bip01_Spine2') ?? null;
    rig.lUpperArm = model.getObjectByName('Bip01_L_UpperArm') ?? null;
    rig.rUpperArm = model.getObjectByName('Bip01_R_UpperArm') ?? null;
    rig.lForearm = model.getObjectByName('Bip01_L_Forearm') ?? null;
    rig.rForearm = model.getObjectByName('Bip01_R_Forearm') ?? null;

    const bind = (key: AvatarAnimKey, clip: THREE.AnimationClip | null, loop = true) => {
      if (!clip) return;
      const act = mixer.clipAction(clip);
      act.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
      act.clampWhenFinished = !loop;
      rig.actions[key] = act;
    };
    bind('idle', idleClip, true);
    bind('walk', walkClip, true);
    bind('sit', sitClip, true);
    bind('talk', talkClip, true);
    bind('wave', waveClip, true);
    bind('clap', clapClip, true);
    bind('cheer', cheerClip, true);
    bind('bow', bowClip, false);
    bind('dance', danceClip, true);

    const startKey: AvatarAnimKey = rig.sitBlend > 0.5 && rig.actions.sit ? 'sit' : 'idle';
    const startAct = rig.actions[startKey];
    if (startAct) {
      startAct.reset().setEffectiveWeight(1).play();
      rig.activeAnim = startKey;
      mixer.update(0.12 + Math.random() * 1.4);
    }
    rig.ready = true;
  });

  return rig;
}
