import * as THREE from 'three';
import {
  BLOCK_H,
  BLOCK_W,
  type DropQuality,
  type TowerFailReason,
  type TowerHudSnapshot,
  type TowerSimCallbacks,
} from './tower-types';
import { createTowerTextureBank, type TowerTextureBank } from './tower-textures';
import {
  buildFloorModule,
  createCraneRig,
  createTowerSharedAssets,
  type CraneRigHandles,
  type TowerSharedAssets,
} from './tower-geometry';
import { createSiteEnvironment, type SiteEnvironmentHandles } from './tower-environment';
import { TowerPhysicsEngine } from './tower-physics';
import { TowerVfxSystem } from './tower-vfx';

const SKY_BANDS = [
  { bot: new THREE.Color('#fce1b8'), mid: new THREE.Color('#f7b589'), top: new THREE.Color('#4a90d9') },
  { bot: new THREE.Color('#f6b27d'), mid: new THREE.Color('#d8788a'), top: new THREE.Color('#304782') },
  { bot: new THREE.Color('#9a6a9c'), mid: new THREE.Color('#3d4078'), top: new THREE.Color('#131e4a') },
  { bot: new THREE.Color('#27356e'), mid: new THREE.Color('#121b42'), top: new THREE.Color('#070b1f') },
];

export class ApexTowerScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly textures: TowerTextureBank;
  private readonly assets: TowerSharedAssets;
  private readonly craneRig: CraneRigHandles;
  private readonly env: SiteEnvironmentHandles;
  private readonly vfx: TowerVfxSystem;
  private readonly skyMesh: THREE.Mesh;
  private readonly skyMat: THREE.ShaderMaterial;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly dropShadowDisc: THREE.Mesh;
  private readonly physics: TowerPhysicsEngine;

  private readonly blockMeshes = new Map<number, THREE.Group>();
  private activeBlockId: number | null = null;
  private activeBlockMesh: THREE.Group | null = null;

  private camY = 5.4;
  private camZ = 17.5;
  private camShake = 0;
  private camDip = 0;
  private elapsed = 0;
  private disposed = false;

  constructor(private readonly container: HTMLElement, callbacks: TowerSimCallbacks = {}) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xf5cfa9, 0.0095);

    const aspect = (container.clientWidth || 1280) / Math.max(1, container.clientHeight || 720);
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.5, 220);

    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uBot: { value: SKY_BANDS[0]!.bot.clone() },
        uMid: { value: SKY_BANDS[0]!.mid.clone() },
        uTop: { value: SKY_BANDS[0]!.top.clone() },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uBot;
        uniform vec3 uMid;
        uniform vec3 uTop;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, -0.1, 0.85);
          vec3 col = h < 0.18
            ? mix(uBot, uMid, smoothstep(-0.04, 0.18, h))
            : mix(uMid, uTop, smoothstep(0.14, 0.58, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(140, 24, 16), this.skyMat);
    this.scene.add(this.skyMesh);

    const hemi = new THREE.HemisphereLight(0xfff1d6, 0x3b486b, 1.05);
    this.sunLight = new THREE.DirectionalLight(0xfff4df, 2.05);
    this.sunLight.position.set(14, 24, 16);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 70;
    this.sunLight.shadow.camera.left = -16;
    this.sunLight.shadow.camera.right = 16;
    this.sunLight.shadow.camera.top = 18;
    this.sunLight.shadow.camera.bottom = -18;
    this.sunLight.shadow.bias = -0.0005;
    const rim = new THREE.DirectionalLight(0x8bc5ff, 0.55);
    rim.position.set(-14, 12, -12);
    this.scene.add(hemi, this.sunLight, this.sunLight.target, rim);

    this.textures = createTowerTextureBank();
    this.assets = createTowerSharedAssets(this.textures);
    this.craneRig = createCraneRig(this.textures);
    this.env = createSiteEnvironment(this.textures);
    this.vfx = new TowerVfxSystem(this.scene, this.textures);
    this.scene.add(this.env.root, this.craneRig.root);

    const discGeo = new THREE.PlaneGeometry(BLOCK_W * 0.92, BLOCK_W * 0.92);
    const discMat = new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.24, depthWrite: false });
    this.dropShadowDisc = new THREE.Mesh(discGeo, discMat);
    this.dropShadowDisc.rotation.x = -Math.PI / 2;
    this.scene.add(this.dropShadowDisc);

    this.physics = new TowerPhysicsEngine({
      onRelease: (x, y) => callbacks.onRelease?.(x, y),
      onLand: (info) => {
        this.vfx.spawnDust(info.x, info.y + 0.06, info.quality === 'PERFECT' ? 14 : 9, 1.0);
        if (info.quality === 'PERFECT' || info.quality === 'SAVED') {
          this.vfx.spawnSparks(info.x, info.y + 0.12, 14);
          this.vfx.spawnRing(info.x, info.y + 0.08);
        }
        this.camDip = info.quality === 'PERFECT' ? 0.22 : 0.34;
        this.camShake = info.quality === 'RISKY' ? 0.26 : 0.1;
        callbacks.onLand?.(info);
      },
      onWobbleCreak: (intensity) => callbacks.onWobbleCreak?.(intensity),
      onCollapseStart: (info) => {
        this.camShake = 0.42;
        this.vfx.spawnDust(info.x, info.y, 18, 1.5);
        callbacks.onCollapseStart?.(info);
      },
      onDebrisImpact: (strength, x, y) => {
        this.camShake = Math.max(this.camShake, strength * 0.28);
        this.vfx.spawnDust(x, Math.max(-0.9, y - BLOCK_H * 0.4), Math.round(5 + strength * 7), 1.3);
        callbacks.onDebrisImpact?.(strength, x, y);
      },
      onRunEnd: (info) => callbacks.onRunEnd?.(info),
    });

    this.reset(false);
    this.resize();
    this.camera.position.set(0.9, this.camY + 2.4, this.camZ);
    this.camera.lookAt(0, this.camY + 0.25, 0);
  }

  reset(startImmediately: boolean): void {
    for (const mesh of this.blockMeshes.values()) this.scene.remove(mesh);
    this.blockMeshes.clear();
    if (this.activeBlockMesh) {
      this.scene.remove(this.activeBlockMesh);
      this.activeBlockMesh = null;
      this.activeBlockId = null;
    }
    this.vfx.clear();
    this.camY = 5.6;
    this.camShake = 0;
    this.camDip = 0;
    this.physics.reset(startImmediately);
    this.syncBlockMeshes();
    this.camera.position.set(0.9, this.camY + 2.4, this.camZ);
    this.camera.lookAt(0, this.camY + 0.25, 0);
  }

  startGame(): void {
    this.physics.start();
  }

  releaseBlock(): boolean {
    return this.physics.release();
  }

  getHudSnapshot(): TowerHudSnapshot {
    return this.physics.getHudSnapshot();
  }

  setQuality(tier: 'HIGH' | 'MEDIUM' | 'LOW'): void {
    if (this.disposed) return;
    const dpr = tier === 'LOW' ? 1 : tier === 'MEDIUM' ? Math.min(window.devicePixelRatio || 1, 1.5) : Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.shadowMap.enabled = tier !== 'LOW';
  }

  resize(): void {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.camZ = aspect < 0.8 ? 24.5 : aspect < 1.25 ? 20.6 : 19.2;
  }

  private syncBlockMeshes(): void {
    for (let i = 0; i < this.physics.blocks.length; i += 1) {
      const b = this.physics.blocks[i]!;
      let mesh = this.blockMeshes.get(b.id);
      if (!mesh) {
        if (this.activeBlockId === b.id && this.activeBlockMesh) {
          mesh = this.activeBlockMesh;
          this.activeBlockMesh = null;
          this.activeBlockId = null;
        } else {
          mesh = buildFloorModule(b.skin, this.assets);
          this.scene.add(mesh);
        }
        this.blockMeshes.set(b.id, mesh);
      }
      const squash = b.landBounce > 0 ? Math.sin(b.landBounce * Math.PI) * 0.08 : 0;
      mesh.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
      mesh.position.set(b.x, b.y, b.z);
      mesh.quaternion.set(b.qx, b.qy, b.qz, b.qw);
    }

    const act = this.physics.activeBlock;
    if (act) {
      if (this.activeBlockId !== act.id) {
        if (this.activeBlockMesh) this.scene.remove(this.activeBlockMesh);
        this.activeBlockMesh = buildFloorModule(act.skin, this.assets);
        this.activeBlockId = act.id;
        this.scene.add(this.activeBlockMesh);
      }
      if (this.activeBlockMesh) {
        this.activeBlockMesh.position.set(act.x, act.y, act.z);
        this.activeBlockMesh.quaternion.set(act.qx, act.qy, act.qz, act.qw);
      }
    } else if (this.activeBlockMesh) {
      this.scene.remove(this.activeBlockMesh);
      this.activeBlockMesh = null;
      this.activeBlockId = null;
    }
  }

  render(dt: number, simulate: boolean): void {
    if (this.disposed) return;
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    this.elapsed += safeDt;
    if (simulate) this.physics.step(safeDt);

    this.syncBlockMeshes();

    const c = this.physics.crane;
    this.craneRig.updateVisuals(c.pivotX, c.pivotY, c.angle, c.cableLength, c.slingRetract, this.elapsed);

    const act = this.physics.activeBlock;
    if (act && !act.tumbling && (this.physics.simPhase === 'SWINGING' || this.physics.simPhase === 'DROPPING')) {
      const topY = this.physics.getTowerTopY();
      const topBlock = this.physics.blocks.length > 0 ? this.physics.blocks[this.physics.blocks.length - 1]! : null;
      const inRange = Math.abs(act.x - (topBlock ? topBlock.x : 0)) < BLOCK_W * 0.95;
      this.dropShadowDisc.visible = inRange;
      this.dropShadowDisc.position.set(act.x, topY + 0.025, 0);
      const heightFrac = Math.max(0.25, Math.min(1, 1 - (act.y - topY) / 7));
      (this.dropShadowDisc.material as THREE.MeshBasicMaterial).opacity = 0.28 * heightFrac;
    } else {
      this.dropShadowDisc.visible = false;
    }

    this.vfx.update(safeDt);
    this.updateSkyAndClouds(safeDt);

    const isCollapsing = this.physics.simPhase === 'COLLAPSING' || this.physics.simPhase === 'ENDED';
    const topY = this.physics.getTowerTopY();
    const targetCamY = isCollapsing ? Math.max(4.4, topY * 0.62) : topY + 4.9;
    this.camY += (targetCamY - this.camY) * Math.min(1, safeDt * (isCollapsing ? 2.4 : 4.2));
    this.camDip *= Math.exp(-9 * safeDt);
    this.camShake *= Math.exp(-7 * safeDt);

    const shakeX = this.camShake > 0.005 ? (Math.random() - 0.5) * this.camShake : 0;
    const shakeY = this.camShake > 0.005 ? (Math.random() - 0.5) * this.camShake : 0;
    const pullBack = isCollapsing ? Math.min(9.5, 4.2 + this.physics.blocks.length * 0.35) : 0;
    this.camera.position.x += (0.9 + shakeX - this.camera.position.x) * Math.min(1, safeDt * 5);
    this.camera.position.y = this.camY + 2.4 - this.camDip + shakeY;
    this.camera.position.z += (this.camZ + pullBack - this.camera.position.z) * Math.min(1, safeDt * 3);
    this.camera.lookAt(0, this.camY + 0.25, 0);

    this.skyMesh.position.set(0, this.camY, 0);
    this.sunLight.position.set(14, this.camY + 20, 16);
    this.sunLight.target.position.set(0, Math.max(0, topY - 4), 0);
    this.sunLight.target.updateMatrixWorld();

    this.renderer.render(this.scene, this.camera);
  }

  private updateSkyAndClouds(dt: number): void {
    for (let i = 0; i < this.env.clouds.length; i += 1) {
      const cl = this.env.clouds[i]!;
      cl.position.x += ((cl.userData as { speed?: number }).speed ?? 0.5) * dt;
      if (cl.position.x > 34) cl.position.x = -34;
    }

    const bandPos = Math.min(SKY_BANDS.length - 1.001, this.physics.blocksPlaced / 12);
    const idx = Math.floor(bandPos);
    const t = bandPos - idx;
    const a = SKY_BANDS[idx]!;
    const b = SKY_BANDS[idx + 1]!;
    const bot = a.bot.clone().lerp(b.bot, t);
    const mid = a.mid.clone().lerp(b.mid, t);
    const top = a.top.clone().lerp(b.top, t);
    (this.skyMat.uniforms.uBot!.value as THREE.Color).lerp(bot, dt * 2.5);
    (this.skyMat.uniforms.uMid!.value as THREE.Color).lerp(mid, dt * 2.5);
    (this.skyMat.uniforms.uTop!.value as THREE.Color).lerp(top, dt * 2.5);
    (this.scene.fog as THREE.FogExp2).color.lerp(bot, dt * 2.5);

    const starAlpha = Math.max(0, Math.min(0.88, (this.physics.blocksPlaced - 14) / 14));
    (this.env.stars.material as THREE.PointsMaterial).opacity = starAlpha;
    this.env.sunDisc.position.y = 22 + this.camY * 0.6;
    (this.env.sunDisc.material as THREE.MeshBasicMaterial).opacity = Math.max(0.05, 0.85 - starAlpha);
  }

  dispose(): void {
    this.disposed = true;
    this.reset(false);
    this.physics.dispose();
    this.vfx.dispose();
    this.craneRig.dispose();
    this.env.dispose();
    this.assets.dispose();
    this.textures.dispose();
    this.skyMesh.geometry.dispose();
    this.skyMat.dispose();
    this.dropShadowDisc.geometry.dispose();
    (this.dropShadowDisc.material as THREE.Material).dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

export type { DropQuality, TowerFailReason };
