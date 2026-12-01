'use client';

import * as THREE from 'three';
import {
  cloneFurnitureModel,
  createContactShadowPlane,
  loadImageTexture,
  loadPbrTextureSet,
} from './voice-3d-assets';
import {
  buildBotanicalPlanter,
  buildCentralCoffeeTable,
  buildEndTableWithLamp,
  buildPhotorealSeatSlot,
  buildPleatedCurtainPanel,
} from './voice-3d-furniture';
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
  lampLights: THREE.PointLight[];
  ambientLight: THREE.HemisphereLight;
  mainSpot: THREE.DirectionalLight;
  bossSpot: THREE.SpotLight;
  coveLights: THREE.Mesh[];
  dispose: () => void;
};

/**
 * Builds the Photorealistic Twilight Sky-Penthouse Hall:
 * - Poly Haven CC0 PBR marble tile perimeter + plush cream woven lounge rug
 * - Floor-to-ceiling panoramic twilight waterfront windows + pleated sheer curtains
 * - Upper glass-balustrade mezzanine balcony + veined marble art wall with gallery canvas
 * - Real photoscanned CC0 sofas, wingback Boss Chair, Companion Chair, coffee table & plants
 * - Hinged double walnut & brass entry doors for the 4.2s cinematic entrance
 */
export function buildSolarisPenthouseHall(_velvetBump: THREE.Texture, shadowsEnabled: boolean): SolarisHallRefs {
  let disposed = false;
  const isDisposed = () => disposed;
  const group = new THREE.Group();

  const floorPbr = loadPbrTextureSet('marble_01', 4, 4);
  const rugPbr = loadPbrTextureSet('curly_teddy_natural', 6, 5);
  const walnutPbr = loadPbrTextureSet('american_walnut_veneer', 3, 2);
  const wallMarblePbr = loadPbrTextureSet('marble_01', 2, 2);
  const skylineTex = loadImageTexture('/voice-3d/textures/skyline-waterfront.jpg', 1, 1, true);
  const artTex = loadImageTexture('/voice-3d/textures/penthouse-art.jpg', 1, 1, true);

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorPbr.map, normalMap: floorPbr.normalMap, roughnessMap: floorPbr.roughnessMap,
    color: '#1f2532', roughness: 0.24, metalness: 0.16, envMapIntensity: 0.85,
  });
  const rugMat = new THREE.MeshStandardMaterial({
    map: rugPbr.map, normalMap: rugPbr.normalMap, roughnessMap: rugPbr.roughnessMap,
    normalScale: new THREE.Vector2(1.15, 1.15), color: '#8f8476', roughness: 0.95, metalness: 0.0,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutPbr.map, normalMap: walnutPbr.normalMap, roughnessMap: walnutPbr.roughnessMap,
    color: '#6e503a', roughness: 0.52, metalness: 0.04, envMapIntensity: 0.65,
  });
  const marbleWallMat = new THREE.MeshStandardMaterial({
    map: wallMarblePbr.map, normalMap: wallMarblePbr.normalMap, roughnessMap: wallMarblePbr.roughnessMap,
    color: '#b4ada4', roughness: 0.34, metalness: 0.08, envMapIntensity: 0.85,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#171b24', metalness: 0.72, roughness: 0.32 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#cfa55c', metalness: 0.88, roughness: 0.24 });
  const plasterMat = new THREE.MeshStandardMaterial({ color: '#222022', roughness: 0.86, metalness: 0.02 });
  const coveLights: THREE.Mesh[] = [];
  const coveMat = new THREE.MeshStandardMaterial({ color: '#fff2db', emissive: '#ffc980', emissiveIntensity: 1.45, roughness: 0.4 });

  // 1. Dark Polished Marble Tile Perimeter Floor & Thick Plush Lounge Rug
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(21, 23), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 2.2);
  floor.receiveShadow = true;
  group.add(floor);

  const rug = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.018, 9.4), rugMat);
  rug.position.set(0, 0.009, -0.5);
  rug.receiveShadow = true;
  group.add(rug);

  // 2. Architectural Recessed Cove Ceiling
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(21, 22), plasterMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 5.55, 2.0);
  group.add(ceiling);

  for (const [cx, cz, w, d] of [
    [-2.5, -5.8, 12.2, 0.14], [-2.5, 4.6, 12.2, 0.14],
    [-8.4, -0.6, 0.14, 10.6], [3.6, -0.6, 0.14, 10.6],
  ] as const) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), coveMat);
    strip.position.set(cx, 5.44, cz);
    coveLights.push(strip);
    group.add(strip);
  }

  // 3. Panoramic Twilight Waterfront Skyline Backdrop (un-fogged so skyscrapers & river reflections stay crystal sharp!)
  const skylineMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(20, 20, 14.2, 64, 1, true, Math.PI * 0.42, Math.PI * 1.05),
    new THREE.MeshBasicMaterial({ map: skylineTex, side: THREE.BackSide, fog: false }),
  );
  skylineMesh.position.set(0.8, 2.35, 3.2);
  group.add(skylineMesh);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#9dbce0', roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.06, envMapIntensity: 1.0,
  });

  // North window wall (z = -7.6)
  for (let mx = -8.8; mx <= 8.8; mx += 2.93) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.6, 0.16), steelMat);
    mullion.position.set(mx, 2.8, -7.6);
    group.add(mullion);
  }
  const northTransom = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.12, 0.16), steelMat);
  northTransom.position.set(0, 3.85, -7.6);
  const northGlass = new THREE.Mesh(new THREE.PlaneGeometry(18.0, 5.5), glassMat);
  northGlass.position.set(0, 2.78, -7.56);
  group.add(northTransom, northGlass);

  // West window wall (x = -8.9)
  for (let mz = -7.4; mz <= 7.2; mz += 2.92) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.6, 0.12), steelMat);
    mullion.position.set(-8.9, 2.8, mz);
    group.add(mullion);
  }
  const westGlass = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 5.5), glassMat);
  westGlass.rotation.y = Math.PI / 2;
  westGlass.position.set(-8.86, 2.78, -0.1);
  group.add(westGlass);

  // Pleated Sheer Taupe Floor-to-Ceiling Curtains Framing Window Corners & Columns
  for (const [cx, cz, ry, w] of [
    [-8.1, -7.25, 0, 1.35], [4.1, -7.25, 0, 1.25], [-8.55, 6.2, Math.PI / 2, 1.45], [-8.55, -6.2, Math.PI / 2, 1.25],
  ] as const) {
    const cur = buildPleatedCurtainPanel(w, 5.45);
    cur.position.set(cx, 2.74, cz);
    cur.rotation.y = ry;
    group.add(cur);
  }

  // 4. East Architectural Wing: Warm Walnut Pillars, Veined Marble Gallery Wall, Art & Upper Glass Mezzanine
  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.6, 15.2), marbleWallMat);
  eastWall.position.set(9.1, 2.8, -0.1);
  eastWall.receiveShadow = true;
  group.add(eastWall);

  // Walnut architectural columns + recessed vertical golden light strip
  for (const [px, pz, sx, sz] of [[4.75, -7.2, 0.65, 0.65], [8.85, -4.4, 0.48, 1.4], [8.85, 3.8, 0.48, 1.8]] as const) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(sx, 5.6, sz), walnutMat);
    col.position.set(px, 2.8, pz);
    col.castShadow = true;
    col.receiveShadow = true;
    group.add(col);
  }
  const verticalGlow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.9, 0.09), coveMat);
  verticalGlow.position.set(8.88, 2.6, -3.55);
  coveLights.push(verticalGlow);
  group.add(verticalGlow);

  // Framed Abstract Penthouse Gallery Canvas on Marble Feature Wall
  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.78, 3.08), brassMat);
  artFrame.position.set(8.88, 2.35, 0.1);
  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(2.96, 1.66),
    new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.65, metalness: 0.08 }),
  );
  artCanvas.rotation.y = -Math.PI / 2;
  artCanvas.position.set(8.83, 2.35, 0.1);
  group.add(artFrame, artCanvas);

  // Upper Mezzanine Balcony Overlooking East Wing (steel fascia + smoked-glass balustrade)
  const mezzBeam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 14.2), steelMat);
  mezzBeam.position.set(7.45, 3.72, -0.2);
  const mezzSoffit = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.06, 13.6), coveMat);
  mezzSoffit.position.set(7.45, 3.57, -0.2);
  coveLights.push(mezzSoffit);
  const mezzGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 1.05, 13.8),
    new THREE.MeshPhysicalMaterial({ color: '#7084a0', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.28 }),
  );
  mezzGlass.position.set(5.9, 4.38, -0.2);
  const mezzRail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 13.9), brassMat);
  mezzRail.position.set(5.9, 4.92, -0.2);
  group.add(mezzBeam, mezzSoffit, mezzGlass, mezzRail);

  // Accent background lounge vignette on east marble nook
  void cloneFurnitureModel('modern_arm_chair_01', 0.92, { tintHex: '#cfc5b6' }).then((acc) => {
    if (!acc || isDisposed()) return;
    acc.position.set(7.2, 0.01, -4.4);
    acc.rotation.y = -0.8;
    group.add(acc, createContactShadowPlane(1.15, 1.15, 0.6));
  });

  // 5. South Entry Wall + Hinged Double Walnut & Brass Doors + Entry Foyer
  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(7.7, 5.6, 0.4), walnutMat);
    sideWall.position.set(sx * 5.55, 2.8, HALL_BOUNDS.doorZ);
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.55, 0.5), brassMat);
    jamb.position.set(sx * 1.72, 1.77, HALL_BOUNDS.doorZ);
    const foyerWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.6, 5.6), walnutMat);
    foyerWall.position.set(sx * 3.1, 2.8, 10.2);
    group.add(sideWall, jamb, foyerWall);
  }
  const headerWall = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.1, 0.4), walnutMat);
  headerWall.position.set(0, 4.55, HALL_BOUNDS.doorZ);
  const portalTop = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.15, 0.5), brassMat);
  portalTop.position.set(0, 3.52, HALL_BOUNDS.doorZ);
  const foyerLight = new THREE.PointLight('#ffd69c', 3.0, 9.5);
  foyerLight.position.set(0, 3.8, 9.4);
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
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.12, 10), brassMat);
      handle.position.set(-side * 1.38, 1.48, sz);
      pivot.add(handle);
    }
    return pivot;
  };
  const leftDoorPivot = buildDoorLeaf(-1);
  const rightDoorPivot = buildDoorLeaf(1);
  group.add(leftDoorPivot, rightDoorPivot);

  // 6. Photoscanned CC0 Furniture Ensemble (Central Coffee Table, Lamps, Botanicals & 8 Seats)
  group.add(
    buildCentralCoffeeTable(isDisposed),
    buildBotanicalPlanter(-7.1, -5.8, 1.38, isDisposed),
    buildBotanicalPlanter(7.0, -5.6, 1.32, isDisposed),
    buildBotanicalPlanter(-7.2, 5.2, 1.28, isDisposed),
    buildBotanicalPlanter(7.2, 5.2, 1.25, isDisposed),
  );

  const lampLeft = buildEndTableWithLamp(-1.95, -4.55, brassMat, isDisposed);
  const lampRight = buildEndTableWithLamp(2.95, -4.15, brassMat, isDisposed);
  group.add(lampLeft.group, lampRight.group);

  const seatRings = new Map<number, THREE.Mesh>();
  const seatClickMeshes = new Map<THREE.Object3D, number>();
  let companionGroup = new THREE.Group();
  for (const slot of HALL_SEAT_SLOTS) {
    const built = buildPhotorealSeatSlot(slot, isDisposed);
    seatRings.set(slot.seatIndex, built.ring);
    seatClickMeshes.set(built.hitBox, slot.seatIndex);
    if (slot.seatIndex === 100) {
      companionGroup = built.group;
      companionGroup.visible = false;
    }
    group.add(built.group);
  }

  // 7. Moody Twilight + Warm Architectural Lamp Lighting Rig
  const ambientLight = new THREE.HemisphereLight('#96b7e6', '#2a1f18', 0.44);

  // Cool twilight key light pouring from panoramic waterfront windows
  const mainSpot = new THREE.DirectionalLight('#a7c4ee', 1.18);
  mainSpot.position.set(-7.5, 6.4, -8.5);
  mainSpot.target.position.set(0.5, 0.3, 0.4);
  mainSpot.castShadow = shadowsEnabled;
  mainSpot.shadow.mapSize.set(1024, 1024);
  mainSpot.shadow.camera.near = 1;
  mainSpot.shadow.camera.far = 26;
  mainSpot.shadow.camera.left = -9.5;
  mainSpot.shadow.camera.right = 9.5;
  mainSpot.shadow.camera.top = 9.5;
  mainSpot.shadow.camera.bottom = -9.5;
  mainSpot.shadow.bias = -0.0004;
  mainSpot.shadow.normalBias = 0.03;

  // Warm overhead gallery spotlight centered over conversation rug & wingback Boss Chair
  const bossSpot = new THREE.SpotLight('#ffd29b', 4.8, 20, Math.PI * 0.5, 0.78, 1.25);
  bossSpot.position.set(0.2, 5.25, -0.6);
  bossSpot.target.position.set(0, 0.2, -1.4);

  // Mezzanine warm architectural cove bounce
  const mezzFill = new THREE.PointLight('#ffbe74', 3.1, 13, 1.5);
  mezzFill.position.set(6.5, 3.1, 0.2);

  // Golden entry spill light when double walnut doors swing open
  const doorSpillLight = new THREE.SpotLight('#ffd89c', 0.0, 14, Math.PI * 0.36, 0.7, 1.2);
  doorSpillLight.position.set(0, 3.2, 5.8);
  doorSpillLight.target.position.set(0, 0.2, 10.6);

  group.add(
    ambientLight, mainSpot, mainSpot.target, bossSpot, bossSpot.target,
    mezzFill, doorSpillLight, doorSpillLight.target,
  );

  const dispose = () => {
    disposed = true;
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
    seatRings, seatClickMeshes, lampLights: [lampLeft.light, lampRight.light],
    ambientLight, mainSpot, bossSpot, coveLights, dispose,
  };
}

const ATMOSPHERE_PALETTES: Record<string, { main: string; cove: string; sky: string }> = {
  GOLDEN_PAVILION: { main: '#c4daf5', cove: '#ffcf8f', sky: '#dce7f7' },
  AETHER_AURORA: { main: '#b8f0ea', cove: '#7fe3d8', sky: '#c8f2ee' },
  CELESTIAL_DUSK: { main: '#ffd2b3', cove: '#f6a87d', sky: '#f5d8c4' },
  MIDNIGHT_GARDEN: { main: '#c7edd6', cove: '#9de0b5', sky: '#d4f0df' },
  NEBULA_VELVET: { main: '#d8c9ff', cove: '#c7aff7', sky: '#e0d6fa' },
  STARLIGHT_HARBOR: { main: '#b8d7ff', cove: '#93c5fd', sky: '#d1e4ff' },
};

/** Animates twilight lounge atmosphere, table lamp glow & subtle proximity floor rings */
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
  const dim = 1 - mythicDimFactor * 0.58;
  hall.mainSpot.color.set(pal.main);
  hall.mainSpot.intensity = 1.18 * dim;
  hall.bossSpot.intensity = 4.8 * dim;
  hall.ambientLight.color.set(pal.sky);
  hall.ambientLight.intensity = 0.44 * dim;
  for (const cove of hall.coveLights) {
    (cove.material as THREE.MeshStandardMaterial).emissive.set(pal.cove);
  }
  const lampWave = 1 + Math.sin(elapsed * 2.1) * 0.03;
  for (const l of hall.lampLights) l.intensity = 3.2 * lampWave * dim;

  for (const [seatIdx, ring] of hall.seatRings.entries()) {
    const st = seatStates.get(seatIdx) ?? 'OPEN';
    const mat = ring.material as THREE.MeshBasicMaterial;
    if (st === 'PROXIMITY') { mat.color.set('#f5d08a'); mat.opacity = 0.52 + Math.sin(elapsed * 6) * 0.14; }
    else if (st === 'MINE') { mat.color.set('#e5b869'); mat.opacity = 0.24; }
    else if (st === 'LOCKED') { mat.color.set('#64748b'); mat.opacity = 0.12; }
    else { mat.color.set('#f5efe6'); mat.opacity = 0.0; }
  }
}
