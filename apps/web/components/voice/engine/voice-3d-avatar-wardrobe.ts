'use client';

import * as THREE from 'three';
import {
  GLASSES_OPTIONS,
  HAIR_OPTIONS,
  OUTFIT_OPTIONS,
  SHOES_OPTIONS,
  type VoiceAvatarBodyBase,
} from './voice-3d-types';

function hairMat(hex: string, sheenHex: string): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: 0.36,
    metalness: 0.06,
    sheen: 0.85,
    sheenRoughness: 0.28,
    sheenColor: new THREE.Color(sheenHex),
    clearcoat: 0.22,
    clearcoatRoughness: 0.4,
  });
}

function fabricMat(hex: string, bump: THREE.Texture, satin = false): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: satin ? 0.26 : 0.62,
    metalness: satin ? 0.16 : 0.05,
    sheen: satin ? 0.92 : 0.55,
    sheenRoughness: satin ? 0.22 : 0.52,
    sheenColor: new THREE.Color(hex).offsetHSL(0, 0, 0.22),
    bumpMap: bump,
    bumpScale: satin ? 0.0025 : 0.008,
  });
}

function goldMat(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: '#e5b869', metalness: 0.9, roughness: 0.2 });
}

function sweptStrand(
  pts: Array<[number, number, number]>,
  radius: number,
  mat: THREE.Material,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const geo = new THREE.TubeGeometry(curve, 14, radius, 8, false);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

/** 5 sculpted organic hairstyles per gender using smooth curved locks & Lathe profiles */
export function buildHairGroup(base: VoiceAvatarBodyBase, index: number): THREE.Group {
  const opt = HAIR_OPTIONS[base][index] ?? HAIR_OPTIONS[base][0]!;
  const group = new THREE.Group();
  const mat = hairMat(opt.primary, opt.secondary);
  const accentMat = new THREE.MeshStandardMaterial({ color: opt.accent, metalness: 0.65, roughness: 0.24 });

  // Sleek fitted scalp base that hugs the cranium cleanly
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.111, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.62),
    mat,
  );
  cap.position.set(0, 0.022, -0.009);
  cap.scale.set(0.98, 1.06, 1.05);
  cap.castShadow = true;
  group.add(cap);

  // Back nape coverage
  const nape = new THREE.Mesh(
    new THREE.SphereGeometry(0.106, 22, 16, Math.PI * 0.62, Math.PI * 0.76, Math.PI * 0.35, Math.PI * 0.42),
    mat,
  );
  nape.position.set(0, 0.014, -0.012);
  group.add(nape);

  if (base === 'MALE') {
    if (index === 0) {
      // Slick Undercut: sleek swept crown locks flowing backward
      for (let i = -2; i <= 2; i += 1) {
        const x = i * 0.024;
        group.add(sweptStrand([[x, 0.088, 0.068], [x * 0.95, 0.125, 0.008], [x * 0.8, 0.102, -0.082]], 0.022, mat));
      }
    } else if (index === 1) {
      // Textured Quiff: lifted brushed-up front crest tapering smoothly to back
      for (let i = -2; i <= 2; i += 1) {
        const x = i * 0.023;
        const lift = 0.145 - Math.abs(i) * 0.009;
        group.add(sweptStrand([[x, 0.084, 0.082], [x * 0.9, lift, 0.032], [x * 0.85, 0.112, -0.072]], 0.024, mat));
      }
    } else if (index === 2) {
      // Swept Executive: classic diagonal side-parted wave
      for (let i = -2; i <= 2; i += 1) {
        const z = i * 0.028;
        group.add(sweptStrand([[-0.065, 0.105, z + 0.02], [0.005, 0.132, z + 0.01], [0.082, 0.088, z - 0.01]], 0.021, mat));
      }
    } else if (index === 3) {
      // Curly Taper Fade: tight textured sculpted waves hugging the top
      for (let i = 0; i < 9; i += 1) {
        const a = (i / 9) * Math.PI * 2;
        const r = i < 6 ? 0.05 : 0.018;
        group.add(sweptStrand([
          [Math.cos(a) * r, 0.102, Math.sin(a) * r + 0.02],
          [Math.cos(a + 0.5) * (r + 0.016), 0.132, Math.sin(a + 0.5) * (r + 0.016)],
          [Math.cos(a + 1.0) * r, 0.108, Math.sin(a + 1.0) * r - 0.02],
        ], 0.02, mat));
      }
    } else {
      // Sculpted Man Bun: slicked-back ribbons gathered into a gold-tied knot
      for (let i = -2; i <= 2; i += 1) {
        group.add(sweptStrand([[i * 0.026, 0.09, 0.06], [i * 0.014, 0.118, -0.02], [0, 0.095, -0.105]], 0.019, mat));
      }
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 14), mat);
      bun.position.set(0, 0.096, -0.112);
      bun.scale.set(1.0, 0.92, 0.96);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.007, 8, 20), accentMat);
      tie.position.set(0, 0.094, -0.094);
      tie.rotation.x = Math.PI * 0.35;
      group.add(bun, tie);
    }
  } else {
    // FEMALE hairstyles — smooth organic cascading ribbons & sculpted silhouettes
    if (index === 0) {
      // Silk Layered Long: sleek middle part cascading down shoulders & back
      for (const s of [-1, 1]) {
        group.add(sweptStrand([[s * 0.02, 0.118, 0.045], [s * 0.098, 0.03, 0.042], [s * 0.112, -0.14, 0.025], [s * 0.105, -0.28, -0.015]], 0.024, mat));
        group.add(sweptStrand([[s * 0.045, 0.108, 0.01], [s * 0.108, -0.01, -0.02], [s * 0.118, -0.18, -0.055], [s * 0.095, -0.32, -0.075]], 0.026, mat));
      }
      for (let i = -2; i <= 2; i += 1) {
        group.add(sweptStrand([[i * 0.032, 0.095, -0.04], [i * 0.038, -0.06, -0.102], [i * 0.042, -0.26, -0.115]], 0.027, mat));
      }
    } else if (index === 1) {
      // Parisian Sleek Bob: sharp chin-hugging smooth curved curtain
      const bobPts = [
        new THREE.Vector2(0.106, 0.05),
        new THREE.Vector2(0.118, -0.02),
        new THREE.Vector2(0.112, -0.095),
        new THREE.Vector2(0.096, -0.125),
      ];
      const bob = new THREE.Mesh(new THREE.LatheGeometry(bobPts, 28, Math.PI * 0.32, Math.PI * 1.36), mat);
      bob.position.set(0, 0.01, -0.012);
      bob.rotation.y = Math.PI;
      bob.castShadow = true;
      group.add(bob);
      for (const s of [-1, 1]) {
        group.add(sweptStrand([[s * 0.02, 0.112, 0.055], [s * 0.088, 0.038, 0.066], [s * 0.092, -0.068, 0.048]], 0.021, mat));
      }
    } else if (index === 2) {
      // High Sleek Ponytail with sculpted swept ribbons & gold band
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 20), accentMat);
      band.position.set(0, 0.088, -0.098);
      band.rotation.x = Math.PI * 0.35;
      group.add(band);
      for (let i = -1; i <= 1; i += 1) {
        group.add(sweptStrand([[i * 0.012, 0.092, -0.105], [i * 0.026, 0.02, -0.175], [i * 0.022, -0.18, -0.165], [i * 0.012, -0.32, -0.145]], 0.024, mat));
      }
    } else if (index === 3) {
      // Hollywood Waves: glossy S-curved flowing waves framing both sides & back
      for (const s of [-1, 1]) {
        group.add(sweptStrand([
          [s * 0.018, 0.118, 0.055],
          [s * 0.096, 0.045, 0.052],
          [s * 0.114, -0.045, 0.022],
          [s * 0.098, -0.145, 0.038],
          [s * 0.116, -0.245, 0.005],
        ], 0.026, mat));
        group.add(sweptStrand([
          [s * 0.05, 0.102, 0.0],
          [s * 0.108, 0.005, -0.035],
          [s * 0.118, -0.11, -0.062],
          [s * 0.098, -0.25, -0.075],
        ], 0.027, mat));
      }
      for (let i = -1; i <= 1; i += 1) {
        group.add(sweptStrand([[i * 0.042, 0.095, -0.055], [i * 0.046, -0.06, -0.112], [i * 0.04, -0.25, -0.105]], 0.028, mat));
      }
    } else {
      // Chignon Royal Updo: swept sleek crown + sculpted knotted updo & gold tiara pin
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.056, 20, 16), mat);
      bun.position.set(0, 0.118, -0.052);
      bun.scale.set(1.1, 0.88, 0.94);
      const crownPin = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.0065, 8, 24, Math.PI * 1.15), accentMat);
      crownPin.position.set(0, 0.088, -0.018);
      crownPin.rotation.set(-0.62, 0, -Math.PI * 0.08);
      group.add(bun, crownPin);
      for (const s of [-1, 1]) {
        group.add(sweptStrand([[s * 0.02, 0.114, 0.058], [s * 0.088, 0.055, 0.042], [s * 0.035, 0.115, -0.045]], 0.018, mat));
      }
    }
  }
  return group;
}

/** 5 sculpted eyewear options per gender (index 0 = None) */
export function buildGlassesGroup(base: VoiceAvatarBodyBase, index: number): THREE.Group {
  const group = new THREE.Group();
  if (index <= 0) return group;
  const opt = GLASSES_OPTIONS[base][index] ?? GLASSES_OPTIONS[base][1]!;
  const frameMat = new THREE.MeshStandardMaterial({ color: opt.primary, metalness: 0.78, roughness: 0.22 });
  const isTinted = index === 1 || index === 2;
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: opt.secondary,
    roughness: 0.06,
    metalness: 0.12,
    transmission: isTinted ? 0.45 : 0.78,
    transparent: true,
    opacity: isTinted ? 0.68 : 0.34,
    clearcoat: 1.0,
  });

  const rimRadius = index === 2 ? 0.026 : 0.022;
  const catTilt = base === 'FEMALE' && index === 1 ? 0.18 : 0;

  for (const s of [-1, 1]) {
    const rim = new THREE.Mesh(
      index === 4 ? new THREE.BoxGeometry(0.046, 0.03, 0.005) : new THREE.TorusGeometry(rimRadius, 0.0028, 8, 22),
      frameMat,
    );
    rim.position.set(s * 0.035, 0.014, 0.104);
    rim.rotation.z = s * catTilt;
    group.add(rim);

    const lens = new THREE.Mesh(
      index === 4 ? new THREE.PlaneGeometry(0.04, 0.024) : new THREE.CircleGeometry(rimRadius - 0.002, 18),
      lensMat,
    );
    lens.position.set(s * 0.035, 0.014, 0.105);
    group.add(lens);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.004, 0.102), frameMat);
    arm.position.set(s * 0.06, 0.017, 0.055);
    group.add(arm);
  }

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.0036, 0.0036), frameMat);
  bridge.position.set(0, 0.018, 0.105);
  group.add(bridge);
  if (base === 'MALE' && index === 1) {
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.0028, 0.0028), frameMat);
    topBar.position.set(0, 0.031, 0.105);
    group.add(topBar);
  }
  return group;
}

/** 5 couture outfits with organic sculpted LatheGeometry draping & tailored detailing */
export function buildOutfitDecorations(
  base: VoiceAvatarBodyBase,
  index: number,
  velvetBump: THREE.Texture,
): {
  torsoMat: THREE.MeshPhysicalMaterial;
  sleeveMat: THREE.MeshPhysicalMaterial;
  lowerMat: THREE.MeshPhysicalMaterial;
  chestAccents: THREE.Group;
  hipSkirt: THREE.Group;
  bareLegs: boolean;
} {
  const opt = OUTFIT_OPTIONS[base][index] ?? OUTFIT_OPTIONS[base][0]!;
  const isSatin = base === 'FEMALE' && (index === 0 || index === 3);
  const torsoMat = fabricMat(opt.primary, velvetBump, isSatin);
  const sleeveMat = base === 'FEMALE' && (index === 0 || index === 1 || index === 3) ? fabricMat(opt.secondary, velvetBump, true) : torsoMat;
  const lowerMat = fabricMat(base === 'MALE' && index !== 3 ? '#151822' : opt.primary, velvetBump, isSatin);
  const secMat = fabricMat(opt.secondary, velvetBump, true);
  const gold = goldMat();

  const chestAccents = new THREE.Group();
  const hipSkirt = new THREE.Group();
  let bareLegs = false;

  if (base === 'MALE') {
    const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.064, 0.18, 4), secMat);
    shirtV.rotation.x = Math.PI;
    shirtV.rotation.y = Math.PI / 4;
    shirtV.position.set(0, 0.095, 0.094);
    chestAccents.add(shirtV);

    if (index !== 2) {
      for (const s of [-1, 1]) {
        const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.21, 0.016), index === 0 ? gold : torsoMat);
        lapel.position.set(s * 0.054, 0.075, 0.108);
        lapel.rotation.z = s * 0.21;
        chestAccents.add(lapel);
      }
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.008, 0.01), gold);
      pin.position.set(0.088, 0.1, 0.114);
      chestAccents.add(pin);
    } else {
      const zip = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.34, 0.014), gold);
      zip.position.set(0, 0, 0.115);
      chestAccents.add(zip);
    }

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.146, 0.148, 0.032, 24), new THREE.MeshStandardMaterial({ color: '#181515', roughness: 0.38 }));
    belt.position.set(0, 0.025, 0);
    belt.scale.set(1.06, 1, 0.78);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.03, 0.016), gold);
    buckle.position.set(0, 0.025, 0.116);
    hipSkirt.add(belt, buckle);
  } else {
    // Delicate gold collarbone necklace
    const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.0048, 8, 26), gold);
    necklace.position.set(0, 0.188, 0.016);
    necklace.rotation.x = Math.PI * 0.44;
    chestAccents.add(necklace);

    // Sculpted metallic waist belt hugging natural waist
    const waistBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.116, 0.022, 24), gold);
    waistBelt.position.set(0, 0.055, 0);
    waistBelt.scale.set(1.05, 1, 0.76);
    hipSkirt.add(waistBelt);

    if (index === 0 || index === 3) {
      // Flowing sculpted A-line evening gown (organic Lathe drape!)
      const gownPts = [
        new THREE.Vector2(0.114, 0.055),
        new THREE.Vector2(0.146, -0.04),
        new THREE.Vector2(0.175, -0.22),
        new THREE.Vector2(0.225, -0.46),
        new THREE.Vector2(0.268, -0.68),
      ];
      const gown = new THREE.Mesh(new THREE.LatheGeometry(gownPts, 32), torsoMat);
      gown.material.side = THREE.DoubleSide;
      gown.scale.set(1.04, 1, 0.84);
      gown.castShadow = true;
      hipSkirt.add(gown);
      bareLegs = true;
    } else if (index === 1 || index === 4) {
      // Sculpted bodycon / flared cocktail dress
      const miniPts = [
        new THREE.Vector2(0.114, 0.055),
        new THREE.Vector2(0.148, -0.05),
        new THREE.Vector2(0.165, -0.18),
        new THREE.Vector2(0.182, -0.33),
      ];
      const mini = new THREE.Mesh(new THREE.LatheGeometry(miniPts, 30), torsoMat);
      mini.material.side = THREE.DoubleSide;
      mini.scale.set(1.04, 1, 0.82);
      mini.castShadow = true;
      hipSkirt.add(mini);
      bareLegs = true;
    }
  }

  return { torsoMat, sleeveMat, lowerMat, chestAccents, hipSkirt, bareLegs };
}

/** 5 luxury footwear styles per gender */
export function buildShoeGroup(base: VoiceAvatarBodyBase, index: number): THREE.Group {
  const opt = SHOES_OPTIONS[base][index] ?? SHOES_OPTIONS[base][0]!;
  const group = new THREE.Group();
  const isPatent = index === 0 || (base === 'FEMALE' && index === 3);
  const upperMat = new THREE.MeshPhysicalMaterial({
    color: opt.primary,
    roughness: isPatent ? 0.14 : 0.54,
    metalness: isPatent ? 0.18 : 0.06,
    clearcoat: isPatent ? 0.92 : 0.12,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: opt.secondary, roughness: 0.62 });
  const accentMat = new THREE.MeshStandardMaterial({ color: opt.accent, metalness: 0.82, roughness: 0.22 });

  const vamp = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.115, 6, 14), upperMat);
  vamp.rotation.x = Math.PI / 2;
  vamp.position.set(0, 0.034, 0.046);
  vamp.scale.set(base === 'FEMALE' ? 0.84 : 0.98, 1.0, 0.68);
  vamp.castShadow = true;
  group.add(vamp);

  const sole = new THREE.Mesh(new THREE.BoxGeometry(base === 'FEMALE' ? 0.064 : 0.084, index === 4 ? 0.024 : 0.012, 0.192), soleMat);
  sole.position.set(0, index === 4 ? 0.012 : 0.006, 0.04);
  group.add(sole);

  if (base === 'FEMALE' && (index === 0 || index === 1 || index === 3)) {
    const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.0055, 0.066, 8), upperMat);
    heel.position.set(0, 0.033, -0.042);
    group.add(heel);
  }
  if ((base === 'MALE' && index === 1) || (base === 'FEMALE' && index === 2)) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.044, 0.095, 14), upperMat);
    shaft.position.set(0, 0.085, -0.008);
    group.add(shaft);
  }
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.008, 0.012), accentMat);
  trim.position.set(0, 0.06, 0.062);
  group.add(trim);

  return group;
}
