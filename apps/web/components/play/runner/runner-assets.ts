import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface RunnerRig {
  root: THREE.Group;
  model: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  currentClip: string;
  play: (clipName: string, fadeSec?: number, loopOnce?: boolean) => void;
}

export interface RunnerAssetPack {
  runner: RunnerRig;
  monster: RunnerRig;
  coinTemplate: THREE.Object3D;
  buildings: THREE.Object3D[];
  streetlights: THREE.Object3D[];
  signs: THREE.Object3D[];
  cloudTemplate: THREE.Object3D;
  dispose: () => void;
}

const MODEL_PATHS = {
  runner: '/games/models/runner-cyber.glb',
  monster: '/games/models/monster-cyber.glb',
  coin: '/games/models/coin.glb',
  bldgSign: '/games/models/bldg-sign.glb',
  bldgBalcony: '/games/models/bldg-balcony.glb',
  bldgCenter: '/games/models/bldg-center.glb',
  bldgTower: '/games/models/bldg-tower.glb',
  streetlight: '/games/models/prop-streetlight.glb',
  traffic: '/games/models/prop-traffic.glb',
  sign1: '/games/models/prop-sign1.glb',
  sign2: '/games/models/prop-sign2.glb',
  hazard: '/games/models/prop-hazard.glb',
  cloud: '/games/models/prop-cloud.glb',
} as const;

function normalizeModel(obj: THREE.Object3D, targetHeight: number, faceNegZ = true, maxWidth?: number): THREE.Group {
  const wrapper = new THREE.Group();
  wrapper.add(obj);
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  box.getSize(size);
  let scale = size.y > 0.001 ? targetHeight / size.y : 1;
  if (maxWidth && Math.max(size.x, size.z) * scale > maxWidth) {
    scale = maxWidth / Math.max(size.x, size.z);
  }
  obj.scale.setScalar(scale);
  obj.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(obj);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  obj.position.set(-center.x, -scaledBox.min.y, -center.z);
  if (faceNegZ) wrapper.rotation.y = Math.PI;
  return wrapper;
}

function buildRig(gltf: GLTF, targetHeight: number, defaultClip: string, maxWidth?: number): RunnerRig {
  const root = new THREE.Group();
  const modelWrap = normalizeModel(gltf.scene, targetHeight, true, maxWidth);
  root.add(modelWrap);

  const mixer = new THREE.AnimationMixer(gltf.scene);
  const actions: Record<string, THREE.AnimationAction> = {};
  for (const clip of gltf.animations) {
    const shortName = clip.name.includes('|') ? (clip.name.split('|').pop() ?? clip.name) : clip.name;
    actions[shortName] = mixer.clipAction(clip);
    actions[clip.name] = actions[shortName];
  }

  const rig: RunnerRig = {
    root,
    model: modelWrap,
    mixer,
    actions,
    currentClip: '',
    play(clipName: string, fadeSec = 0.14, loopOnce = false) {
      if (rig.currentClip === clipName) return;
      const next = actions[clipName] ?? actions[defaultClip] ?? Object.values(actions)[0];
      if (!next) return;
      const prev = actions[rig.currentClip];
      next.reset();
      next.setLoop(loopOnce ? THREE.LoopOnce : THREE.LoopRepeat, loopOnce ? 1 : Infinity);
      next.clampWhenFinished = loopOnce;
      if (prev && prev !== next) next.crossFadeFrom(prev, fadeSec, false);
      next.play();
      rig.currentClip = clipName;
    },
  };
  rig.play(defaultClip, 0);
  return rig;
}

/** Strips combat weapons from runner GLB & brightens cyber streetwear jacket so runner reads cleanly as a parkour sprinter. */
function styleParkourRunner(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const n = (child.name || '').toLowerCase();
    if (n.includes('sword') || n.includes('gun') || n.includes('blade') || n.includes('rifle') || n.includes('weapon') || n.includes('pistol')) {
      child.visible = false;
      return;
    }
    if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
      const m = child.material.clone();
      const mn = (m.name || '').toLowerCase();
      if (mn.includes('orange') || mn.includes('yellow') || mn.includes('jacket') || mn.includes('main')) {
        m.color.set('#0ea5e9');
        m.emissive.set('#0369a1');
        m.emissiveIntensity = 0.28;
      } else if (mn.includes('visor') || mn.includes('eye') || mn.includes('light')) {
        m.color.set('#38bdf8');
        m.emissive.set('#38bdf8');
        m.emissiveIntensity = 1.6;
      }
      m.roughness = Math.min(0.65, m.roughness);
      child.material = m;
    }
  });
}

/** Styles the towering bipedal cyber-beast with dark obsidian armor, crimson magma glow, and menacing red eyes. */
function styleMenacingMonster(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const n = (child.name || '').toLowerCase();
    if (n.includes('gun') || n.includes('weapon')) {
      child.visible = false;
      return;
    }
    if (!(child instanceof THREE.Mesh)) return;
    const mat = child.material;
    if (mat instanceof THREE.MeshStandardMaterial) {
      const cloned = mat.clone();
      const mn = (cloned.name || '').toLowerCase();
      if (mn.includes('eye') || mn.includes('glow') || mn.includes('light') || mn.includes('red') || mn.includes('orange')) {
        cloned.color.set('#ff1e42');
        cloned.emissive.set('#ff1e42');
        cloned.emissiveIntensity = 3.0;
      } else {
        cloned.color.set('#1f1229');
        cloned.emissive.set('#5b0a24');
        cloned.emissiveIntensity = 0.45;
        cloned.roughness = 0.35;
        cloned.metalness = 0.55;
      }
      child.material = cloned;
    }
  });

  // Glowing crimson beast visor eyes & horned crown aura
  const eyeGeo = new THREE.SphereGeometry(0.1, 10, 10);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
  const lEye = new THREE.Mesh(eyeGeo, eyeMat);
  const rEye = new THREE.Mesh(eyeGeo, eyeMat);
  lEye.position.set(-0.2, 1.48, -0.52);
  rEye.position.set(0.2, 1.48, -0.52);

  const hornGeo = new THREE.ConeGeometry(0.09, 0.42, 6);
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 1.2 });
  const lHorn = new THREE.Mesh(hornGeo, hornMat);
  const rHorn = new THREE.Mesh(hornGeo, hornMat);
  lHorn.position.set(-0.28, 1.92, -0.08);
  lHorn.rotation.z = 0.42;
  rHorn.position.set(0.28, 1.92, -0.08);
  rHorn.rotation.z = -0.42;
  obj.add(lEye, rEye, lHorn, rHorn);
}

function styleCoinGold(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.material = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.48,
      metalness: 0.85,
      roughness: 0.16,
    });
  });
}

function enhanceNeonSign(obj: THREE.Object3D, glowColor: number): void {
  obj.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    if (child.material instanceof THREE.MeshStandardMaterial) {
      const c = child.material.clone();
      c.emissive.setHex(glowColor);
      c.emissiveIntensity = 0.5;
      child.material = c;
    }
  });
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.geometry?.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      for (const val of Object.values(m)) {
        if (val instanceof THREE.Texture) val.dispose();
      }
      m.dispose();
    }
  });
}

export async function loadRunnerAssets(
  onProgress: (pct: number, status: string) => void,
): Promise<RunnerAssetPack> {
  const manager = new THREE.LoadingManager();
  const loader = new GLTFLoader(manager);
  const entries = Object.entries(MODEL_PATHS) as Array<[keyof typeof MODEL_PATHS, string]>;
  const loaded = new Map<keyof typeof MODEL_PATHS, GLTF>();

  let doneCount = 0;
  onProgress(6, 'Loading 3D runner & world models…');

  await Promise.all(
    entries.map(async ([key, url]) => {
      const gltf = await loader.loadAsync(url);
      loaded.set(key, gltf);
      doneCount += 1;
      const pct = 10 + Math.round((doneCount / entries.length) * 84);
      const label =
        doneCount < 4
          ? 'Rigging parkour runner & Shadow Beast…'
          : doneCount < 9
            ? 'Building city skyline & neon props…'
            : 'Preparing PBR rails & trains…';
      onProgress(pct, label);
    }),
  );

  const runnerGltf = loaded.get('runner');
  const monsterGltf = loaded.get('monster');
  const coinGltf = loaded.get('coin');
  if (!runnerGltf || !monsterGltf || !coinGltf) {
    throw new Error('Core runner 3D models failed to load');
  }

  const runner = buildRig(runnerGltf, 1.92, 'Idle_Neutral', 1.4);
  styleParkourRunner(runner.root);

  const monster = buildRig(monsterGltf, 2.15, 'Run', 2.25);
  styleMenacingMonster(monster.root);

  const coinTemplate = normalizeModel(coinGltf.scene, 0.78, false);
  styleCoinGold(coinTemplate);

  const buildings = [
    normalizeModel(loaded.get('bldgSign')!.scene, 12.0, false, 11.5),
    normalizeModel(loaded.get('bldgBalcony')!.scene, 14.5, false, 11.5),
    normalizeModel(loaded.get('bldgCenter')!.scene, 17.5, false, 12.0),
    normalizeModel(loaded.get('bldgTower')!.scene, 21.5, false, 12.0),
  ];

  const streetlights = [
    normalizeModel(loaded.get('streetlight')!.scene, 6.0, false, 2.2),
    normalizeModel(loaded.get('traffic')!.scene, 5.4, false, 2.2),
  ];

  const signColors = [0x38bdf8, 0xf43f5e, 0xfacc15];
  const signKeys: Array<keyof typeof MODEL_PATHS> = ['sign1', 'sign2', 'hazard'];
  const signs = signKeys.map((k, idx) => {
    const m = normalizeModel(loaded.get(k)!.scene, 2.2, false, 2.4);
    enhanceNeonSign(m, signColors[idx % signColors.length] ?? 0x38bdf8);
    return m;
  });

  const cloudTemplate = normalizeModel(loaded.get('cloud')!.scene, 4.2, false, 8.5);
  cloudTemplate.traverse((c) => {
    if (c instanceof THREE.Mesh) {
      c.material = new THREE.MeshStandardMaterial({
        color: 0xfff7ed,
        emissive: 0xfed7aa,
        emissiveIntensity: 0.35,
        roughness: 0.85,
      });
    }
  });

  onProgress(100, 'Ready to sprint!');

  return {
    runner,
    monster,
    coinTemplate,
    buildings,
    streetlights,
    signs,
    cloudTemplate,
    dispose() {
      runner.mixer.stopAllAction();
      monster.mixer.stopAllAction();
      disposeObjectTree(runner.root);
      disposeObjectTree(monster.root);
      disposeObjectTree(coinTemplate);
      buildings.forEach(disposeObjectTree);
      streetlights.forEach(disposeObjectTree);
      signs.forEach(disposeObjectTree);
      disposeObjectTree(cloudTemplate);
    },
  };
}
