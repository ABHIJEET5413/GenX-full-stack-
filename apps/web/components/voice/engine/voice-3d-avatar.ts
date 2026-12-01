'use client';

import * as THREE from 'three';
import {
  findSkinSwatch,
  HAIR_OPTIONS,
  type AvatarEmoteId,
  type VoiceAvatarConfig,
} from './voice-3d-types';
import {
  buildGlassesGroup,
  buildHairGroup,
  buildOutfitDecorations,
  buildShoeGroup,
} from './voice-3d-avatar-wardrobe';
export { triggerAvatarEmote, updateHumanAvatarRig, type AvatarUpdateParams } from './voice-3d-avatar-anim';

export type HumanAvatarRig = {
  root: THREE.Group;
  hips: THREE.Group;
  spine: THREE.Group;
  head: THREE.Group;
  mouth: THREE.Mesh;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  leftShoulder: THREE.Group;
  leftForearm: THREE.Group;
  rightShoulder: THREE.Group;
  rightForearm: THREE.Group;
  leftHip: THREE.Group;
  leftShin: THREE.Group;
  rightHip: THREE.Group;
  rightShin: THREE.Group;
  speakRing: THREE.Mesh;
  bondHalo: THREE.Mesh;
  baseHipY: number;
  stridePhase: number;
  lastStepSide: number;
  blinkTimer: number;
  sitBlend: number;
  emoteId: AvatarEmoteId | null;
  emoteTimer: number;
  dispose: () => void;
};

function skinMaterial(hex: string): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: 0.48,
    metalness: 0.0,
    sheen: 0.36,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(hex).offsetHSL(0.01, 0.12, 0.15),
    clearcoat: 0.08,
    clearcoatRoughness: 0.42,
  });
}

function createSculptedHead(
  config: VoiceAvatarConfig,
  skinMat: THREE.MeshPhysicalMaterial,
): { head: THREE.Group; mouth: THREE.Mesh; leftEyelid: THREE.Mesh; rightEyelid: THREE.Mesh } {
  const swatch = findSkinSwatch(config.skinTone);
  const hairOpt = HAIR_OPTIONS[config.base][config.hair] ?? HAIR_OPTIONS[config.base][0]!;
  const isFemale = config.base === 'FEMALE';
  const head = new THREE.Group();

  // Organic Lathe-sculpted head cranium + smooth cheeks + refined tapered chin
  const headPts = [
    new THREE.Vector2(0.001, -0.095),
    new THREE.Vector2(0.044, -0.082),
    new THREE.Vector2(0.074, -0.052),
    new THREE.Vector2(0.094, -0.006),
    new THREE.Vector2(0.102, 0.046),
    new THREE.Vector2(0.092, 0.096),
    new THREE.Vector2(0.056, 0.126),
    new THREE.Vector2(0.001, 0.135),
  ];
  const cranium = new THREE.Mesh(new THREE.LatheGeometry(headPts, 32), skinMat);
  cranium.scale.set(isFemale ? 0.94 : 0.99, 1.0, 1.03);
  cranium.castShadow = true;
  head.add(cranium);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 10), skinMat);
    ear.position.set(s * 0.095, 0.01, -0.008);
    ear.scale.set(0.4, 1.06, 0.65);
    head.add(ear);
  }

  // Smooth sculpted nose bridge + subtle tip
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.028, 6, 10), skinMat);
  nose.position.set(0, 0.005, 0.098);
  nose.rotation.x = -0.22;
  head.add(nose);

  const scleraMat = new THREE.MeshStandardMaterial({ color: '#fbf9f6', roughness: 0.15 });
  const irisMat = new THREE.MeshStandardMaterial({ color: swatch.eyeIris, roughness: 0.12, metalness: 0.12 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: '#0c0d10', roughness: 0.06 });
  const catchMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const browMat = new THREE.MeshStandardMaterial({ color: hairOpt.primary, roughness: 0.65 });

  const eyelids: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const ex = s * 0.035;
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.0165, 14, 12), scleraMat);
    sclera.position.set(ex, 0.022, 0.086);
    sclera.scale.set(1.18, 0.74, 0.56);
    head.add(sclera);

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0098, 16), irisMat);
    iris.position.set(ex, 0.022, 0.0962);
    head.add(iris);

    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.0052, 12), pupilMat);
    pupil.position.set(ex, 0.022, 0.0968);
    head.add(pupil);

    const catchlight = new THREE.Mesh(new THREE.CircleGeometry(0.0024, 8), catchMat);
    catchlight.position.set(ex + 0.003, 0.025, 0.0974);
    head.add(catchlight);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.016, 0.01), skinMat);
    lid.position.set(ex, 0.032, 0.094);
    lid.scale.y = 0.18;
    head.add(lid);
    eyelids.push(lid);

    if (isFemale) {
      const lash = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.0036, 0.008), pupilMat);
      lash.position.set(ex, 0.031, 0.095);
      lash.rotation.z = s * -0.09;
      head.add(lash);
    }

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(isFemale ? 0.0028 : 0.004, 0.03, 4, 8), browMat);
    brow.rotation.z = Math.PI / 2 + s * (isFemale ? -0.1 : -0.03);
    brow.position.set(ex, 0.046, 0.093);
    head.add(brow);
  }

  // Sculpted lips
  const lipMat = new THREE.MeshPhysicalMaterial({ color: swatch.lip, roughness: isFemale ? 0.24 : 0.48, clearcoat: isFemale ? 0.52 : 0.06 });
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.0074, 0.024, 6, 12), lipMat);
  mouth.rotation.z = Math.PI / 2;
  mouth.position.set(0, -0.036, 0.09);
  head.add(mouth);

  head.add(buildHairGroup(config.base, config.hair));
  head.add(buildGlassesGroup(config.base, config.glasses));
  return { head, mouth, leftEyelid: eyelids[0]!, rightEyelid: eyelids[1]! };
}

/** Constructs an organic, seamless articulated 3D human avatar with couture wardrobe */
export function createHumanAvatarRig(config: VoiceAvatarConfig, velvetBump: THREE.Texture): HumanAvatarRig {
  const isFemale = config.base === 'FEMALE';
  const root = new THREE.Group();
  const skinMat = skinMaterial(config.skinTone);
  const outfit = buildOutfitDecorations(config.base, config.outfit, velvetBump);

  const baseHipY = isFemale ? 0.90 : 0.95;
  const shoulderHalf = isFemale ? 0.152 : 0.195;
  const hipHalf = isFemale ? 0.088 : 0.096;
  const torsoH = isFemale ? 0.43 : 0.47;
  const thighLen = isFemale ? 0.41 : 0.43;
  const shinLen = isFemale ? 0.40 : 0.43;

  const hips = new THREE.Group();
  hips.position.y = baseHipY;
  root.add(hips);

  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.136 : 0.145, 22, 16), outfit.lowerMat);
  pelvis.scale.set(1.06, 0.68, 0.8);
  pelvis.castShadow = true;
  hips.add(pelvis, outfit.hipSkirt);

  const spine = new THREE.Group();
  spine.position.y = 0.05;
  hips.add(spine);

  // Organic anatomical Lathe torso (real waist taper, ribcage & shoulders!)
  const torsoPts = isFemale
    ? [
        new THREE.Vector2(0.118, 0.0),
        new THREE.Vector2(0.104, torsoH * 0.22),
        new THREE.Vector2(0.132, torsoH * 0.54),
        new THREE.Vector2(0.148, torsoH * 0.78),
        new THREE.Vector2(0.138, torsoH * 0.95),
        new THREE.Vector2(0.052, torsoH * 1.03),
      ]
    : [
        new THREE.Vector2(0.138, 0.0),
        new THREE.Vector2(0.142, torsoH * 0.28),
        new THREE.Vector2(0.168, torsoH * 0.62),
        new THREE.Vector2(0.188, torsoH * 0.88),
        new THREE.Vector2(0.166, torsoH * 0.98),
        new THREE.Vector2(0.06, torsoH * 1.04),
      ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 28), outfit.torsoMat);
  torso.scale.set(1.04, 1.0, 0.72);
  torso.castShadow = true;
  torso.receiveShadow = true;
  spine.add(torso);

  // Smooth collarbone / neckline skin transition for female dresses
  if (isFemale && (config.outfit === 0 || config.outfit === 1 || config.outfit === 3)) {
    const chestSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.125, 0.11, 20), skinMat);
    chestSkin.position.y = torsoH - 0.03;
    chestSkin.scale.set(1.04, 1, 0.7);
    spine.add(chestSkin);
  }

  outfit.chestAccents.position.y = torsoH * 0.54;
  spine.add(outfit.chestAccents);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.049, 0.115, 16), skinMat);
  neck.position.y = torsoH + 0.045;
  neck.castShadow = true;
  spine.add(neck);

  const { head, mouth, leftEyelid, rightEyelid } = createSculptedHead(config, skinMat);
  head.position.y = torsoH + 0.155;
  spine.add(head);

  // Seamless Articulated Arms with rounded deltoid shoulder cap & elbow joint
  const buildArm = (side: -1 | 1): { shoulder: THREE.Group; forearm: THREE.Group } => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * shoulderHalf, torsoH - 0.068, 0);
    spine.add(shoulder);

    const upperArmMat = isFemale && (config.outfit === 0 || config.outfit === 3) ? skinMat : outfit.sleeveMat;
    const upperLen = isFemale ? 0.27 : 0.29;
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.042 : 0.052, 14, 12), upperArmMat);
    shoulder.add(deltoid);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(isFemale ? 0.038 : 0.046, isFemale ? 0.031 : 0.038, upperLen, 14), upperArmMat);
    upper.position.y = -upperLen * 0.5;
    upper.castShadow = true;
    shoulder.add(upper);

    const forearm = new THREE.Group();
    forearm.position.y = -upperLen;
    shoulder.add(forearm);

    const foreLen = isFemale ? 0.25 : 0.27;
    const foreMat = isFemale && config.outfit !== 2 && config.outfit !== 4 ? skinMat : outfit.sleeveMat;
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.031 : 0.037, 12, 10), foreMat);
    forearm.add(elbow);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(isFemale ? 0.031 : 0.037, isFemale ? 0.023 : 0.028, foreLen, 14), foreMat);
    lower.position.y = -foreLen * 0.5;
    lower.castShadow = true;
    forearm.add(lower);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.028 : 0.034, 12, 10), skinMat);
    hand.position.y = -foreLen - 0.024;
    hand.scale.set(0.84, 1.32, 0.52);
    forearm.add(hand);
    return { shoulder, forearm };
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Seamless Articulated Legs with anatomical thigh-to-knee-to-ankle taper
  const buildLeg = (side: -1 | 1): { hip: THREE.Group; shin: THREE.Group } => {
    const hip = new THREE.Group();
    hip.position.set(side * hipHalf, -0.04, 0);
    hips.add(hip);
    const legMat = outfit.bareLegs ? skinMat : outfit.lowerMat;
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(isFemale ? 0.064 : 0.07, isFemale ? 0.044 : 0.05, thighLen, 16), legMat);
    thigh.position.y = -thighLen * 0.5;
    thigh.castShadow = true;
    hip.add(thigh);

    const shin = new THREE.Group();
    shin.position.y = -thighLen;
    hip.add(shin);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.043 : 0.049, 12, 10), legMat);
    shin.add(knee);

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(isFemale ? 0.044 : 0.05, isFemale ? 0.029 : 0.035, shinLen, 16), legMat);
    calf.position.y = -shinLen * 0.5;
    calf.castShadow = true;
    shin.add(calf);

    const shoe = buildShoeGroup(config.base, config.shoes);
    shoe.position.y = -shinLen - 0.02;
    shin.add(shoe);
    return { hip, shin };
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  const speakRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.52, 36),
    new THREE.MeshBasicMaterial({ color: '#e5b869', transparent: true, opacity: 0.0, side: THREE.DoubleSide }),
  );
  speakRing.rotation.x = -Math.PI / 2;
  speakRing.position.y = 0.015;
  root.add(speakRing);

  const bondHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.56, 0.62, 36),
    new THREE.MeshBasicMaterial({ color: '#f472b6', transparent: true, opacity: 0.0, side: THREE.DoubleSide }),
  );
  bondHalo.rotation.x = -Math.PI / 2;
  bondHalo.position.y = 0.018;
  root.add(bondHalo);

  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  };

  return {
    root, hips, spine, head, mouth, leftEyelid, rightEyelid,
    leftShoulder: leftArm.shoulder, leftForearm: leftArm.forearm,
    rightShoulder: rightArm.shoulder, rightForearm: rightArm.forearm,
    leftHip: leftLeg.hip, leftShin: leftLeg.shin,
    rightHip: rightLeg.hip, rightShin: rightLeg.shin,
    speakRing, bondHalo, baseHipY, stridePhase: 0, lastStepSide: 0,
    blinkTimer: 2.2 + Math.random() * 2.5, sitBlend: 0, emoteId: null, emoteTimer: 0, dispose,
  };
}
