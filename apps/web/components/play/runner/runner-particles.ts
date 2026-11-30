import * as THREE from 'three';

interface ParticleSlot {
  active: boolean;
  life: number;
  maxLife: number;
  vx: number;
  vy: number;
  vz: number;
}

const MAX_PARTICLES = 240;

/** Zero-allocation pooled 3D GPU particle system for coins, dust, sparks & jetpack fire. */
export class RunnerParticleSystem {
  readonly points: THREE.Points;
  private readonly slots: ParticleSlot[] = [];
  private readonly positions: Float32Array;
  private readonly colors: Float32Array;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.PointsMaterial;
  private cursor = 0;

  constructor(spriteTex: THREE.Texture) {
    this.positions = new Float32Array(MAX_PARTICLES * 3);
    this.colors = new Float32Array(MAX_PARTICLES * 3);
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      this.slots.push({ active: false, life: 0, maxLife: 0.4, vx: 0, vy: 0, vz: 0 });
      this.positions[i * 3 + 1] = -999;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    this.material = new THREE.PointsMaterial({
      size: 0.62,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
  }

  emit(x: number, y: number, z: number, hexColor: number, count: number, spread = 6.5): void {
    const col = new THREE.Color(hexColor);
    for (let i = 0; i < count; i += 1) {
      const idx = this.cursor % MAX_PARTICLES;
      this.cursor += 1;
      const slot = this.slots[idx]!;
      slot.active = true;
      slot.maxLife = 0.28 + Math.random() * 0.32;
      slot.life = slot.maxLife;
      slot.vx = (Math.random() - 0.5) * spread;
      slot.vy = 1.6 + Math.random() * (spread * 0.75);
      slot.vz = (Math.random() - 0.5) * spread + 3.5;

      this.positions[idx * 3] = x + (Math.random() - 0.5) * 0.35;
      this.positions[idx * 3 + 1] = y + (Math.random() - 0.5) * 0.35;
      this.positions[idx * 3 + 2] = z + (Math.random() - 0.5) * 0.35;
      this.colors[idx * 3] = col.r;
      this.colors[idx * 3 + 1] = col.g;
      this.colors[idx * 3 + 2] = col.b;
    }
  }

  update(dt: number, forwardSpeed: number): void {
    let dirty = false;
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      const s = this.slots[i]!;
      if (!s.active) continue;
      dirty = true;
      s.life -= dt;
      if (s.life <= 0) {
        s.active = false;
        this.positions[i * 3 + 1] = -999;
        continue;
      }
      s.vy -= 14 * dt;
      this.positions[i * 3] = (this.positions[i * 3] ?? 0) + s.vx * dt;
      this.positions[i * 3 + 1] = (this.positions[i * 3 + 1] ?? 0) + s.vy * dt;
      this.positions[i * 3 + 2] = (this.positions[i * 3 + 2] ?? 0) + (s.vz + forwardSpeed * 0.45) * dt;
    }
    if (dirty) {
      (this.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (this.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    }
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
