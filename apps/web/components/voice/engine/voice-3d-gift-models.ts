'use client';

import * as THREE from 'three';

function goldPbr(hex = '#e5b869', emissive = '#38250a'): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: hex, emissive, emissiveIntensity: 0.45, metalness: 0.9, roughness: 0.2 });
}

function crystalPbr(hex: string): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    emissive: hex,
    emissiveIntensity: 0.4,
    roughness: 0.12,
    metalness: 0.15,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.92,
  });
}

/** Constructs a unique sculpted 3D mesh for each of the 14 Solaris Penthouse gifts (ZERO emojis) */
export function create3DGiftModel(giftId: string, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const gold = goldPbr();

  switch (giftId) {
    case 'spark_rose': {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.42, 8), new THREE.MeshStandardMaterial({ color: '#1b6e44', roughness: 0.5 }));
      stem.position.y = -0.14;
      g.add(stem);
      const petalMat = crystalPbr('#e11d48');
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), petalMat);
        p.position.set(Math.cos(a) * 0.06, 0.12, Math.sin(a) * 0.06);
        p.scale.set(0.8, 1.35, 0.55);
        g.add(p);
      }
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), goldPbr('#fb7185', '#7a1228'));
      core.position.y = 0.14;
      g.add(core);
      break;
    }
    case 'glow_coffee': {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.2, 18), new THREE.MeshPhysicalMaterial({ color: '#f5efe6', roughness: 0.2, clearcoat: 0.8 }));
      const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.02, 16), new THREE.MeshStandardMaterial({ color: '#4a2915', emissive: '#6e3b17', emissiveIntensity: 0.4 }));
      coffee.position.y = 0.085;
      const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.03, 20), gold);
      saucer.position.y = -0.11;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 8, 14), gold);
      handle.position.set(0.15, 0, 0);
      g.add(cup, coffee, saucer, handle);
      break;
    }
    case 'star_spark': {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), goldPbr('#7dd3fc', '#38bdf8'));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.016, 8, 28), gold);
      ring.rotation.x = Math.PI * 0.35;
      g.add(star, ring);
      break;
    }
    case 'heart_lollipop': {
      const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 8), gold);
      wand.position.y = -0.16;
      const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), crystalPbr('#f472b6'));
      l1.position.set(-0.065, 0.12, 0);
      const l2 = l1.clone();
      l2.position.x = 0.065;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.2, 12), crystalPbr('#f472b6'));
      tip.rotation.x = Math.PI;
      tip.position.y = 0.01;
      g.add(wand, l1, l2, tip);
      break;
    }
    case 'aurora_butterfly': {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.18, 6, 10), gold);
      body.rotation.x = Math.PI / 2;
      g.add(body);
      const wingMat = crystalPbr('#2dd4bf');
      for (const s of [-1, 1]) {
        const upper = new THREE.Mesh(new THREE.CircleGeometry(0.18, 16), wingMat);
        upper.material.side = THREE.DoubleSide;
        upper.position.set(s * 0.16, 0.06, 0.03);
        upper.rotation.set(0.2, s * -0.45, s * 0.25);
        const lower = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), crystalPbr('#e5b869'));
        lower.material.side = THREE.DoubleSide;
        lower.position.set(s * 0.12, -0.04, -0.05);
        lower.rotation.set(0.2, s * -0.35, s * -0.2);
        g.add(upper, lower);
      }
      break;
    }
    case 'velvet_kiss': {
      const mat = crystalPbr('#ff2e93');
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.18, 8, 12), mat);
      upper.rotation.z = Math.PI / 2;
      upper.position.y = 0.04;
      const lower = upper.clone();
      lower.position.y = -0.04;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.014, 8, 28), gold);
      g.add(upper, lower, halo);
      break;
    }
    case 'moon_lantern': {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.34, 16), crystalPbr('#fbbf24'));
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16), gold);
      capTop.position.y = 0.18;
      const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), gold);
      capBot.position.y = -0.18;
      g.add(body, capTop, capBot);
      break;
    }
    case 'crystal_bouquet': {
      const wrap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.32, 14), gold);
      wrap.rotation.x = Math.PI;
      wrap.position.y = -0.1;
      g.add(wrap);
      const colors = ['#c084fc', '#f472b6', '#e5b869', '#a78bfa', '#fb7185'];
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2;
        const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), crystalPbr(colors[i]!));
        bloom.position.set(Math.cos(a) * 0.1, 0.12 + (i % 2) * 0.05, Math.sin(a) * 0.1);
        g.add(bloom);
      }
      break;
    }
    case 'golden_mic': {
      const grill = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.14, 8, 16), gold);
      grill.position.y = 0.12;
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.26, 12), new THREE.MeshStandardMaterial({ color: '#1b1e28', metalness: 0.7, roughness: 0.25 }));
      stand.position.y = -0.1;
      const wave = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 8, 28), crystalPbr('#fbbf24'));
      wave.position.y = 0.12;
      g.add(grill, stand, wave);
      break;
    }
    case 'couple_rings': {
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 12, 28), goldPbr('#e5b869'));
      r1.position.x = -0.09;
      r1.rotation.y = 0.45;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 12, 28), goldPbr('#f4a5c2', '#4c122e'));
      r2.position.x = 0.09;
      r2.rotation.x = Math.PI / 2.2;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), crystalPbr('#f8fafc'));
      gem.position.set(-0.09, 0.19, 0);
      g.add(r1, r2, gem);
      break;
    }
    case 'firework_crown': {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.14, 24, 1, true), gold);
      band.material.side = THREE.DoubleSide;
      g.add(band);
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 6), gold);
        spire.position.set(Math.cos(a) * 0.2, 0.14, Math.sin(a) * 0.2);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), crystalPbr('#38bdf8'));
        orb.position.set(Math.cos(a) * 0.2, 0.23, Math.sin(a) * 0.2);
        g.add(spire, orb);
      }
      break;
    }
    case 'aurora_coupe': {
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.28), crystalPbr('#38bdf8'));
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.22), new THREE.MeshPhysicalMaterial({ color: '#0d1322', roughness: 0.1, clearcoat: 1 }));
      cabin.position.set(-0.02, 0.11, 0);
      g.add(chassis, cabin);
      for (const sx of [-0.18, 0.18]) {
        for (const sz of [-0.14, 0.14]) {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 14), gold);
          wheel.rotation.x = Math.PI / 2;
          wheel.position.set(sx, -0.05, sz);
          g.add(wheel);
        }
      }
      break;
    }
    case 'aether_phoenix': {
      const core = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 10), goldPbr('#f97316', '#ea580c'));
      core.rotation.x = Math.PI / 2;
      g.add(core);
      for (const s of [-1, 1]) {
        for (let f = 0; f < 4; f += 1) {
          const feather = new THREE.Mesh(new THREE.BoxGeometry(0.55 - f * 0.08, 0.025, 0.12), f % 2 === 0 ? gold : crystalPbr('#fb923c'));
          feather.position.set(s * (0.28 + f * 0.08), 0.04 + f * 0.03, -f * 0.08);
          feather.rotation.z = s * (0.22 - f * 0.06);
          g.add(feather);
        }
      }
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.018, 8, 32), gold));
      break;
    }
    case 'starlight_citadel':
    default: {
      const island = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.26, 8), crystalPbr('#a78bfa'));
      island.rotation.x = Math.PI;
      island.position.y = -0.14;
      const keep = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.36, 8), gold);
      keep.position.y = 0.14;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.24, 8), crystalPbr('#c4b5fd'));
      roof.position.y = 0.44;
      g.add(island, keep, roof);
      for (let i = 0; i < 4; i += 1) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.28, 8), gold);
        spire.position.set(Math.cos(a) * 0.24, 0.1, Math.sin(a) * 0.24);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 8), crystalPbr('#e5b869'));
        cap.position.set(Math.cos(a) * 0.24, 0.3, Math.sin(a) * 0.24);
        g.add(spire, cap);
      }
      const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.016, 8, 36), gold);
      orbit.rotation.x = Math.PI * 0.38;
      g.add(orbit);
      break;
    }
  }

  g.scale.setScalar(scale);
  return g;
}
