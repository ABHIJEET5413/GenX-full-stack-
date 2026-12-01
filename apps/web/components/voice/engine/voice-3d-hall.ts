'use client';

import * as THREE from 'three';
import { buildCurvedLuxurySofa, buildOlivePlanter } from './voice-3d-furniture';
import {
  createFlutedWalnutTextures,
  createObsidianMarbleTextures,
  createSkylinePanoramaTexture,
  createTravertineTextures,
  createWovenRugTexture,
} from './voice-3d-materials';
import { HALL_BOUNDS, HALL_SEAT_SLOTS } from './voice-3d-types';

export type SeatVisualState = 'OPEN' | 'OCCUPIED' | 'LOCKED' | 'PROXIMITY' | 'MINE';

export type SolarisHallRefs = {
  group: THREE.Group;
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
  doorSpillLight: THREE.SpotLight;
  companionGroup: THREE.Group;
  seatRings: Map<number, THREE.Mesh>;
  seatClickMeshes: Map<THREE.Object3D, number>;
  fireLight: THREE.PointLight;
  emberMesh: THREE.Mesh;
  chandelier: THREE.Group;
  ambientLight: THREE.HemisphereLight;
  mainSpot: THREE.SpotLight;
  bossSpot: THREE.SpotLight;
  coveLights: THREE.Mesh[];
  dispose: () => void;
};

/** Builds the complete Solaris Penthouse 3D Hall, Double Entry Doors, Boss Dais, 6 Sofas & Skyline */
export function buildSolarisPenthouseHall(velvetBump: THREE.Texture, shadowsEnabled: boolean): SolarisHallRefs {
  const group = new THREE.Group();
  const marble = createObsidianMarbleTextures(6);
  const travertine = createTravertineTextures(3);
  const walnut = createFlutedWalnutTextures(6, 2);
  const rugTex = createWovenRugTexture();
  const skylineTex = createSkylinePanoramaTexture();
  const texturesToDispose = [
    marble.map, marble.roughnessMap, marble.bumpMap,
    travertine.map, travertine.roughnessMap, travertine.bumpMap,
    walnut.map, walnut.roughnessMap, walnut.bumpMap,
    rugTex, skylineTex,
  ];

  const floorMat = new THREE.MeshStandardMaterial({
    map: marble.map, roughnessMap: marble.roughnessMap, bumpMap: marble.bumpMap,
    bumpScale: 0.005, roughness: 0.26, metalness: 0.2,
  });
  const travMat = new THREE.MeshStandardMaterial({
    map: travertine.map, roughnessMap: travertine.roughnessMap, bumpMap: travertine.bumpMap,
    bumpScale: 0.008, roughness: 0.54, metalness: 0.06,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnut.map, roughnessMap: walnut.roughnessMap, bumpMap: walnut.bumpMap,
    bumpScale: 0.025, roughness: 0.58, metalness: 0.08,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#e5b869', metalness: 0.88, roughness: 0.22 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#141720', metalness: 0.65, roughness: 0.32 });

  // Floor & Coffered Ceiling
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(21, 24), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 2.2);
  floor.receiveShadow = true;
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(21, 24), new THREE.MeshStandardMaterial({ color: '#0d0f17', roughness: 0.82 }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 5.8, 2.2);
  group.add(ceiling);

  // Woven Rug & Central Travertine Fire-Table
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 8.8), new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.008, 0.35);
  rug.receiveShadow = true;
  group.add(rug);

  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.04, 0.38, 32), travMat);
  tableBase.position.set(0, 0.19, 0.4);
  tableBase.castShadow = true;
  tableBase.receiveShadow = true;
  const tableRim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.024, 10, 48), brassMat);
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.set(0, 0.38, 0.4);
  const emberMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.06, 24),
    new THREE.MeshStandardMaterial({ color: '#ff8a3d', emissive: '#e86820', emissiveIntensity: 2.2, roughness: 0.4 }),
  );
  emberMesh.position.set(0, 0.39, 0.4);
  const fireGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.24, 28, 1, true),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 0.85, roughness: 0.06, transparent: true, opacity: 0.32 }),
  );
  fireGlass.position.set(0, 0.5, 0.4);
  group.add(tableBase, tableRim, emberMesh, fireGlass);

  // Raised Travertine Dais & Twin Sculptural Floor Lamps for Boss Sofa
  const dais = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.24, 3.2), travMat);
  dais.position.set(0.65, 0.12, -6.15);
  dais.receiveShadow = true;
  dais.castShadow = true;
  const daisTrim = new THREE.Mesh(new THREE.BoxGeometry(7.88, 0.025, 3.28), brassMat);
  daisTrim.position.set(0.65, 0.242, -6.15);
  group.add(dais, daisTrim);

  for (const sx of [-1.65, 1.48]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 2.15, 12), brassMat);
    pole.position.set(sx, 1.32, -6.75);
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 18, 16),
      new THREE.MeshStandardMaterial({ color: '#fff4dd', emissive: '#ffcf7d', emissiveIntensity: 1.9, roughness: 0.2 }),
    );
    orb.position.set(sx, 2.42, -6.75);
    group.add(pole, orb);
  }

  // Fluted Walnut Walls, Indirect Coves, Backlit Onyx Bar & Console
  const coveLights: THREE.Mesh[] = [];
  const coveMat = new THREE.MeshBasicMaterial({ color: '#f3cb83' });
  for (const sx of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.8, 17.5), walnutMat);
    wall.position.set(sx * 9.5, 2.9, -0.5);
    wall.receiveShadow = true;
    const cove = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 15.8), coveMat);
    cove.position.set(sx * 9.22, 5.45, -0.5);
    group.add(wall, cove);
    coveLights.push(cove);
  }

  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 4.4), travMat);
  bar.position.set(8.35, 0.58, -0.6);
  bar.castShadow = true;
  const onyxGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 4.1), new THREE.MeshBasicMaterial({ color: '#e5a454' }));
  onyxGlow.position.set(7.76, 0.85, -0.6);
  onyxGlow.rotation.y = -Math.PI / 2;
  coveLights.push(onyxGlow);
  const consoleTable = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.92, 3.8), darkMetalMat);
  consoleTable.position.set(-8.45, 0.46, -0.6);
  consoleTable.castShadow = true;
  group.add(bar, onyxGlow, consoleTable);

  // Panoramic Twilight Skyline Window (North Wall)
  const skylineArc = new THREE.Mesh(
    new THREE.CylinderGeometry(24, 24, 15, 48, 1, true, Math.PI * 0.65, Math.PI * 0.7),
    new THREE.MeshBasicMaterial({ map: skylineTex, side: THREE.BackSide }),
  );
  skylineArc.position.set(0, 2.8, 7.5);
  group.add(skylineArc);
  for (let mx = -9; mx <= 9; mx += 3) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.8, 0.18), darkMetalMat);
    mullion.position.set(mx, 2.9, -8.75);
    group.add(mullion);
  }
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(18.6, 5.6),
    new THREE.MeshPhysicalMaterial({ color: '#b4d0ff', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.11 }),
  );
  glassPane.position.set(0, 2.85, -8.72);
  group.add(glassPane);

  // South Entry Wall + Hinged Double Walnut & Brass Doors + Entry Foyer
  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(7.9, 5.8, 0.42), walnutMat);
    sideWall.position.set(sx * 5.65, 2.9, HALL_BOUNDS.doorZ);
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.55, 0.52), brassMat);
    jamb.position.set(sx * 1.72, 1.77, HALL_BOUNDS.doorZ);
    const foyerWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.8, 5.8), walnutMat);
    foyerWall.position.set(sx * 3.2, 2.9, 10.3);
    group.add(sideWall, jamb, foyerWall);
  }
  const headerWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.3, 0.42), walnutMat);
  headerWall.position.set(0, 4.65, HALL_BOUNDS.doorZ);
  const portalTop = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.16, 0.52), brassMat);
  portalTop.position.set(0, 3.52, HALL_BOUNDS.doorZ);
  const foyerLight = new THREE.PointLight('#ffcf86', 2.4, 9);
  foyerLight.position.set(0, 3.8, 9.6);
  group.add(headerWall, portalTop, foyerLight);

  const buildDoorLeaf = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 1.62, 0, HALL_BOUNDS.doorZ);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.58, 3.45, 0.14), walnutMat);
    leaf.position.set(-side * 0.8, 1.725, 0);
    leaf.castShadow = true;
    const frameInset = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.85, 0.16), brassMat);
    frameInset.position.set(-side * 0.8, 1.74, 0);
    const centerPanel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.75, 0.175), walnutMat);
    centerPanel.position.set(-side * 0.8, 1.74, 0);
    pivot.add(leaf, frameInset, centerPanel);
    for (const sz of [-0.14, 0.14]) {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.15, 10), brassMat);
      handle.position.set(-side * 1.38, 1.48, sz);
      pivot.add(handle);
    }
    return pivot;
  };
  const leftDoorPivot = buildDoorLeaf(-1);
  const rightDoorPivot = buildDoorLeaf(1);
  group.add(leftDoorPivot, rightDoorPivot);

  // Brass Ring Chandelier & 4 Olive Planters
  const chandelier = new THREE.Group();
  chandelier.position.set(0, 4.65, 0.4);
  for (const [r, yOff] of [[2.1, 0], [1.35, -0.32], [0.68, -0.58]] as const) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(r, 0.032, 12, 64), brassMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = yOff;
    const glowHoop = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 64), new THREE.MeshBasicMaterial({ color: '#ffebd0' }));
    glowHoop.rotation.x = Math.PI / 2;
    glowHoop.position.y = yOff - 0.028;
    chandelier.add(hoop, glowHoop);
  }
  group.add(
    chandelier,
    buildOlivePlanter(-7.5, -6.4, brassMat),
    buildOlivePlanter(7.5, -6.4, brassMat),
    buildOlivePlanter(-7.6, 5.4, brassMat),
    buildOlivePlanter(7.6, 5.4, brassMat),
  );

  // Sofas: Boss Sofa (0), Dynamic Companion Seat (100), 6 Player Sofas (1..6)
  const seatRings = new Map<number, THREE.Mesh>();
  const seatClickMeshes = new Map<THREE.Object3D, number>();
  let companionGroup = new THREE.Group();
  for (const slot of HALL_SEAT_SLOTS) {
    const built = buildCurvedLuxurySofa(slot, velvetBump, brassMat, darkMetalMat);
    seatRings.set(slot.seatIndex, built.ring);
    seatClickMeshes.set(built.hitBox, slot.seatIndex);
    if (slot.seatIndex === 100) {
      companionGroup = built.group;
      companionGroup.visible = false;
    }
    group.add(built.group);
  }

  // Penthouse Lighting Rig
  const ambientLight = new THREE.HemisphereLight('#ffe7c7', '#131d36', 0.92);
  const mainSpot = new THREE.SpotLight('#ffddb0', 5.8, 28, Math.PI * 0.48, 0.65, 1.1);
  mainSpot.position.set(0, 5.5, 0.5);
  mainSpot.target.position.set(0, 0, 0.4);
  mainSpot.castShadow = shadowsEnabled;
  mainSpot.shadow.mapSize.set(1024, 1024);
  mainSpot.shadow.bias = -0.0006;

  const bossSpot = new THREE.SpotLight('#f5cb7f', 4.6, 18, Math.PI * 0.34, 0.6, 1.2);
  bossSpot.position.set(0, 5.3, -3.5);
  bossSpot.target.position.set(0, 0.4, -6.0);

  const fireLight = new THREE.PointLight('#ff8f42', 3.2, 11, 1.4);
  fireLight.position.set(0, 0.95, 0.4);

  const doorSpillLight = new THREE.SpotLight('#ffd699', 0.0, 14, Math.PI * 0.36, 0.7, 1.2);
  doorSpillLight.position.set(0, 3.2, 5.8);
  doorSpillLight.target.position.set(0, 0.2, 10.6);
  group.add(ambientLight, mainSpot, mainSpot.target, bossSpot, bossSpot.target, fireLight, doorSpillLight, doorSpillLight.target);

  const dispose = () => {
    texturesToDispose.forEach((t) => t.dispose());
    group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
  };

  return {
    group, leftDoorPivot, rightDoorPivot, doorSpillLight, companionGroup,
    seatRings, seatClickMeshes, fireLight, emberMesh, chandelier,
    ambientLight, mainSpot, bossSpot, coveLights, dispose,
  };
}

const ATMOSPHERE_PALETTES: Record<string, { main: string; cove: string; sky: string }> = {
  GOLDEN_PAVILION: { main: '#ffddb0', cove: '#f3cb83', sky: '#ffe7c7' },
  AETHER_AURORA: { main: '#c9f5ee', cove: '#4fd1c5', sky: '#b6f0e8' },
  CELESTIAL_DUSK: { main: '#ffcfab', cove: '#f28b6e', sky: '#f8d2ba' },
  MIDNIGHT_GARDEN: { main: '#d2f5df', cove: '#52c48c', sky: '#c6ebd5' },
  NEBULA_VELVET: { main: '#e2d2ff', cove: '#b794f4', sky: '#d9c6ff' },
  STARLIGHT_HARBOR: { main: '#cfe8ff', cove: '#63b3ed', sky: '#c9e4ff' },
};

/** Animates fire-table glow, chandelier shimmer, atmosphere lighting & sofa status rings */
export function updateHallAtmosphere(
  hall: SolarisHallRefs,
  backgroundId: string,
  elapsed: number,
  companionEnabled: boolean,
  seatStates: Map<number, SeatVisualState>,
  mythicDimFactor = 0,
): void {
  hall.companionGroup.visible = companionEnabled;
  const pal = ATMOSPHERE_PALETTES[backgroundId] ?? ATMOSPHERE_PALETTES.GOLDEN_PAVILION!;
  const dim = 1 - mythicDimFactor * 0.65;
  hall.mainSpot.color.set(pal.main);
  hall.mainSpot.intensity = 5.6 * dim;
  hall.bossSpot.intensity = 4.5 * dim;
  hall.ambientLight.color.set(pal.sky);
  hall.ambientLight.intensity = 0.92 * dim;
  for (const cove of hall.coveLights) (cove.material as THREE.MeshBasicMaterial).color.set(pal.cove);

  const flicker = 1 + Math.sin(elapsed * 7.2) * 0.1 + Math.cos(elapsed * 11.4) * 0.06;
  hall.fireLight.intensity = 3.2 * flicker;
  (hall.emberMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.0 * flicker;
  hall.chandelier.rotation.y = Math.sin(elapsed * 0.25) * 0.03;

  for (const [seatIdx, ring] of hall.seatRings.entries()) {
    const st = seatStates.get(seatIdx) ?? 'OPEN';
    const mat = ring.material as THREE.MeshBasicMaterial;
    if (st === 'PROXIMITY') { mat.color.set('#fde68a'); mat.opacity = 0.72 + Math.sin(elapsed * 8) * 0.22; }
    else if (st === 'MINE') { mat.color.set('#e5b869'); mat.opacity = 0.65; }
    else if (st === 'OCCUPIED') { mat.color.set('#d97736'); mat.opacity = 0.34; }
    else if (st === 'LOCKED') { mat.color.set('#64748b'); mat.opacity = 0.22; }
    else { mat.color.set(seatIdx === 0 ? '#e5b869' : '#5eead4'); mat.opacity = 0.36 + Math.sin(elapsed * 2.4 + seatIdx) * 0.08; }
  }
}
