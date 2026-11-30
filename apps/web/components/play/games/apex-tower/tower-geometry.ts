import * as THREE from 'three';
import { BLOCK_D, BLOCK_H, BLOCK_W, type BlockSkinId } from './tower-types';
import { FACADE_PALETTES, type TowerTextureBank } from './tower-textures';

export interface TowerSharedAssets {
  bodyGeo: THREE.BoxGeometry;
  corniceGeo: THREE.BoxGeometry;
  columnGeo: THREE.BoxGeometry;
  awningGeo: THREE.BoxGeometry;
  roofCapGeo: THREE.BoxGeometry;
  facadeMats: Record<BlockSkinId, THREE.MeshStandardMaterial>;
  corniceMats: Record<BlockSkinId, THREE.MeshStandardMaterial>;
  columnMats: Record<BlockSkinId, THREE.MeshStandardMaterial>;
  goldTrimMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createTowerSharedAssets(textures: TowerTextureBank): TowerSharedAssets {
  const bodyGeo = new THREE.BoxGeometry(BLOCK_W - 0.06, BLOCK_H - 0.24, BLOCK_D - 0.06);
  const corniceGeo = new THREE.BoxGeometry(BLOCK_W + 0.14, 0.14, BLOCK_D + 0.14);
  const columnGeo = new THREE.BoxGeometry(0.22, BLOCK_H - 0.12, 0.22);
  const awningGeo = new THREE.BoxGeometry(BLOCK_W * 0.62, 0.12, 0.42);
  const roofCapGeo = new THREE.BoxGeometry(BLOCK_W * 0.72, 0.12, BLOCK_D * 0.72);

  const skins: BlockSkinId[] = ['LOBBY', 'TERRACOTTA', 'HARBOR', 'SANDSTONE', 'SAGE', 'BRASS', 'TERRACE'];
  const facadeMats = {} as Record<BlockSkinId, THREE.MeshStandardMaterial>;
  const corniceMats = {} as Record<BlockSkinId, THREE.MeshStandardMaterial>;
  const columnMats = {} as Record<BlockSkinId, THREE.MeshStandardMaterial>;

  for (const skin of skins) {
    const pal = FACADE_PALETTES[skin];
    facadeMats[skin] = new THREE.MeshStandardMaterial({
      map: textures.facades[skin],
      roughness: skin === 'TERRACE' ? 0.26 : 0.56,
      metalness: skin === 'TERRACE' || skin === 'BRASS' ? 0.28 : 0.08,
    });
    corniceMats[skin] = new THREE.MeshStandardMaterial({
      map: textures.concrete,
      color: new THREE.Color(pal.cornice),
      roughness: 0.72,
      metalness: 0.06,
    });
    columnMats[skin] = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.wallAccent),
      roughness: 0.62,
      metalness: 0.14,
    });
  }

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe9b85b,
    roughness: 0.32,
    metalness: 0.65,
    emissive: 0x3b2406,
    emissiveIntensity: 0.35,
  });

  return {
    bodyGeo,
    corniceGeo,
    columnGeo,
    awningGeo,
    roofCapGeo,
    facadeMats,
    corniceMats,
    columnMats,
    goldTrimMat,
    dispose: () => {
      bodyGeo.dispose();
      corniceGeo.dispose();
      columnGeo.dispose();
      awningGeo.dispose();
      roofCapGeo.dispose();
      for (const skin of skins) {
        facadeMats[skin].dispose();
        corniceMats[skin].dispose();
        columnMats[skin].dispose();
      }
      goldTrimMat.dispose();
    },
  };
}

/** Builds a detailed multi-part 3D architectural building floor module (cached geos/mats). */
export function buildFloorModule(skin: BlockSkinId, assets: TowerSharedAssets): THREE.Group {
  const group = new THREE.Group();

  const body = new THREE.Mesh(assets.bodyGeo, assets.facadeMats[skin]);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const topCornice = new THREE.Mesh(assets.corniceGeo, assets.corniceMats[skin]);
  topCornice.position.y = BLOCK_H / 2 - 0.07;
  topCornice.castShadow = true;
  topCornice.receiveShadow = true;
  group.add(topCornice);

  const botCornice = new THREE.Mesh(assets.corniceGeo, assets.corniceMats[skin]);
  botCornice.position.y = -BLOCK_H / 2 + 0.07;
  botCornice.castShadow = true;
  botCornice.receiveShadow = true;
  group.add(botCornice);

  // 4 sculpted corner structural pilasters for crisp 3D depth
  const cx = BLOCK_W / 2 - 0.06;
  const cz = BLOCK_D / 2 - 0.06;
  const corners: [number, number][] = [
    [-cx, -cz],
    [cx, -cz],
    [-cx, cz],
    [cx, cz],
  ];
  for (const [x, z] of corners) {
    const col = new THREE.Mesh(assets.columnGeo, assets.columnMats[skin]);
    col.position.set(x, 0, z);
    col.castShadow = true;
    col.receiveShadow = true;
    group.add(col);
  }

  if (skin === 'LOBBY') {
    const awning = new THREE.Mesh(assets.awningGeo, assets.goldTrimMat);
    awning.position.set(0, 0.24, BLOCK_D / 2 + 0.16);
    awning.rotation.x = 0.12;
    awning.castShadow = true;
    group.add(awning);
  } else if (skin === 'TERRACE') {
    const rail = new THREE.Mesh(assets.roofCapGeo, assets.goldTrimMat);
    rail.position.y = BLOCK_H / 2 + 0.04;
    group.add(rail);
  }

  return group;
}

export interface CraneRigHandles {
  root: THREE.Group;
  jibGroup: THREE.Group;
  trolley: THREE.Group;
  pendulumPivot: THREE.Group;
  cableLeft: THREE.Mesh;
  cableRight: THREE.Mesh;
  spreader: THREE.Group;
  slings: THREE.Mesh[];
  beaconMat: THREE.MeshStandardMaterial;
  updateVisuals: (
    pivotX: number,
    pivotY: number,
    angle: number,
    cableLength: number,
    slingRetract: number,
    timeSec: number,
  ) => void;
  dispose: () => void;
}

export function createCraneRig(textures: TowerTextureBank): CraneRigHandles {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const steelAmber = new THREE.MeshStandardMaterial({ color: 0xe69c24, roughness: 0.42, metalness: 0.52 });
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.45, metalness: 0.62 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x9aa7b8, roughness: 0.35, metalness: 0.75 });
  const hazardMat = new THREE.MeshStandardMaterial({ map: textures.hazard, roughness: 0.5, metalness: 0.2 });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xff4d4f,
    emissive: 0xff2a2a,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  disposables.push(steelAmber, steelDark, cableMat, hazardMat, beaconMat);

  // Overhead horizontal crane jib lattice girder
  const jibGroup = new THREE.Group();
  const beamGeo = new THREE.BoxGeometry(20, 0.24, 0.24);
  const strutGeo = new THREE.BoxGeometry(0.14, 0.96, 0.14);
  const diagGeo = new THREE.BoxGeometry(0.1, 1.32, 0.1);
  disposables.push(beamGeo, strutGeo, diagGeo);

  for (const [y, z] of [
    [0.55, -0.42],
    [0.55, 0.42],
    [1.35, 0],
  ] as [number, number][]) {
    const chord = new THREE.Mesh(beamGeo, steelAmber);
    chord.position.set(0, y, z);
    chord.castShadow = true;
    jibGroup.add(chord);
  }

  for (let x = -9; x <= 9; x += 1.5) {
    const sL = new THREE.Mesh(strutGeo, steelAmber);
    sL.position.set(x, 0.95, -0.22);
    sL.rotation.x = 0.38;
    const sR = new THREE.Mesh(strutGeo, steelAmber);
    sR.position.set(x, 0.95, 0.22);
    sR.rotation.x = -0.38;
    jibGroup.add(sL, sR);

    if (x < 9) {
      const diag = new THREE.Mesh(diagGeo, steelDark);
      diag.position.set(x + 0.75, 0.95, 0.22);
      diag.rotation.z = x % 3 === 0 ? 0.68 : -0.68;
      jibGroup.add(diag);
    }
  }

  // Aviation warning beacon on right jib tip
  const beaconGeo = new THREE.SphereGeometry(0.2, 12, 10);
  disposables.push(beaconGeo);
  const beacon = new THREE.Mesh(beaconGeo, beaconMat);
  beacon.position.set(6.5, 1.62, 0);
  jibGroup.add(beacon);

  // Trolley carriage rolling beneath jib
  const trolley = new THREE.Group();
  const trolleyGeo = new THREE.BoxGeometry(1.7, 0.42, 1.05);
  const wheelGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.22, 12);
  disposables.push(trolleyGeo, wheelGeo);
  const trolleyBody = new THREE.Mesh(trolleyGeo, steelDark);
  trolleyBody.position.y = 0.24;
  trolleyBody.castShadow = true;
  trolley.add(trolleyBody);
  for (const wx of [-0.55, 0.55]) {
    const wheel = new THREE.Mesh(wheelGeo, steelAmber);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.44, 0.5);
    trolley.add(wheel);
  }
  jibGroup.add(trolley);
  root.add(jibGroup);

  // Pendulum pivot suspended directly under trolley
  const pendulumPivot = new THREE.Group();
  const cableGeo = new THREE.CylinderGeometry(0.036, 0.036, 1, 8);
  disposables.push(cableGeo);
  const cableLeft = new THREE.Mesh(cableGeo, cableMat);
  const cableRight = new THREE.Mesh(cableGeo, cableMat);
  pendulumPivot.add(cableLeft, cableRight);

  // Spreader hook beam + 4 corner slings
  const spreader = new THREE.Group();
  const barGeo = new THREE.BoxGeometry(2.35, 0.28, 0.46);
  const pulleyGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.24, 14);
  const slingGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.25, 6);
  const clampGeo = new THREE.BoxGeometry(0.18, 0.16, 0.18);
  disposables.push(barGeo, pulleyGeo, slingGeo, clampGeo);

  const bar = new THREE.Mesh(barGeo, hazardMat);
  bar.castShadow = true;
  spreader.add(bar);

  const pulley = new THREE.Mesh(pulleyGeo, steelDark);
  pulley.rotation.x = Math.PI / 2;
  pulley.position.y = 0.24;
  spreader.add(pulley);

  const slings: THREE.Mesh[] = [];
  const slingDirs: [number, number][] = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  for (const [sx, sz] of slingDirs) {
    const sling = new THREE.Mesh(slingGeo, cableMat);
    sling.position.set(sx * 0.96, -0.52, sz * 0.55);
    sling.rotation.z = sx * 0.24;
    sling.rotation.x = -sz * 0.62;
    const clamp = new THREE.Mesh(clampGeo, steelDark);
    clamp.position.y = -0.62;
    sling.add(clamp);
    spreader.add(sling);
    slings.push(sling);
  }
  pendulumPivot.add(spreader);
  root.add(pendulumPivot);

  const updateVisuals = (
    pivotX: number,
    pivotY: number,
    angle: number,
    cableLength: number,
    slingRetract: number,
    timeSec: number,
  ) => {
    jibGroup.position.set(0, pivotY, 0);
    trolley.position.set(pivotX, 0, 0);
    pendulumPivot.position.set(pivotX, pivotY, 0);
    pendulumPivot.rotation.z = angle;

    const spreaderDist = Math.max(1.2, cableLength - BLOCK_H * 0.5 - 0.92 - slingRetract * 1.15);
    cableLeft.scale.set(1, spreaderDist, 1);
    cableLeft.position.set(-0.34, -spreaderDist / 2, 0);
    cableRight.scale.set(1, spreaderDist, 1);
    cableRight.position.set(0.34, -spreaderDist / 2, 0);
    spreader.position.set(0, -spreaderDist, 0);

    const slingScaleY = Math.max(0.28, 1 - slingRetract * 0.72);
    for (let i = 0; i < slings.length; i += 1) {
      const s = slings[i]!;
      s.scale.set(1, slingScaleY, 1);
      s.position.y = -0.52 * slingScaleY;
    }

    beaconMat.emissiveIntensity = 0.75 + Math.sin(timeSec * 4.5) * 0.85;
  };

  return {
    root,
    jibGroup,
    trolley,
    pendulumPivot,
    cableLeft,
    cableRight,
    spreader,
    slings,
    beaconMat,
    updateVisuals,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
