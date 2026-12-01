'use client';

import * as THREE from 'three';
import type { HallSeatGeometry } from './voice-3d-types';

/** Builds a luxury tufted velvet sofa (Boss Sofa, Leader Companion Chair, or Player Sofa) */
export function buildCurvedLuxurySofa(
  seat: HallSeatGeometry,
  velvetBump: THREE.Texture,
  brassMat: THREE.MeshStandardMaterial,
  darkWoodMat: THREE.MeshStandardMaterial,
): { group: THREE.Group; ring: THREE.Mesh; hitBox: THREE.Mesh } {
  const isBoss = seat.kind === 'BOSS';
  const isCompanion = seat.kind === 'COMPANION';
  const group = new THREE.Group();
  group.position.set(seat.x, seat.y, seat.z);
  group.rotation.y = seat.yaw;

  const velvetHex = isBoss ? '#241825' : isCompanion ? '#2d231c' : '#1f2433';
  const cushionMat = new THREE.MeshPhysicalMaterial({
    color: velvetHex,
    roughness: 0.66,
    metalness: 0.05,
    sheen: 0.85,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(isBoss ? '#e5b869' : '#64769c'),
    bumpMap: velvetBump,
    bumpScale: 0.01,
  });

  const width = isBoss ? 2.15 : isCompanion ? 1.18 : 1.38;
  const depth = isBoss ? 1.05 : 0.92;
  const seatH = isBoss ? 0.46 : 0.42;

  const base = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, depth), darkWoodMat);
  base.position.y = 0.2;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.03, 0.025, depth + 0.03), brassMat);
  brassTrim.position.y = 0.135;
  group.add(brassTrim);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.14, 10), brassMat);
      leg.position.set(sx * (width * 0.44), 0.07, sz * (depth * 0.4));
      group.add(leg);
    }
  }

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, 0.2, depth - 0.1), cushionMat);
  cushion.position.set(0, seatH - 0.08, 0.04);
  cushion.castShadow = true;
  cushion.receiveShadow = true;
  group.add(cushion);

  const backH = isBoss ? 0.82 : 0.56;
  const back = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, backH, 0.22), cushionMat);
  back.position.set(0, seatH + backH * 0.42 - 0.04, -depth * 0.41);
  back.rotation.x = -0.1;
  back.castShadow = true;
  back.receiveShadow = true;
  group.add(back);

  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, depth * 0.62, 8, 12), cushionMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(sx * (width * 0.46), seatH + 0.14, -0.02);
    arm.castShadow = true;
    group.add(arm);
  }

  if (isBoss) {
    const crest = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.022, 10, 40, Math.PI), brassMat);
    crest.position.set(0, seatH + backH - 0.12, -depth * 0.44);
    group.add(crest);
    const pillowMat = new THREE.MeshPhysicalMaterial({ color: '#c49654', roughness: 0.42, sheen: 0.9, bumpMap: velvetBump, bumpScale: 0.008 });
    for (const sx of [-1, 1]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.12), pillowMat);
      pil.position.set(sx * 0.66, seatH + 0.14, -0.2);
      pil.rotation.set(-0.18, sx * -0.35, sx * 0.08);
      group.add(pil);
    }
  } else {
    const accentMat = new THREE.MeshPhysicalMaterial({ color: isCompanion ? '#c79752' : '#8f5d38', roughness: 0.52, sheen: 0.7 });
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.1), accentMat);
    pil.position.set(0.32, seatH + 0.12, -0.2);
    pil.rotation.set(-0.2, -0.3, 0.08);
    group.add(pil);
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(isBoss ? 1.15 : 0.78, isBoss ? 1.24 : 0.86, 40),
    new THREE.MeshBasicMaterial({ color: isBoss ? '#e5b869' : '#4ade80', transparent: true, opacity: 0.42, side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.015, 0.12);
  group.add(ring);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.35, 1.35, depth + 0.45),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  hitBox.position.set(0, 0.65, 0);
  group.add(hitBox);

  return { group, ring, hitBox };
}

/** Architectural ceramic planter with sculpted Mediterranean olive tree */
export function buildOlivePlanter(x: number, z: number, brassMat: THREE.MeshStandardMaterial): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.32, 0.72, 20),
    new THREE.MeshStandardMaterial({ color: '#1e1d24', roughness: 0.35, metalness: 0.15 }),
  );
  pot.position.y = 0.36;
  pot.castShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 8, 28), brassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.72;
  g.add(rim);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.085, 1.45, 10),
    new THREE.MeshStandardMaterial({ color: '#473324', roughness: 0.88 }),
  );
  trunk.position.y = 1.32;
  trunk.rotation.z = 0.08;
  g.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: '#4a5e48', roughness: 0.72 });
  const clusters: Array<[number, number, number, number]> = [
    [0.05, 2.15, 0, 0.48], [-0.32, 1.92, 0.24, 0.36],
    [0.34, 1.98, -0.22, 0.38], [-0.14, 2.38, -0.22, 0.34], [0.2, 2.32, 0.25, 0.32],
  ];
  for (const [cx, cy, cz, r] of clusters) {
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
    foliage.position.set(cx, cy, cz);
    foliage.castShadow = true;
    g.add(foliage);
  }
  return g;
}
