'use client';

import * as THREE from 'three';
import {
  cloneRocketboxAvatar,
  createContactShadowPlane,
  loadMocapClip,
} from './voice-3d-assets';
import { buildGlassesGroup } from './voice-3d-avatar-wardrobe';
import {
  HAIR_OPTIONS,
  SHOES_OPTIONS,
  type AvatarEmoteId,
  type VoiceAvatarConfig,
} from './voice-3d-types';
export { triggerAvatarEmote, updateHumanAvatarRig, type AvatarUpdateParams } from './voice-3d-avatar-anim';

export type AvatarAnimKey = 'idle' | 'walk' | 'sit' | 'talk' | 'cheer' | 'clap';

export type HumanAvatarRig = {
  root: THREE.Group;
  modelWrap: THREE.Group;
  contactShadow: THREE.Mesh;
  speakRing: THREE.Mesh;
  bondHalo: THREE.Mesh;
  mixer: THREE.AnimationMixer | null;
  actions: Partial<Record<AvatarAnimKey, THREE.AnimationAction>>;
  activeAnim: AvatarAnimKey | null;
  headBone: THREE.Object3D | null;
  spineBone: THREE.Object3D | null;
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
  // Subtle multiplicative complexion glaze (~24% strength) preserves real photo skin pores & eyes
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
  // Map glasses (+X left, +Y up, +Z forward) into Rocketbox Bip01_Head (+X up, +Y forward, +Z left)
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
 * with motion-captured Idle / Walk / Sit / Talk / Cheer / Clap animations and soft contact shadows.
 */
export function createHumanAvatarRig(config: VoiceAvatarConfig, _velvetBump: THREE.Texture): HumanAvatarRig {
  const baseGender: 'f' | 'm' = config.base === 'FEMALE' ? 'f' : 'm';
  const avatarId = `${baseGender}${Math.max(0, Math.min(4, config.outfit))}`;

  const root = new THREE.Group();
  const modelWrap = new THREE.Group();
  root.add(modelWrap);

  const contactShadow = createContactShadowPlane(0.84, 0.84, 0.54);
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

  const rig: HumanAvatarRig = {
    root,
    modelWrap,
    contactShadow,
    speakRing,
    bondHalo,
    mixer: null,
    actions: {},
    activeAnim: null,
    headBone: null,
    spineBone: null,
    ready: false,
    disposed: false,
    stridePhase: 0,
    lastStepSide: 0,
    sitBlend: 0,
    emoteId: null,
    emoteTimer: 0,
    baseGender,
    dispose: () => {
      rig.disposed = true;
      rig.mixer?.stopAllAction();
      rig.mixer = null;
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          // Only dispose non-cached procedural rings/glasses; cloned FBX geometries are shared across clones
          if (obj === speakRing || obj === bondHalo || obj === contactShadow) {
            obj.geometry.dispose();
          }
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    },
  };

  // Load photorealistic rigged FBX human & all 6 skeletal mocap clips concurrently
  void Promise.all([
    cloneRocketboxAvatar(avatarId),
    loadMocapClip(`idle_${baseGender}`),
    loadMocapClip(`walk_${baseGender}`),
    loadMocapClip(`sit_${baseGender}`),
    loadMocapClip(`talk_${baseGender}`),
    loadMocapClip('cheer'),
    loadMocapClip('clap'),
  ]).then(([model, idleClip, walkClip, sitClip, talkClip, cheerClip, clapClip]) => {
    if (rig.disposed || !model) return;
    applyAvatarPersonalization(model, config);
    attachEyewearToHead(model, config);
    modelWrap.add(model);

    const mixer = new THREE.AnimationMixer(model);
    rig.mixer = mixer;
    rig.headBone = model.getObjectByName('Bip01_Head') ?? null;
    rig.spineBone = model.getObjectByName('Bip01_Spine2') ?? null;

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
    bind('cheer', cheerClip, false);
    bind('clap', clapClip, true);

    // Start immediately in natural Idle (or Sit if already seated) so T-pose is never rendered
    const startKey: AvatarAnimKey = rig.sitBlend > 0.5 && rig.actions.sit ? 'sit' : 'idle';
    const startAct = rig.actions[startKey];
    if (startAct) {
      startAct.reset().setEffectiveWeight(1).play();
      rig.activeAnim = startKey;
      // Offset initial time slightly per avatar so room occupants breathe & shift asynchronously
      mixer.update(0.12 + Math.random() * 1.4);
    }
    rig.ready = true;
  });

  return rig;
}
