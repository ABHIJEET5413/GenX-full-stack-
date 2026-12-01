'use client';

import * as THREE from 'three';
import { cloneFurnitureModel, createContactShadowPlane } from './voice-3d-assets';
import type { HallSeatGeometry } from './voice-3d-types';

/**
 * Mounts a photorealistic CC0 Poly Haven luxury seat (ArmChair_01 Wingback Boss Chair,
 * modern_arm_chair_01 Leader Companion Chair, or Sofa_01 cream-linen Player Sofa)
 * with baked ground contact shadow, click hitbox, and subtle proximity ring.
 */
export function buildPhotorealSeatSlot(
  seat: HallSeatGeometry,
  isDisposed: () => boolean,
): { group: THREE.Group; ring: THREE.Mesh; hitBox: THREE.Mesh } {
  const isBoss = seat.kind === 'BOSS';
  const isCompanion = seat.kind === 'COMPANION';
  const group = new THREE.Group();
  group.position.set(seat.x, seat.y, seat.z);
  group.rotation.y = seat.yaw;

  const shadowW = isBoss ? 1.55 : isCompanion ? 1.35 : 2.35;
  const shadowD = isBoss ? 1.45 : isCompanion ? 1.35 : 1.35;
  group.add(createContactShadowPlane(shadowW, shadowD, 0.72));

  // Subtle architectural interaction ring (invisible/ultra-subtle until player approaches)
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(isBoss ? 0.72 : isCompanion ? 0.64 : 0.95, isBoss ? 0.77 : isCompanion ? 0.69 : 1.0, 48),
    new THREE.MeshBasicMaterial({
      color: isBoss ? '#e5b869' : '#f5efe6',
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.025, 0.14);
  group.add(ring);

  const hitW = isBoss ? 1.25 : isCompanion ? 1.1 : 2.05;
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(hitW, 1.3, 1.15),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
  );
  hitBox.position.set(0, 0.65, 0);
  group.add(hitBox);

  const modelId = isBoss ? 'ArmChair_01' : isCompanion ? 'modern_arm_chair_01' : 'Sofa_01';
  const scale = isBoss ? 1.22 : isCompanion ? 1.04 : 1.2;
  const tintHex = isBoss ? '#dfd7cb' : isCompanion ? '#d8cfc2' : '#ddd4c8';

  void cloneFurnitureModel(modelId, scale, { tintHex }).then((mesh) => {
    if (!mesh || isDisposed()) return;
    // Slight offset so avatar's seated pelvis lands naturally on the cushion center
    mesh.position.set(0, 0.015, isBoss ? -0.14 : -0.1);
    group.add(mesh);

    // Accent throw pillows on player sofas for cozy lived-in luxury
    if (!isBoss && !isCompanion) {
      void cloneFurnitureModel('throw_pillows_01', 0.62, { tintHex: '#c8b8a4' }).then((pil) => {
        if (!pil || isDisposed()) return;
        pil.position.set(-0.62, 0.46, -0.16);
        pil.rotation.y = 0.4;
        group.add(pil);
      });
    }
  });

  return { group, ring, hitBox };
}

/** Luxury stone & walnut central coffee table with floral ceramic vase and art books */
export function buildCentralCoffeeTable(isDisposed: () => boolean): THREE.Group {
  const g = new THREE.Group();
  g.position.set(0, 0.015, -0.45);
  g.add(createContactShadowPlane(2.25, 1.45, 0.72));

  void cloneFurnitureModel('modern_coffee_table_01', 1.38).then((table) => {
    if (!table || isDisposed()) return;
    table.rotation.y = Math.PI / 2;
    g.add(table);
  });

  void cloneFurnitureModel('ceramic_vase_01', 0.85, { tintHex: '#ede7dd' }).then((vase) => {
    if (!vase || isDisposed()) return;
    vase.position.set(-0.26, 0.54, -0.05);
    g.add(vase);

    // Soft organic white floral arrangement emerging from ceramic vase
    const stemMat = new THREE.MeshStandardMaterial({ color: '#3b5239', roughness: 0.78 });
    const petalMat = new THREE.MeshStandardMaterial({ color: '#f7f3eb', roughness: 0.52 });
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.24, 6), stemMat);
      stem.position.set(-0.26 + Math.cos(a) * 0.05, 0.92, -0.05 + Math.sin(a) * 0.05);
      stem.rotation.set(Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28);
      const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 1), petalMat);
      bloom.position.set(-0.26 + Math.cos(a) * 0.09, 1.02 + (i % 2) * 0.04, -0.05 + Math.sin(a) * 0.09);
      g.add(stem, bloom);
    }
  });

  // Stacked minimalist architectural coffee-table art books
  const book1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.036, 0.24),
    new THREE.MeshStandardMaterial({ color: '#242730', roughness: 0.55 }),
  );
  book1.position.set(0.34, 0.558, 0.08);
  book1.rotation.y = -0.18;
  book1.castShadow = true;
  const book2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.27, 0.028, 0.2),
    new THREE.MeshStandardMaterial({ color: '#dfd6c7', roughness: 0.62 }),
  );
  book2.position.set(0.35, 0.59, 0.07);
  book2.rotation.y = 0.09;
  book2.castShadow = true;
  g.add(book1, book2);

  return g;
}

/** Walnut side table topped with a glowing warm linen-shade designer table lamp */
export function buildEndTableWithLamp(
  x: number,
  z: number,
  brassMat: THREE.MeshStandardMaterial,
  isDisposed: () => boolean,
): { group: THREE.Group; light: THREE.PointLight; shadeMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  g.position.set(x, 0.015, z);
  g.add(createContactShadowPlane(1.05, 1.05, 0.65));

  void cloneFurnitureModel('side_table_01', 1.12).then((tbl) => {
    if (!tbl || isDisposed()) return;
    g.add(tbl);
  });

  // Designer ceramic & brass lamp base + glowing warm linen drum shade
  const lampBase = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.095, 0), new THREE.Vector2(0.11, 0.07),
      new THREE.Vector2(0.085, 0.22), new THREE.Vector2(0.035, 0.34),
      new THREE.Vector2(0.025, 0.42),
    ], 24),
    new THREE.MeshStandardMaterial({ color: '#2b2420', roughness: 0.28, metalness: 0.38 }),
  );
  lampBase.position.y = 0.615;
  lampBase.castShadow = true;

  const brassNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 14), brassMat);
  brassNeck.position.y = 1.04;

  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#fff3dd',
    emissive: '#ffcf86',
    emissiveIntensity: 1.55,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.215, 0.29, 32, 1, true), shadeMat);
  shade.position.y = 1.16;

  const light = new THREE.PointLight('#ffca80', 4.2, 9.5, 1.55);
  light.position.set(0, 1.14, 0);

  g.add(lampBase, brassNeck, shade, light);
  return { group: g, light, shadeMat };
}

/** Photoscanned CC0 botanical indoor tree planter */
export function buildBotanicalPlanter(x: number, z: number, scale: number, isDisposed: () => boolean): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.add(createContactShadowPlane(1.15 * scale, 1.15 * scale, 0.68));
  void cloneFurnitureModel('potted_plant_01', scale).then((plant) => {
    if (!plant || isDisposed()) return;
    g.add(plant);
  });
  return g;
}

/** Softly pleated floor-to-ceiling sheer taupe linen curtain panel */
export function buildPleatedCurtainPanel(width: number, height: number): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, height, 28, 12);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const wave = Math.sin(x * 13.5) * 0.085 + Math.sin(x * 6.2 + y * 0.4) * 0.025;
    pos.setZ(i, wave);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#b8aea0',
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.65,
    sheenColor: new THREE.Color('#e6dfd4'),
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
