import * as THREE from 'three';

export interface TowerBlock {
  mesh: THREE.Mesh;
  x: number;
  z: number;
  w: number;
  d: number;
  y: number;
}

interface FallingDebris {
  mesh: THREE.Mesh;
  vy: number;
  rx: number;
  rz: number;
  life: number;
}

interface PulseRing {
  mesh: THREE.Mesh;
  life: number;
}

export interface TowerDropResult {
  missed: boolean;
  perfect: boolean;
  streak: number;
  level: number;
  scoreDelta: number;
  coinsDelta: number;
}

const BLOCK_H = 0.65;
const START_SIZE = 4.6;
const SWING_BOUND = 6.2;

export class ApexTowerScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.OrthographicCamera;
  private readonly skyMat: THREE.ShaderMaterial;
  private readonly blocks: TowerBlock[] = [];
  private readonly debris: FallingDebris[] = [];
  private readonly rings: PulseRing[] = [];
  private activeMesh: THREE.Mesh | null = null;

  private axis: 'x' | 'z' = 'x';
  private moveDir = 1;
  private activeX = 0;
  private activeZ = 0;
  private activeW = START_SIZE;
  private activeD = START_SIZE;
  private level = 0;
  private streak = 0;
  private camY = 4;
  private camZoom = 1;
  private zoomOutMode = false;
  private disposed = false;

  constructor(private readonly container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.style.background = 'linear-gradient(180deg, #0b102c 0%, #3b1464 52%, #c2410c 100%)';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const aspect = (container.clientWidth || 1280) / Math.max(1, container.clientHeight || 720);
    const frustum = 12;
    this.camera = new THREE.OrthographicCamera((-frustum * aspect) / 2, (frustum * aspect) / 2, frustum / 2, -frustum / 2, -60, 120);
    this.camera.position.set(14, 15, 14);
    this.camera.lookAt(0, 2, 0);

    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      transparent: true,
      opacity: 0,
      uniforms: {
        uTop: { value: new THREE.Color('#0b102c') },
        uBot: { value: new THREE.Color('#c2410c') },
      },
      vertexShader: `void main(){ gl_Position = vec4(0.0); }`,
      fragmentShader: `void main(){ discard; }`,
    });

    const hemi = new THREE.HemisphereLight(0xfef3c7, 0x312e81, 1.2);
    const dir = new THREE.DirectionalLight(0xffffff, 1.9);
    dir.position.set(12, 24, 10);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rim.position.set(-14, 10, -12);
    this.scene.add(hemi, dir, rim);

    this.reset(false);
  }

  private blockColor(lvl: number): THREE.Color {
    const hue = ((lvl * 14 + 28) % 360) / 360;
    return new THREE.Color().setHSL(hue, 0.78, 0.56);
  }

  private makeSlab(w: number, d: number, lvl: number, isBase = false): THREE.Mesh {
    const h = isBase ? 4.5 : BLOCK_H;
    const col = isBase ? new THREE.Color('#1e1b4b') : this.blockColor(lvl);
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col.clone().multiplyScalar(isBase ? 0.12 : 0.2),
      metalness: 0.35,
      roughness: 0.28,
    });
    return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  }

  reset(spawnMoving = true): void {
    for (const b of this.blocks) {
      this.scene.remove(b.mesh);
      b.mesh.geometry.dispose();
      (b.mesh.material as THREE.Material).dispose();
    }
    this.blocks.length = 0;
    for (const d of this.debris) {
      this.scene.remove(d.mesh);
      d.mesh.geometry.dispose();
      (d.mesh.material as THREE.Material).dispose();
    }
    this.debris.length = 0;
    for (const r of this.rings) {
      this.scene.remove(r.mesh);
      r.mesh.geometry.dispose();
      (r.mesh.material as THREE.Material).dispose();
    }
    this.rings.length = 0;
    if (this.activeMesh) {
      this.scene.remove(this.activeMesh);
      this.activeMesh.geometry.dispose();
      (this.activeMesh.material as THREE.Material).dispose();
      this.activeMesh = null;
    }

    this.level = 0;
    this.streak = 0;
    this.activeW = START_SIZE;
    this.activeD = START_SIZE;
    this.activeX = 0;
    this.activeZ = 0;
    this.camY = 3.2;
    this.camZoom = 1;
    this.zoomOutMode = false;

    const base = this.makeSlab(START_SIZE, START_SIZE, 0, true);
    base.position.set(0, -2.25, 0);
    this.scene.add(base);
    this.blocks.push({ mesh: base, x: 0, z: 0, w: START_SIZE, d: START_SIZE, y: 0 });

    if (spawnMoving) this.spawnNextActive();
  }

  private spawnNextActive(): void {
    this.level += 1;
    this.axis = this.level % 2 === 1 ? 'x' : 'z';
    this.moveDir = this.level % 4 < 2 ? 1 : -1;
    const prev = this.blocks[this.blocks.length - 1]!;
    this.activeX = this.axis === 'x' ? -SWING_BOUND * this.moveDir : prev.x;
    this.activeZ = this.axis === 'z' ? -SWING_BOUND * this.moveDir : prev.z;
    this.activeW = prev.w;
    this.activeD = prev.d;

    const mesh = this.makeSlab(this.activeW, this.activeD, this.level);
    mesh.position.set(this.activeX, this.level * BLOCK_H - BLOCK_H / 2, this.activeZ);
    this.scene.add(mesh);
    this.activeMesh = mesh;
  }

  drop(): TowerDropResult {
    const prev = this.blocks[this.blocks.length - 1];
    if (!prev || !this.activeMesh) {
      return { missed: true, perfect: false, streak: 0, level: this.level, scoreDelta: 0, coinsDelta: 0 };
    }

    const isX = this.axis === 'x';
    const delta = isX ? this.activeX - prev.x : this.activeZ - prev.z;
    const size = isX ? this.activeW : this.activeD;
    const absDelta = Math.abs(delta);

    if (absDelta >= size) {
      // Complete miss -> drop entire active block as falling debris
      this.debris.push({
        mesh: this.activeMesh,
        vy: -1.5,
        rx: isX ? 0 : Math.sign(delta) * 2.5,
        rz: isX ? -Math.sign(delta) * 2.5 : 0,
        life: 2.2,
      });
      this.activeMesh = null;
      this.zoomOutMode = true;
      return { missed: true, perfect: false, streak: 0, level: this.level, scoreDelta: 0, coinsDelta: 0 };
    }

    const yPos = this.level * BLOCK_H - BLOCK_H / 2;
    const isPerfect = absDelta <= 0.24;
    let newW = this.activeW;
    let newD = this.activeD;
    let newX = this.activeX;
    let newZ = this.activeZ;

    if (isPerfect) {
      this.streak += 1;
      newX = prev.x;
      newZ = prev.z;
      // Reward 3+ streak with gentle width recovery
      if (this.streak >= 3) {
        newW = Math.min(START_SIZE, newW + 0.18);
        newD = Math.min(START_SIZE, newD + 0.18);
      }
      this.spawnPerfectRing(newX, yPos - BLOCK_H * 0.4, newZ, Math.max(newW, newD) * 0.72);
    } else {
      this.streak = 0;
      const overlap = size - absDelta;
      const cutSize = absDelta;
      if (isX) {
        newW = overlap;
        newX = prev.x + delta / 2;
        const cutX = newX + Math.sign(delta) * (overlap / 2 + cutSize / 2);
        const cutMesh = this.makeSlab(cutSize, newD, this.level);
        cutMesh.position.set(cutX, yPos, newZ);
        this.scene.add(cutMesh);
        this.debris.push({ mesh: cutMesh, vy: -0.6, rx: 0, rz: -Math.sign(delta) * 3.2, life: 1.8 });
      } else {
        newD = overlap;
        newZ = prev.z + delta / 2;
        const cutZ = newZ + Math.sign(delta) * (overlap / 2 + cutSize / 2);
        const cutMesh = this.makeSlab(newW, cutSize, this.level);
        cutMesh.position.set(newX, yPos, cutZ);
        this.scene.add(cutMesh);
        this.debris.push({ mesh: cutMesh, vy: -0.6, rx: Math.sign(delta) * 3.2, rz: 0, life: 1.8 });
      }
    }

    // Replace active mesh with finalized placed slab
    this.scene.remove(this.activeMesh);
    this.activeMesh.geometry.dispose();
    (this.activeMesh.material as THREE.Material).dispose();
    this.activeMesh = null;

    const placed = this.makeSlab(newW, newD, this.level);
    placed.position.set(newX, yPos, newZ);
    this.scene.add(placed);
    this.blocks.push({ mesh: placed, x: newX, z: newZ, w: newW, d: newD, y: yPos });

    const scoreDelta = isPerfect ? 150 + this.streak * 60 : Math.round(70 + (newW * newD / (START_SIZE * START_SIZE)) * 50);
    const coinsDelta = isPerfect ? 2 + Math.min(4, Math.floor(this.streak / 2)) : 1;

    this.spawnNextActive();
    return { missed: false, perfect: isPerfect, streak: this.streak, level: this.level - 1, scoreDelta, coinsDelta };
  }

  private spawnPerfectRing(x: number, y: number, z: number, radius: number): void {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius, radius + 0.18, 32),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.92, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y, z);
    this.scene.add(ring);
    this.rings.push({ mesh: ring, life: 0.55 });
  }

  resize(): void {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    const aspect = w / h;
    const frustum = 12;
    this.camera.left = (-frustum * aspect) / 2;
    this.camera.right = (frustum * aspect) / 2;
    this.camera.top = frustum / 2;
    this.camera.bottom = -frustum / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  render(dt: number, active: boolean): void {
    if (this.disposed) return;
    const safeDt = Math.min(dt, 0.05);

    if (active && this.activeMesh) {
      const speed = Math.min(13.5, 5.4 + this.level * 0.22);
      if (this.axis === 'x') {
        this.activeX += speed * this.moveDir * safeDt;
        if (this.activeX > SWING_BOUND) { this.activeX = SWING_BOUND; this.moveDir = -1; }
        if (this.activeX < -SWING_BOUND) { this.activeX = -SWING_BOUND; this.moveDir = 1; }
      } else {
        this.activeZ += speed * this.moveDir * safeDt;
        if (this.activeZ > SWING_BOUND) { this.activeZ = SWING_BOUND; this.moveDir = -1; }
        if (this.activeZ < -SWING_BOUND) { this.activeZ = -SWING_BOUND; this.moveDir = 1; }
      }
      this.activeMesh.position.x = this.activeX;
      this.activeMesh.position.z = this.activeZ;
    }

    // Update falling cut overhangs
    for (let i = this.debris.length - 1; i >= 0; i -= 1) {
      const d = this.debris[i]!;
      d.life -= safeDt;
      d.vy -= 26 * safeDt;
      d.mesh.position.y += d.vy * safeDt;
      d.mesh.rotation.x += d.rx * safeDt;
      d.mesh.rotation.z += d.rz * safeDt;
      if (d.life <= 0) {
        this.scene.remove(d.mesh);
        d.mesh.geometry.dispose();
        (d.mesh.material as THREE.Material).dispose();
        this.debris.splice(i, 1);
      }
    }

    // Update golden perfect-drop shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i -= 1) {
      const r = this.rings[i]!;
      r.life -= safeDt;
      r.mesh.scale.addScalar(safeDt * 2.4);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, r.life / 0.55);
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        (r.mesh.material as THREE.Material).dispose();
        this.rings.splice(i, 1);
      }
    }

    // Smooth altitude sky shift (Dusk -> Violet Stratosphere -> Deep Cosmos)
    const alt = Math.min(1, this.level / 32);
    const botCol = new THREE.Color('#c2410c').lerp(new THREE.Color('#1d4ed8'), alt);
    const topCol = new THREE.Color('#1e103c').lerp(new THREE.Color('#020617'), alt);
    (this.skyMat.uniforms.uBot!.value as THREE.Color).lerp(botCol, safeDt * 2);
    (this.skyMat.uniforms.uTop!.value as THREE.Color).lerp(topCol, safeDt * 2);

    const targetY = this.zoomOutMode ? Math.max(3, this.level * BLOCK_H * 0.5) : 3.2 + this.level * BLOCK_H;
    this.camY += (targetY - this.camY) * Math.min(1, safeDt * 5);
    const targetZoom = this.zoomOutMode ? Math.max(0.45, 1 - this.level * 0.022) : 1;
    this.camZoom += (targetZoom - this.camZoom) * Math.min(1, safeDt * 3.5);
    this.camera.zoom = this.camZoom;
    this.camera.position.set(14, this.camY + 11.5, 14);
    this.camera.lookAt(0, this.camY - 0.8, 0);
    this.camera.updateProjectionMatrix();
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.disposed = true;
    this.reset(false);
    this.skyMat.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
