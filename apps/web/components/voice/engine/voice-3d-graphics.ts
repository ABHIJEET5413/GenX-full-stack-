'use client';

import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { createSoftParticleTexture } from './voice-3d-materials';

/** Lightweight luxury cinema color-grading & subtle vignette ShaderPass (0.1ms GPU cost) */
export const CINEMATIC_GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.24 },
    uContrast: { value: 1.07 },
    uSaturation: { value: 1.08 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uContrast;
    uniform float uSaturation;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;
      // Gentle filmic S-curve contrast around mid-grey
      col = clamp((col - 0.5) * uContrast + 0.5, 0.0, 1.0);
      // Warm champagne highlight lift + subtle cool twilight shadow split-toning
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      vec3 shadowTint = vec3(0.95, 0.97, 1.04);
      vec3 highTint = vec3(1.03, 1.01, 0.96);
      col *= mix(shadowTint, highTint, smoothstep(0.15, 0.82, lum));
      // Natural saturation refinement
      col = mix(vec3(lum), col, uSaturation);
      // Soft architectural optical vignette
      float dist = distance(vUv, vec2(0.5));
      float vig = smoothstep(0.92, 0.36, dist);
      col *= mix(1.0 - uVignette, 1.0, vig);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), tex.a);
    }
  `,
};

/** Real-time planar mirror reflector mounted under the dark veined marble floor on hardware GPUs */
export function createLuxuryFloorReflector(enabled: boolean): Reflector | null {
  if (!enabled) return null;
  const geo = new THREE.PlaneGeometry(21, 23);
  const reflector = new Reflector(geo, {
    clipBias: 0.004,
    textureWidth: 384,
    textureHeight: 384,
    color: 0x3b4454,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.set(0, -0.022, 2.2);
  return reflector;
}

/** Sculpted 3-tier brushed champagne-brass & faceted crystal chandelier suspended above center lounge */
export function buildCrystalChandelier(brassMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  group.position.set(0, 5.45, -0.45);

  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.09, 32), brassMat);
  canopy.position.y = -0.04;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 12), brassMat);
  stem.position.y = -0.46;
  group.add(canopy, stem);

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: '#fffbf0',
    emissive: '#ffd285',
    emissiveIntensity: 0.56,
    roughness: 0.04,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.4,
    transparent: true,
    opacity: 0.9,
  });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff6e0',
    emissive: '#ffd590',
    emissiveIntensity: 1.45,
    roughness: 0.2,
  });

  const tiers = [
    { radius: 1.38, y: -0.78, crystals: 28, bulbs: 12 },
    { radius: 0.92, y: -1.12, crystals: 20, bulbs: 8 },
    { radius: 0.48, y: -1.42, crystals: 12, bulbs: 6 },
  ];
  const prismGeo = new THREE.OctahedronGeometry(0.052, 0);
  const bulbGeo = new THREE.SphereGeometry(0.036, 10, 8);

  for (const t of tiers) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(t.radius, 0.026, 12, 48), brassMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = t.y;
    group.add(hoop);

    for (let s = 0; s < 3; s += 1) {
      const a = (s / 3) * Math.PI * 2 + t.radius;
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, Math.abs(t.y), 6), brassMat);
      wire.position.set(Math.cos(a) * t.radius * 0.92, t.y * 0.5, Math.sin(a) * t.radius * 0.92);
      group.add(wire);
    }

    for (let i = 0; i < t.crystals; i += 1) {
      const a = (i / t.crystals) * Math.PI * 2;
      const prism = new THREE.Mesh(prismGeo, crystalMat);
      prism.scale.set(0.62, 2.3, 0.62);
      prism.position.set(Math.cos(a) * t.radius, t.y - 0.14, Math.sin(a) * t.radius);
      group.add(prism);
    }
    for (let i = 0; i < t.bulbs; i += 1) {
      const a = (i / t.bulbs) * Math.PI * 2;
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(Math.cos(a) * (t.radius - 0.08), t.y + 0.04, Math.sin(a) * (t.radius - 0.08));
      group.add(bulb);
    }
  }

  return group;
}

/** Coffered dark walnut ceiling beams & recessed champagne-brass tray molding */
export function buildCofferedCeilingTrim(walnutMat: THREE.Material, brassMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const beamSpecs: ReadonlyArray<[number, number, number, number]> = [
    [-2.4, -5.85, 12.6, 0.34],
    [-2.4, 4.65, 12.6, 0.34],
    [-8.55, -0.6, 0.34, 10.8],
    [3.75, -0.6, 0.34, 10.8],
  ];
  for (const [x, z, w, d] of beamSpecs) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), walnutMat);
    beam.position.set(x, 5.42, z);
    const inlay = new THREE.Mesh(new THREE.BoxGeometry(w > d ? w : 0.05, 0.03, d > w ? d : 0.05), brassMat);
    inlay.position.set(x, 5.29, z);
    group.add(beam, inlay);
  }
  // Subtle cross-beams framing the central chandelier coffer
  for (const bx of [-4.6, 0.0]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 10.4), walnutMat);
    cross.position.set(bx, 5.46, -0.6);
    group.add(cross);
  }
  return group;
}

/** Warm architectural wall sconces mounted on walnut columns & flanking the marble gallery art */
export function buildArchitecturalSconces(brassMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#fff3dc',
    emissive: '#ffca7a',
    emissiveIntensity: 1.55,
    roughness: 0.35,
  });
  const placements: ReadonlyArray<[number, number, number, number]> = [
    [4.4, 2.55, -7.15, 0],
    [8.72, 2.4, -1.78, -Math.PI / 2],
    [8.72, 2.4, 1.98, -Math.PI / 2],
    [-3.1, 2.45, 7.12, Math.PI],
    [3.1, 2.45, 7.12, Math.PI],
  ];
  for (const [x, y, z, ry] of placements) {
    const sconce = new THREE.Group();
    sconce.position.set(x, y, z);
    sconce.rotation.y = ry;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.56, 0.04), brassMat);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.44, 14), glassMat);
    tube.position.z = 0.055;
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 14), brassMat);
    capT.position.set(0, 0.23, 0.055);
    const capB = capT.clone();
    capB.position.y = -0.23;
    sconce.add(back, tube, capT, capB);
    group.add(sconce);
  }
  return group;
}

/** Subtle warm floating dust motes catching twilight & chandelier light */
export function buildAmbientDustMotes(): { points: THREE.Points; dispose: () => void } {
  const count = 85;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    pos[i * 3] = (Math.random() - 0.5) * 14.5;
    pos[i * 3 + 1] = 0.65 + Math.random() * 4.2;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 12.0 - 0.6;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tex = createSoftParticleTexture();
  const mat = new THREE.PointsMaterial({
    color: '#ffe3ad',
    map: tex,
    size: 0.075,
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  return {
    points,
    dispose: () => {
      geo.dispose();
      tex.dispose();
      mat.dispose();
    },
  };
}
