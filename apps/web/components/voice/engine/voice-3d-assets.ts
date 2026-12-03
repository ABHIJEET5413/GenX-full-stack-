'use client';

import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

export type LoadedPbrSet = {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
};

export type RocketboxManifest = {
  id: string;
  source: string;
  textures: {
    bodyColor?: string;
    bodyNormal?: string;
    bodySpec?: string;
    headColor?: string;
    headNormal?: string;
    headSpec?: string;
    hairOpacity?: string;
    [k: string]: string | undefined;
  };
};

type SerializedTrack = { name: string; type: string; times: number[]; values: number[] };
type SerializedClip = { name: string; duration: number; tracks: SerializedTrack[] };

const gltfLoader = new GLTFLoader();
// Suppress legacy relative .tga lookups embedded inside Rocketbox FBX files; we immediately bind optimized .webp PBR maps
const fbxManager = new THREE.LoadingManager();
fbxManager.setURLModifier((url) =>
  /\.tga($|\?)/i.test(url)
    ? 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
    : url,
);
const fbxLoader = new FBXLoader(fbxManager);
const rgbeLoader = new RGBELoader();
const texLoader = new THREE.TextureLoader();

const gltfTemplateCache = new Map<string, Promise<THREE.Group>>();
const fbxTemplateCache = new Map<string, Promise<{ scene: THREE.Group; manifest: RocketboxManifest }>>();
const clipCache = new Map<string, Promise<THREE.AnimationClip | null>>();
const texCache = new Map<string, THREE.Texture>();
let contactShadowTex: THREE.CanvasTexture | null = null;

export function loadImageTexture(url: string, repeatX = 1, repeatY = 1, isColor = true): THREE.Texture {
  const key = `${url}|${repeatX}|${repeatY}|${isColor ? 1 : 0}`;
  const cached = texCache.get(key);
  if (cached) return cached;
  const tex = texLoader.load(url);
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  texCache.set(key, tex);
  return tex;
}

export function loadPbrTextureSet(folder: string, repeatX: number, repeatY: number): LoadedPbrSet {
  const base = `/voice-3d/textures/${folder}`;
  return {
    map: loadImageTexture(`${base}/diff.jpg`, repeatX, repeatY, true),
    normalMap: loadImageTexture(`${base}/nor.jpg`, repeatX, repeatY, false),
    roughnessMap: loadImageTexture(`${base}/rough.jpg`, repeatX, repeatY, false),
  };
}

/** Loads Poly Haven CC0 1K HDRI for physically accurate interior reflections & irradiance */
export async function loadLoungeHdrEnv(renderer: THREE.WebGLRenderer): Promise<THREE.Texture | null> {
  try {
    const hdr = await rgbeLoader.loadAsync('/voice-3d/env/lounge.hdr');
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const rt = pmrem.fromEquirectangular(hdr);
    hdr.dispose();
    pmrem.dispose();
    return rt.texture;
  } catch {
    return null;
  }
}

/** Soft baked radial contact shadow decal so sofas, tables & human feet feel grounded */
export function getContactShadowTexture(): THREE.CanvasTexture {
  if (contactShadowTex) return contactShadowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  g.addColorStop(0, 'rgba(5, 6, 10, 0.72)');
  g.addColorStop(0.55, 'rgba(8, 10, 16, 0.36)');
  g.addColorStop(1, 'rgba(8, 10, 16, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  contactShadowTex = new THREE.CanvasTexture(c);
  contactShadowTex.needsUpdate = true;
  return contactShadowTex;
}

export function createContactShadowPlane(width: number, depth: number, opacity = 0.65): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.022;
  return mesh;
}

/** Loads & clones a Poly Haven CC0 GLTF furniture model grounded at y=0 */
export async function cloneFurnitureModel(
  modelId: string,
  scale = 1,
  opts?: { tintHex?: string; roughnessBoost?: number },
): Promise<THREE.Group | null> {
  const url = `/voice-3d/furniture/${modelId}/${modelId}_1k.gltf`;
  let promise = gltfTemplateCache.get(url);
  if (!promise) {
    promise = gltfLoader.loadAsync(url).then((gltf) => {
      const root = gltf.scene;
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      const center = new THREE.Vector3();
      box.getCenter(center);
      root.position.set(-center.x, -box.min.y, -center.z);
      const wrap = new THREE.Group();
      wrap.add(root);
      wrap.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      return wrap;
    });
    gltfTemplateCache.set(url, promise);
  }
  try {
    const tpl = await promise;
    const cloned = tpl.clone(true);
    cloned.scale.setScalar(scale);
    if (opts?.tintHex || opts?.roughnessBoost !== undefined) {
      const tint = opts.tintHex ? new THREE.Color(opts.tintHex) : null;
      cloned.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          const cloneMat = (m: THREE.Material) => {
            const next = m.clone();
            if (next instanceof THREE.MeshStandardMaterial) {
              if (tint) next.color.lerp(tint, 0.35);
              if (opts.roughnessBoost !== undefined) {
                next.roughness = Math.min(1, Math.max(0.15, next.roughness + opts.roughnessBoost));
              }
            }
            return next;
          };
          o.material = Array.isArray(o.material) ? o.material.map(cloneMat) : cloneMat(o.material);
        }
      });
    }
    return cloned;
  } catch {
    return null;
  }
}

/** Builds clean PBR MeshStandardMaterials with WebP normal/color/opacity maps on a Rocketbox human */
function applyRocketboxPbrMaterials(root: THREE.Group, baseUrl: string, manifest: RocketboxManifest): void {
  const tex = manifest.textures;
  const loadOpt = (file: string | undefined, isColor: boolean) =>
    file ? loadImageTexture(`${baseUrl}/${file}`, 1, 1, isColor) : null;

  const bodyMap = loadOpt(tex.bodyColor, true);
  const bodyNorm = loadOpt(tex.bodyNormal, false);
  const headMap = loadOpt(tex.headColor, true);
  const headNorm = loadOpt(tex.headNormal, false);
  const hairMap = loadOpt(tex.hairOpacity, true);

  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.castShadow = true;
    o.receiveShadow = true;
    // Prevent SkinnedMesh bounding-sphere culling glitches when sitting or gesturing
    o.frustumCulled = false;
    const mapMat = (orig: THREE.Material, idx: number): THREE.MeshStandardMaterial => {
      // Inspect ONLY material name (never mesh name, which ends in "_opacity" on Rocketbox meshes!)
      const matName = (orig?.name ?? '').toLowerCase();
      const isHairOrEyelash =
        matName.includes('opacity') || matName.includes('hair') || matName.includes('eyelash') || idx === 2;
      const isHead = !isHairOrEyelash && (matName.includes('head') || matName.includes('face') || idx === 1);

      if (isHairOrEyelash && hairMap) {
        const mat = new THREE.MeshStandardMaterial({
          name: orig?.name || 'hair',
          map: hairMap,
          alphaTest: 0.58,
          transparent: false,
          side: THREE.DoubleSide,
          roughness: 0.62,
          metalness: 0.04,
          envMapIntensity: 0.6,
        });
        mat.userData.slot = 'hair';
        return mat;
      }
      if (isHead && headMap) {
        const mat = new THREE.MeshPhysicalMaterial({
          name: orig?.name || 'head',
          map: headMap,
          normalMap: headNorm,
          normalScale: new THREE.Vector2(0.48, 0.48),
          roughness: 0.52,
          metalness: 0.02,
          sheen: 0.3,
          sheenRoughness: 0.72,
          sheenColor: new THREE.Color('#f7dbc7'),
          clearcoat: 0.06,
          clearcoatRoughness: 0.46,
          envMapIntensity: 0.74,
        });
        mat.userData.slot = 'head';
        return mat;
      }
      const mat = new THREE.MeshPhysicalMaterial({
        name: orig?.name || 'body',
        map: bodyMap,
        normalMap: bodyNorm,
        normalScale: new THREE.Vector2(0.84, 0.84),
        roughness: 0.74,
        metalness: 0.05,
        sheen: 0.4,
        sheenRoughness: 0.76,
        sheenColor: new THREE.Color('#dfd9d0'),
        envMapIntensity: 0.78,
      });
      mat.userData.slot = 'body';
      return mat;
    };
    o.material = Array.isArray(o.material)
      ? o.material.map((m, i) => mapMat(m, i))
      : mapMat(o.material, 0);
  });
}

/** Loads, normalizes to real-world ~1.72m height & caches a Microsoft Rocketbox rigged human */
export async function cloneRocketboxAvatar(avatarId: string): Promise<THREE.Group | null> {
  const baseUrl = `/voice-3d/avatars/${avatarId}`;
  let promise = fbxTemplateCache.get(avatarId);
  if (!promise) {
    promise = (async () => {
      const [manRes, fbx] = await Promise.all([
        fetch(`${baseUrl}/manifest.json`).then((r) => r.json() as Promise<RocketboxManifest>),
        fbxLoader.loadAsync(`${baseUrl}/model.fbx`),
      ]);
      // Rocketbox FBX exports are in cm (~172 units tall) — normalize cleanly to real meters (~1.72m)
      fbx.updateMatrixWorld(true);
      const rawBox = new THREE.Box3().setFromObject(fbx);
      const rawH = Math.max(0.01, rawBox.max.y - rawBox.min.y);
      const targetH = avatarId.startsWith('f') ? 1.68 : 1.78;
      const scale = targetH / rawH;
      fbx.scale.setScalar(scale);
      fbx.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(fbx);
      fbx.position.y -= box.min.y;
      applyRocketboxPbrMaterials(fbx, baseUrl, manRes);
      return { scene: fbx, manifest: manRes };
    })();
    fbxTemplateCache.set(avatarId, promise);
  }
  try {
    const { scene } = await promise;
    const cloned = SkeletonUtils.clone(scene) as THREE.Group;
    // Clone materials per avatar instance so skin/wardrobe tinting stays independent
    cloned.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
      }
    });
    return cloned;
  } catch {
    return null;
  }
}

/** Loads & reconstructs a cached Three.js AnimationClip from compact Rocketbox mocap JSON */
export async function loadMocapClip(clipKey: string): Promise<THREE.AnimationClip | null> {
  let promise = clipCache.get(clipKey);
  if (!promise) {
    promise = fetch(`/voice-3d/animations/${clipKey}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<SerializedClip>) : null))
      .then((data) => {
        if (!data) return null;
        const tracks: THREE.KeyframeTrack[] = data.tracks.map((t) =>
          t.type === 'quaternion'
            ? new THREE.QuaternionKeyframeTrack(t.name, t.times, t.values)
            : new THREE.VectorKeyframeTrack(t.name, t.times, t.values),
        );
        return new THREE.AnimationClip(data.name, data.duration, tracks);
      })
      .catch(() => null);
    clipCache.set(clipKey, promise);
  }
  return promise;
}
