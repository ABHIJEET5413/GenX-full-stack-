'use client';

import * as THREE from 'three';
import { create3DGiftModel } from './voice-3d-gift-models';
import { createSoftParticleTexture } from './voice-3d-materials';

type ActiveGiftFlight = {
  mesh: THREE.Group;
  light: THREE.PointLight;
  trail: THREE.Points;
  trailPositions: Float32Array;
  start: THREE.Vector3;
  end: THREE.Vector3;
  age: number;
  duration: number;
  tier: 'STARTER' | 'SWEET' | 'LUXURY' | 'MYTHIC';
  impacted: boolean;
  onImpact?: (() => void) | undefined;
};

type ActiveMythicShow = {
  mesh: THREE.Group;
  spotlight: THREE.SpotLight;
  rain: THREE.Points;
  age: number;
  duration: number;
};

/** Choreographs 3D gift flight arcs across the hall, Luxury hall lighting pulses, and Mythic spectacles */
export class Voice3DGiftChoreographer {
  private flights: ActiveGiftFlight[] = [];
  private mythicShow: ActiveMythicShow | null = null;
  private luxuryPulse = 0;
  private readonly glowTex: THREE.CanvasTexture;

  constructor(private readonly scene: THREE.Scene) {
    this.glowTex = createSoftParticleTexture();
  }

  public launchGift(opts: {
    giftId: string;
    tier: 'STARTER' | 'SWEET' | 'LUXURY' | 'MYTHIC';
    accent: string;
    from: THREE.Vector3;
    to: THREE.Vector3;
    onImpact?: () => void;
  }): void {
    const scale = opts.tier === 'MYTHIC' ? 1.55 : opts.tier === 'LUXURY' ? 1.25 : 1.0;
    const mesh = create3DGiftModel(opts.giftId, scale);
    mesh.position.copy(opts.from);
    this.scene.add(mesh);

    const light = new THREE.PointLight(opts.accent, opts.tier === 'MYTHIC' ? 6 : 3.2, 8);
    light.position.copy(opts.from);
    this.scene.add(light);

    const trailCount = 26;
    const trailPositions = new Float32Array(trailCount * 3);
    for (let i = 0; i < trailCount; i += 1) {
      trailPositions[i * 3] = opts.from.x;
      trailPositions[i * 3 + 1] = opts.from.y;
      trailPositions[i * 3 + 2] = opts.from.z;
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    const trail = new THREE.Points(
      trailGeo,
      new THREE.PointsMaterial({ color: opts.accent, map: this.glowTex, size: 0.24, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    this.scene.add(trail);

    this.flights.push({
      mesh, light, trail, trailPositions,
      start: opts.from.clone(),
      end: opts.to.clone(),
      age: 0,
      duration: opts.tier === 'MYTHIC' ? 2.1 : opts.tier === 'LUXURY' ? 1.7 : 1.35,
      tier: opts.tier,
      impacted: false,
      onImpact: opts.onImpact,
    });

    if (opts.tier === 'LUXURY') this.luxuryPulse = 3.2;
    else if (opts.tier === 'MYTHIC') this.startMythicSpectacle(opts.giftId, opts.accent);
  }

  private startMythicSpectacle(giftId: string, accent: string): void {
    if (this.mythicShow) this.clearMythic();
    const mesh = create3DGiftModel(giftId, 3.2);
    mesh.position.set(0, 2.8, 0.4);
    this.scene.add(mesh);

    const spotlight = new THREE.SpotLight(accent, 9.5, 22, Math.PI * 0.45, 0.55);
    spotlight.position.set(0, 5.5, 0.4);
    spotlight.target.position.set(0, 0.4, 0.4);
    this.scene.add(spotlight, spotlight.target);

    const rainCount = 160;
    const pos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = 0.5 + Math.random() * 5.0;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 11;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const rain = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: '#f6d38b', map: this.glowTex, size: 0.22, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    this.scene.add(rain);
    this.mythicShow = { mesh, spotlight, rain, age: 0, duration: 5.6 };
  }

  private clearMythic(): void {
    const m = this.mythicShow;
    if (!m) return;
    this.scene.remove(m.mesh, m.spotlight, m.spotlight.target, m.rain);
    m.rain.geometry.dispose();
    (m.rain.material as THREE.Material).dispose();
    this.mythicShow = null;
  }

  /** Returns current Mythic dim factor (0..1) so hall lights dim cinematically */
  public update(dt: number, elapsed: number): number {
    if (this.luxuryPulse > 0) this.luxuryPulse = Math.max(0, this.luxuryPulse - dt);

    for (let i = this.flights.length - 1; i >= 0; i -= 1) {
      const f = this.flights[i]!;
      f.age += dt;
      const t = Math.min(1, f.age / f.duration);

      if (t < 1) {
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const arcY = Math.sin(ease * Math.PI) * (f.tier === 'MYTHIC' ? 2.4 : 1.55);
        f.mesh.position.lerpVectors(f.start, f.end, ease);
        f.mesh.position.y += arcY;
        f.mesh.rotation.y += dt * 3.8;
        f.mesh.rotation.z = Math.sin(elapsed * 6) * 0.14;
        f.light.position.copy(f.mesh.position);

        for (let k = f.trailPositions.length / 3 - 1; k > 0; k -= 1) {
          f.trailPositions[k * 3] = f.trailPositions[(k - 1) * 3]!;
          f.trailPositions[k * 3 + 1] = f.trailPositions[(k - 1) * 3 + 1]!;
          f.trailPositions[k * 3 + 2] = f.trailPositions[(k - 1) * 3 + 2]!;
        }
        f.trailPositions[0] = f.mesh.position.x;
        f.trailPositions[1] = f.mesh.position.y;
        f.trailPositions[2] = f.mesh.position.z;
        f.trail.geometry.attributes.position!.needsUpdate = true;
      } else {
        if (!f.impacted) {
          f.impacted = true;
          f.onImpact?.();
        }
        const after = f.age - f.duration;
        f.mesh.position.copy(f.end);
        f.mesh.position.y += 0.35 + after * 0.45;
        f.mesh.rotation.y += dt * 5.2;
        const fade = Math.max(0, 1 - after / 0.95);
        f.mesh.scale.setScalar(Math.max(0.01, fade));
        f.light.intensity = fade * 5;
        if (after >= 0.95) {
          this.scene.remove(f.mesh, f.light, f.trail);
          f.trail.geometry.dispose();
          (f.trail.material as THREE.Material).dispose();
          this.flights.splice(i, 1);
        }
      }
    }

    if (this.mythicShow) {
      const m = this.mythicShow;
      m.age += dt;
      const p = m.age / m.duration;
      const angle = m.age * 1.15;
      m.mesh.position.set(Math.cos(angle) * 2.4, 2.7 + Math.sin(m.age * 2.2) * 0.35, 0.4 + Math.sin(angle) * 1.9);
      m.mesh.rotation.y = -angle;
      const rainAttr = m.rain.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < rainAttr.count; i += 1) {
        let y = rainAttr.getY(i) - dt * 0.95;
        if (y < 0.1) y = 5.4;
        rainAttr.setY(i, y);
      }
      rainAttr.needsUpdate = true;
      if (p >= 1) { this.clearMythic(); return 0; }
      return p < 0.15 ? p / 0.15 : p > 0.85 ? (1 - p) / 0.15 : 1;
    }
    return this.luxuryPulse > 0 ? Math.min(0.42, this.luxuryPulse * 0.16) : 0;
  }

  public dispose(): void {
    for (const f of this.flights) {
      this.scene.remove(f.mesh, f.light, f.trail);
      f.trail.geometry.dispose();
    }
    this.flights = [];
    this.clearMythic();
    this.glowTex.dispose();
  }
}
