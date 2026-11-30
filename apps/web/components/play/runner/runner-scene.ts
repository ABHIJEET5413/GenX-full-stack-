import * as THREE from 'three';
import { loadRunnerAssets, type RunnerAssetPack } from './runner-assets';
import {
  buildRailCorridor,
  createSkyDomeMaterial,
  lerpThemeLighting,
  THEME_PALETTES,
  updateRunnerCamera,
} from './runner-environment';
import {
  buildBarrierMesh,
  buildPlayerHoverboardRig,
  buildPlayerJetpackRig,
  buildPowerupPickupMesh,
  buildRampMesh,
  buildTrackArch,
  buildTrainMesh,
} from './runner-meshes';
import { RunnerParticleSystem } from './runner-particles';
import { createRunnerTextures, type RunnerTexturePack } from './runner-textures';
import { LANE_WIDTH, type RunnerObstacle, type RunnerState } from './runner-types';
import type { PlayQualityTier } from '../../../lib/play-audio';

export class NeonRailRushScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly textures: RunnerTexturePack;
  private readonly particles: RunnerParticleSystem;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly fog: THREE.FogExp2;
  private readonly skyMat: THREE.ShaderMaterial;

  private assets: RunnerAssetPack | null = null;
  private jetpackRig: { group: THREE.Group; flames: THREE.Mesh[] } | null = null;
  private hoverboardRig: THREE.Group | null = null;
  private playerShadow: THREE.Mesh;
  private monsterShadow: THREE.Mesh;
  private magnetRing: THREE.Mesh;

  private readonly obstacleMeshes = new Map<number, THREE.Object3D>();
  private readonly obstaclePool = new Map<string, THREE.Object3D[]>();
  private readonly coinMeshes = new Map<number, THREE.Object3D>();
  private readonly coinPool: THREE.Object3D[] = [];
  private readonly powerupMeshes = new Map<number, THREE.Object3D>();
  private readonly buildingSlots: THREE.Object3D[] = [];
  private readonly propSlots: THREE.Object3D[] = [];
  private readonly archGroups: Record<'YARD' | 'SUBWAY' | 'OVERPASS', THREE.Group[]> = { YARD: [], SUBWAY: [], OVERPASS: [] };
  private readonly clouds: THREE.Object3D[] = [];
  private readonly camTarget = new THREE.Vector3();
  private groundMesh: THREE.Mesh;
  private effectiveQuality: 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH';
  private qualitySetting: PlayQualityTier = 'AUTO';
  private fpsWindow: number[] = [];
  private disposed = false;

  constructor(private readonly container: HTMLElement, quality: PlayQualityTier) {
    this.qualitySetting = quality;
    this.effectiveQuality = quality === 'AUTO' ? 'HIGH' : quality;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.applyQualityDpr();
    this.renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const initTheme = THEME_PALETTES.SUNSET_YARD;
    this.fog = new THREE.FogExp2(initTheme.fog.getHex(), initTheme.fogDensity);
    this.scene.fog = this.fog;

    const aspect = (container.clientWidth || 1280) / Math.max(1, container.clientHeight || 720);
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.25, 280);
    this.camera.position.set(0, 4.9, 7.6);
    this.camera.lookAt(0, 1.9, -18);

    this.skyMat = createSkyDomeMaterial(initTheme);
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(210, 20, 14), this.skyMat));

    this.hemiLight = new THREE.HemisphereLight(initTheme.hemiSky, initTheme.hemiGround, 1.25);
    this.sunLight = new THREE.DirectionalLight(initTheme.sunColor, initTheme.sunIntensity);
    this.sunLight.position.set(16, 28, 18);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-14, 12, -26);
    this.scene.add(this.hemiLight, this.sunLight, rimLight);

    this.textures = createRunnerTextures();
    this.particles = new RunnerParticleSystem(this.textures.glowSprite);
    this.scene.add(this.particles.points);
    this.groundMesh = buildRailCorridor(this.scene, this.textures.ballast);

    const shadowGeo = new THREE.PlaneGeometry(1.75, 1.75);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({ map: this.textures.shadowBlob, transparent: true, depthWrite: false });
    this.playerShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.playerShadow.position.set(0, 0.04, 0);
    this.monsterShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.monsterShadow.scale.setScalar(1.45);
    this.monsterShadow.position.set(0, 0.04, 2.5);
    this.scene.add(this.playerShadow, this.monsterShadow);

    this.magnetRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.045, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 }),
    );
    this.magnetRing.rotation.x = Math.PI / 2;
    this.magnetRing.visible = false;
    this.scene.add(this.magnetRing);

    for (const mode of ['YARD', 'SUBWAY', 'OVERPASS'] as const) {
      for (let i = 0; i < 6; i += 1) {
        const arch = buildTrackArch(mode);
        arch.position.set(0, 0, -i * 28);
        arch.visible = mode === 'YARD';
        this.scene.add(arch);
        this.archGroups[mode].push(arch);
      }
    }
  }

  async load(onProgress: (pct: number, status: string) => void): Promise<void> {
    const pack = await loadRunnerAssets(onProgress);
    if (this.disposed) {
      pack.dispose();
      return;
    }
    this.assets = pack;
    this.scene.add(pack.runner.root, pack.monster.root);

    this.jetpackRig = buildPlayerJetpackRig();
    pack.runner.root.add(this.jetpackRig.group);
    this.hoverboardRig = buildPlayerHoverboardRig();
    pack.runner.root.add(this.hoverboardRig);

    for (let i = 0; i < 12; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const b = pack.buildings[i % pack.buildings.length]!.clone(true);
      b.position.set(side * (13.4 + (i % 3) * 1.0), 0.6, -Math.floor(i / 2) * 30 - 8);
      b.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      this.scene.add(b);
      this.buildingSlots.push(b);

      const useSign = i % 3 === 1;
      const pool = useSign ? pack.signs : pack.streetlights;
      const prop = pool[i % pool.length]!.clone(true);
      prop.position.set(side * (useSign ? 7.8 : 6.4), useSign ? 3.5 : 0.62, -Math.floor(i / 2) * 26 - 5);
      prop.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      this.scene.add(prop);
      this.propSlots.push(prop);
    }
    for (let i = 0; i < 8; i += 1) {
      const cl = pack.cloudTemplate.clone(true);
      cl.position.set((i % 2 === 0 ? -1 : 1) * (16 + (i % 3) * 9), 22 + (i % 3) * 4, -i * 26 - 10);
      cl.scale.setScalar(1.2 + (i % 3) * 0.45);
      this.scene.add(cl);
      this.clouds.push(cl);
    }
  }

  setQuality(quality: PlayQualityTier): void {
    this.qualitySetting = quality;
    if (quality !== 'AUTO') this.effectiveQuality = quality;
    this.applyQualityDpr();
  }

  getQualityLabel(): string {
    return this.effectiveQuality;
  }

  private applyQualityDpr(): void {
    const native = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const cap = this.effectiveQuality === 'HIGH' ? 2 : this.effectiveQuality === 'MEDIUM' ? 1.35 : 0.9;
    this.renderer.setPixelRatio(Math.min(native, cap));
  }

  resize(): void {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private syncObstacleMesh(obs: RunnerObstacle): void {
    let mesh = this.obstacleMeshes.get(obs.id);
    if (!mesh) {
      const poolKey = `${obs.kind}:${obs.variant}:${obs.length}:${obs.paletteIndex}`;
      const bucket = this.obstaclePool.get(poolKey);
      if (bucket && bucket.length > 0) {
        mesh = bucket.pop()!;
      } else if (obs.kind === 'BARRIER_LOW' || obs.kind === 'BARRIER_HIGH') {
        mesh = buildBarrierMesh(obs.kind, this.textures);
      } else {
        const group = new THREE.Group();
        group.add(buildTrainMesh(obs.variant, obs.length, obs.paletteIndex, obs.kind === 'TRAIN_MOVING', this.textures));
        if (obs.kind === 'TRAIN_RAMP') group.add(buildRampMesh(this.textures));
        mesh = group;
      }
      mesh.userData.poolKey = poolKey;
      this.scene.add(mesh);
      this.obstacleMeshes.set(obs.id, mesh);
    }
    mesh.position.set(obs.lane * LANE_WIDTH, 0, -obs.z);
  }

  private updateFpsAndQuality(dt: number): number {
    this.fpsWindow.push(Math.min(120, 1 / Math.max(dt, 0.004)));
    if (this.fpsWindow.length > 45) this.fpsWindow.shift();
    const avg = Math.round(this.fpsWindow.reduce((a, b) => a + b, 0) / this.fpsWindow.length);
    if (this.qualitySetting === 'AUTO' && this.fpsWindow.length === 45) {
      if (avg < 44 && this.effectiveQuality !== 'LOW') {
        this.effectiveQuality = this.effectiveQuality === 'HIGH' ? 'MEDIUM' : 'LOW';
        this.applyQualityDpr(); this.fpsWindow = [];
      } else if (avg > 57 && this.effectiveQuality !== 'HIGH') {
        this.effectiveQuality = 'HIGH';
        this.applyQualityDpr(); this.fpsWindow = [];
      }
    }
    return avg;
  }

  render(state: RunnerState, dt: number): number {
    if (this.disposed) return 60;
    const safeDt = Math.min(Math.max(dt, 0.001), 0.05);
    const avgFps = this.updateFpsAndQuality(dt);

    lerpThemeLighting(state.theme, safeDt, this.skyMat, this.fog, this.sunLight, this.hemiLight);
    const moveSpeed = state.phase === 'PLAYING' ? state.speed : 0;
    this.textures.ballast.offset.y = -(state.trackOffset * 0.062) % 1;

    const scrollDz = moveSpeed * safeDt;
    for (const b of this.buildingSlots) {
      b.position.z += scrollDz;
      if (b.position.z > 22) b.position.z -= 180;
    }
    for (const p of this.propSlots) {
      p.position.z += scrollDz;
      if (p.position.z > 18) p.position.z -= 156;
    }
    for (const cl of this.clouds) {
      cl.position.z += scrollDz * 0.22;
      if (cl.position.z > 24) cl.position.z -= 208;
      cl.visible = state.theme !== 'NEON_SUBWAY';
    }
    const activeArch = state.theme === 'NEON_SUBWAY' ? 'SUBWAY' : state.theme === 'SKYLINE_OVERPASS' ? 'OVERPASS' : 'YARD';
    for (const mode of ['YARD', 'SUBWAY', 'OVERPASS'] as const) {
      for (const arch of this.archGroups[mode]) {
        arch.visible = mode === activeArch;
        arch.position.z += scrollDz;
        if (arch.position.z > 16) arch.position.z -= 168;
      }
    }

    const nowSec = performance.now() * 0.001;
    this.updateCharacters(state, safeDt, nowSec);
    this.syncDynamicEntities(state, nowSec);

    const pMult = this.effectiveQuality === 'LOW' ? 0.4 : this.effectiveQuality === 'MEDIUM' ? 0.7 : 1;
    while (state.burstQueue.length > 0) {
      const b = state.burstQueue.shift()!;
      this.particles.emit(b.x, b.y, -b.z, b.color, Math.max(2, Math.round(b.count * pMult)));
    }
    this.particles.update(safeDt, moveSpeed);
    updateRunnerCamera(this.camera, this.camTarget, state, safeDt, nowSec);
    this.renderer.render(this.scene, this.camera);
    return avgFps;
  }

  private updateCharacters(state: RunnerState, dt: number, nowSec: number): void {
    if (!this.assets) return;
    const { runner, monster } = this.assets;
    runner.root.position.set(state.x, state.y, 0);
    runner.root.rotation.z = THREE.MathUtils.clamp(-state.vx * 0.022, -0.34, 0.34);
    runner.root.rotation.x = state.powerups.jetpack > 0 ? -0.38 : state.rollTimer > 0 ? 0.14 : 0;
    const sx = 1 / Math.sqrt(Math.max(0.5, state.squashY));
    runner.root.scale.set(sx, state.squashY, sx);

    if (state.phase === 'READY') runner.play('Idle_Neutral', 0.2);
    else if (state.phase === 'OVER') runner.play('Death', 0.1, true);
    else if (state.stumbleAnimTimer > 0) runner.play('HitRecieve', 0.08);
    else if (state.rollTimer > 0) runner.play('Roll', 0.08);
    else if (state.powerups.jetpack > 0 || !state.onGround) runner.play('Kick_Left', 0.12);
    else if (state.vx < -3.5) runner.play('Run_Left', 0.1);
    else if (state.vx > 3.5) runner.play('Run_Right', 0.1);
    else runner.play('Run', 0.12);

    runner.mixer.timeScale = state.phase === 'PLAYING' ? 0.95 + (state.speed - 24) * 0.02 : 1;
    runner.mixer.update(dt);

    if (this.jetpackRig) {
      this.jetpackRig.group.visible = state.powerups.jetpack > 0;
      if (state.powerups.jetpack > 0) {
        for (const fl of this.jetpackRig.flames) fl.scale.y = 0.8 + Math.sin(nowSec * 36) * 0.35;
        if (Math.random() < 0.7) this.particles.emit(state.x, state.y + 0.3, 0.45, 0xff7b22, 2, 2.4);
      }
    }
    if (this.hoverboardRig) {
      this.hoverboardRig.visible = state.powerups.hoverboard > 0;
      this.hoverboardRig.position.y = Math.sin(nowSec * 12) * 0.05;
    }

    this.magnetRing.visible = state.powerups.magnet > 0;
    this.magnetRing.position.set(state.x, state.y + 1.0, 0);
    this.magnetRing.rotation.z = nowSec * 3.5;

    const targetMX = state.phase === 'READY' ? -1.85 : state.x * 0.88;
    const monsterX = THREE.MathUtils.lerp(monster.root.position.x, targetMX, Math.min(1, dt * 7));
    const monsterZ = state.phase === 'READY' ? 2.5 : Math.max(1.5, state.monsterDist);
    monster.root.position.set(monsterX, Math.max(0, state.y * 0.35), monsterZ);
    monster.root.scale.setScalar(1 + state.monsterLunge * 0.14);
    if (state.phase === 'OVER') monster.play('Attack', 0.08, false);
    else if (state.phase === 'READY') monster.play('Idle', 0.2);
    else monster.play('Run', 0.12);
    monster.mixer.timeScale = state.phase === 'PLAYING' ? 1.25 + (state.speed - 24) * 0.015 : 1;
    monster.mixer.update(dt);

    const floorY = state.onTrainRoof ? 3.14 : 0.04;
    this.playerShadow.position.set(state.x, Math.min(state.y + 0.04, floorY), 0);
    this.playerShadow.scale.setScalar(Math.max(0.42, 1.15 - (state.y - (state.onTrainRoof ? 3.1 : 0)) * 0.12));
    this.monsterShadow.position.set(monsterX, 0.04, monsterZ);
  }

  private syncDynamicEntities(state: RunnerState, nowSec: number): void {
    const activeObs = new Set<number>();
    for (const obs of state.obstacles) {
      if (obs.z > 165) continue;
      activeObs.add(obs.id);
      this.syncObstacleMesh(obs);
    }
    for (const [id, m] of this.obstacleMeshes.entries()) {
      if (!activeObs.has(id)) {
        this.scene.remove(m);
        this.obstacleMeshes.delete(id);
        const key = String(m.userData.poolKey ?? '');
        const bucket = this.obstaclePool.get(key) ?? [];
        if (bucket.length < 8) {
          bucket.push(m);
          this.obstaclePool.set(key, bucket);
        }
      }
    }

    const activeCoins = new Set<number>();
    if (this.assets) {
      for (const c of state.coinsList) {
        if (c.collected || c.z > 130) continue;
        activeCoins.add(c.id);
        let mesh = this.coinMeshes.get(c.id);
        if (!mesh) {
          mesh = this.coinPool.pop() ?? this.assets.coinTemplate.clone(true);
          this.scene.add(mesh);
          this.coinMeshes.set(c.id, mesh);
        }
        mesh.position.set(c.x, c.y + Math.sin(nowSec * 5 + c.id) * 0.14, -c.z);
        mesh.rotation.y = nowSec * 4.2 + c.id * 0.4;
      }
    }
    for (const [id, m] of this.coinMeshes.entries()) {
      if (!activeCoins.has(id)) {
        this.scene.remove(m);
        this.coinMeshes.delete(id);
        if (this.coinPool.length < 80) this.coinPool.push(m);
      }
    }

    const activePups = new Set<number>();
    for (const p of state.powerupItems) {
      if (p.collected || p.z > 130) continue;
      activePups.add(p.id);
      let mesh = this.powerupMeshes.get(p.id);
      if (!mesh) {
        mesh = buildPowerupPickupMesh(p.kind);
        this.scene.add(mesh);
        this.powerupMeshes.set(p.id, mesh);
      }
      mesh.position.set(p.lane * LANE_WIDTH, p.y + Math.sin(nowSec * 4 + p.id) * 0.22, -p.z);
      mesh.rotation.y = nowSec * 2.6;
    }
    for (const [id, m] of this.powerupMeshes.entries()) {
      if (!activePups.has(id)) {
        this.scene.remove(m);
        this.powerupMeshes.delete(id);
      }
    }
  }

  dispose(): void {
    this.disposed = true;
    this.assets?.dispose();
    this.textures.dispose();
    this.particles.dispose();
    this.skyMat.dispose();
    this.groundMesh.geometry.dispose();
    (this.groundMesh.material as THREE.Material).dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
