import * as THREE from 'three';
import type { TowerTextureBank } from './tower-textures';

interface DustParticle {
  sprite: THREE.Sprite;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface ShockRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

/** Zero-allocation pooled particle VFX (dust puffs, precision gold sparks, landing rings). */
export class TowerVfxSystem {
  private readonly dustPool: DustParticle[] = [];
  private readonly sparkPool: SparkParticle[] = [];
  private readonly rings: ShockRing[] = [];
  private readonly sparkGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  private readonly sparkMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
  private readonly ringGeo = new THREE.RingGeometry(1.35, 1.56, 32);
  private readonly ringMat = new THREE.MeshBasicMaterial({
    color: 0xffe07d,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  constructor(private readonly scene: THREE.Scene, textures: TowerTextureBank) {
    for (let i = 0; i < 36; i += 1) {
      const mat = new THREE.SpriteMaterial({
        map: textures.dust,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      scene.add(sprite);
      this.dustPool.push({ sprite, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.6, size: 0.8 });
    }
    for (let i = 0; i < 20; i += 1) {
      const mesh = new THREE.Mesh(this.sparkGeo, this.sparkMat);
      mesh.visible = false;
      scene.add(mesh);
      this.sparkPool.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.55 });
    }
  }

  spawnDust(x: number, y: number, count: number, spread: number): void {
    let spawned = 0;
    for (let i = 0; i < this.dustPool.length && spawned < count; i += 1) {
      const p = this.dustPool[i]!;
      if (p.life > 0) continue;
      const angle = (spawned / count) * Math.PI * 2 + Math.random() * 0.45;
      const spd = (1.4 + Math.random() * 2.2) * spread;
      p.vx = Math.cos(angle) * spd;
      p.vy = 0.55 + Math.random() * 1.4;
      p.vz = Math.sin(angle) * spd * 0.65;
      p.maxLife = 0.45 + Math.random() * 0.35;
      p.life = p.maxLife;
      p.size = (0.55 + Math.random() * 0.65) * spread;
      p.sprite.position.set(x + Math.cos(angle) * 0.9, y, Math.sin(angle) * 0.7);
      p.sprite.scale.setScalar(p.size);
      p.sprite.visible = true;
      spawned += 1;
    }
  }

  spawnSparks(x: number, y: number, count: number): void {
    let spawned = 0;
    for (let i = 0; i < this.sparkPool.length && spawned < count; i += 1) {
      const p = this.sparkPool[i]!;
      if (p.life > 0) continue;
      const angle = (spawned / count) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 2.8 + Math.random() * 3.2;
      p.vx = Math.cos(angle) * spd;
      p.vy = 2.4 + Math.random() * 3.2;
      p.vz = Math.sin(angle) * spd;
      p.maxLife = 0.42 + Math.random() * 0.25;
      p.life = p.maxLife;
      p.mesh.position.set(x + Math.cos(angle) * 1.1, y, Math.sin(angle) * 1.1);
      p.mesh.visible = true;
      spawned += 1;
    }
  }

  spawnRing(x: number, y: number): void {
    const mesh = new THREE.Mesh(this.ringGeo, this.ringMat.clone());
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, 0);
    this.scene.add(mesh);
    this.rings.push({ mesh, life: 0.45, maxLife: 0.45 });
  }

  update(dt: number): void {
    for (let i = 0; i < this.dustPool.length; i += 1) {
      const p = this.dustPool[i]!;
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.sprite.visible = false;
        continue;
      }
      const frac = p.life / p.maxLife;
      p.sprite.position.x += p.vx * dt;
      p.sprite.position.y += p.vy * dt;
      p.sprite.position.z += p.vz * dt;
      p.vx *= Math.exp(-3 * dt);
      p.vz *= Math.exp(-3 * dt);
      p.sprite.scale.setScalar(p.size * (1.5 - frac * 0.5));
      (p.sprite.material as THREE.SpriteMaterial).opacity = frac * 0.62;
    }

    for (let i = 0; i < this.sparkPool.length; i += 1) {
      const p = this.sparkPool[i]!;
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.vy -= 14 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += 8 * dt;
      p.mesh.rotation.z += 6 * dt;
      p.mesh.scale.setScalar(Math.max(0.05, p.life / p.maxLife));
    }

    for (let i = this.rings.length - 1; i >= 0; i -= 1) {
      const r = this.rings[i]!;
      r.life -= dt;
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.rings.splice(i, 1);
        continue;
      }
      const frac = r.life / r.maxLife;
      r.mesh.scale.setScalar(1 + (1 - frac) * 1.15);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = frac * 0.85;
    }
  }

  clear(): void {
    for (const p of this.dustPool) {
      p.life = 0;
      p.sprite.visible = false;
    }
    for (const p of this.sparkPool) {
      p.life = 0;
      p.mesh.visible = false;
    }
    for (const r of this.rings) {
      this.scene.remove(r.mesh);
      (r.mesh.material as THREE.Material).dispose();
    }
    this.rings.length = 0;
  }

  dispose(): void {
    this.clear();
    this.sparkGeo.dispose();
    this.sparkMat.dispose();
    this.ringGeo.dispose();
    this.ringMat.dispose();
    for (const p of this.dustPool) (p.sprite.material as THREE.Material).dispose();
  }
}
