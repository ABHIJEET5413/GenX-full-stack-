import * as THREE from 'three';
import type { TowerTextureBank } from './tower-textures';

export interface SiteEnvironmentHandles {
  root: THREE.Group;
  clouds: THREE.Group[];
  stars: THREE.Points;
  sunDisc: THREE.Mesh;
  dispose: () => void;
}

export function createSiteEnvironment(textures: TowerTextureBank): SiteEnvironmentHandles {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const clouds: THREE.Group[] = [];

  const groundMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.92, metalness: 0.05 });
  const plazaMat = new THREE.MeshStandardMaterial({
    map: textures.concrete,
    color: 0xc8bfb2,
    roughness: 0.84,
    metalness: 0.04,
  });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0x2c3645, roughness: 0.5, metalness: 0.45 });
  const guideMat = new THREE.MeshBasicMaterial({ color: 0xf6c95b, transparent: true, opacity: 0.65 });
  const hazardMat = new THREE.MeshStandardMaterial({ map: textures.hazard, roughness: 0.55, metalness: 0.15 });
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf06b2e, roughness: 0.48 });
  const beamMat = new THREE.MeshStandardMaterial({ color: 0xc25532, roughness: 0.58, metalness: 0.55 });
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xfff3e6,
    roughness: 0.95,
    metalness: 0,
    transparent: true,
    opacity: 0.86,
  });
  disposables.push(groundMat, plazaMat, collarMat, guideMat, hazardMat, coneMat, beamMat, cloudMat);

  // Urban construction ground plane
  const groundGeo = new THREE.PlaneGeometry(180, 180);
  disposables.push(groundGeo);
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.1;
  ground.receiveShadow = true;
  root.add(ground);

  // Raised concrete construction plinth (top at -0.03) + proud beveled steel anchor collar (top at 0.0) -> zero Z-fighting!
  const padGeo = new THREE.BoxGeometry(5.4, 1.07, 5.4);
  const collarGeo = new THREE.BoxGeometry(3.45, 0.14, 3.45);
  const crossGeo = new THREE.PlaneGeometry(2.55, 0.08);
  disposables.push(padGeo, collarGeo, crossGeo);

  const pad = new THREE.Mesh(padGeo, plazaMat);
  pad.position.y = -0.565;
  pad.receiveShadow = true;
  root.add(pad);

  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.y = -0.07;
  collar.receiveShadow = true;
  root.add(collar);

  const crossX = new THREE.Mesh(crossGeo, guideMat);
  crossX.rotation.x = -Math.PI / 2;
  crossX.position.y = 0.014;
  const crossZ = new THREE.Mesh(crossGeo, guideMat);
  crossZ.rotation.x = -Math.PI / 2;
  crossZ.rotation.z = Math.PI / 2;
  crossZ.position.y = 0.014;
  root.add(crossX, crossZ);

  // Construction-site barriers, traffic cones, and stacked steel I-beams
  const barrierGeo = new THREE.BoxGeometry(1.9, 0.42, 0.14);
  const legGeo = new THREE.BoxGeometry(0.1, 0.72, 0.1);
  const coneGeo = new THREE.ConeGeometry(0.16, 0.44, 10);
  const ibeamGeo = new THREE.BoxGeometry(3.2, 0.22, 0.24);
  disposables.push(barrierGeo, legGeo, coneGeo, ibeamGeo);

  for (const [bx, bz, rot] of [
    [-4.2, 2.8, 0.25],
    [4.4, 2.7, -0.22],
    [-4.8, -2.5, -0.35],
    [4.8, -2.4, 0.3],
  ] as [number, number, number][]) {
    const bGroup = new THREE.Group();
    const board = new THREE.Mesh(barrierGeo, hazardMat);
    board.position.y = 0.56;
    board.castShadow = true;
    const legL = new THREE.Mesh(legGeo, collarMat);
    legL.position.set(-0.72, 0.36, 0);
    const legR = new THREE.Mesh(legGeo, collarMat);
    legR.position.set(0.72, 0.36, 0);
    bGroup.add(board, legL, legR);
    bGroup.position.set(bx, -1.1, bz);
    bGroup.rotation.y = rot;
    root.add(bGroup);
  }

  for (const [cx, cz] of [
    [-3.1, 3.2],
    [3.2, 3.1],
    [-3.6, 1.4],
    [3.8, 1.1],
  ] as [number, number][]) {
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(cx, -0.88, cz);
    cone.castShadow = true;
    root.add(cone);
  }

  for (let i = 0; i < 3; i += 1) {
    const beam = new THREE.Mesh(ibeamGeo, beamMat);
    beam.position.set(-6.2, -0.98 + (i === 2 ? 0.22 : 0), -0.4 + (i % 2) * 0.32);
    beam.rotation.y = 0.18;
    beam.castShadow = true;
    root.add(beam);
  }

  // Warm atmospheric stylized 3D city skyline semicircle behind the site
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 128;
  skyCanvas.height = 256;
  const sctx = skyCanvas.getContext('2d')!;
  sctx.fillStyle = '#5c6a84';
  sctx.fillRect(0, 0, 128, 256);
  for (let wy = 14; wy < 236; wy += 20) {
    for (let wx = 12; wx < 116; wx += 22) {
      const lit = (wx * 7 + wy * 13) % 5 === 0;
      sctx.fillStyle = lit ? 'rgba(255, 224, 152, 0.72)' : 'rgba(28, 38, 56, 0.38)';
      sctx.fillRect(wx, wy, 12, 11);
    }
  }
  const skylineTex = new THREE.CanvasTexture(skyCanvas);
  skylineTex.colorSpace = THREE.SRGBColorSpace;
  skylineTex.wrapS = THREE.RepeatWrapping;
  skylineTex.wrapT = THREE.RepeatWrapping;
  disposables.push(skylineTex);

  const skylineTints = [0x8b93ab, 0x9c92a6, 0x7f8fa6, 0xa89298, 0x7a889e];
  const skylineMats = skylineTints.map(
    (c) => new THREE.MeshStandardMaterial({ map: skylineTex, color: c, roughness: 0.9, metalness: 0.05 }),
  );
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x677287, roughness: 0.85 });
  disposables.push(...skylineMats, roofMat);

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  disposables.push(unitBox);

  for (let i = 0; i < 38; i += 1) {
    const angle = -Math.PI * 0.94 + (i / 37) * Math.PI * 0.88;
    const ring = i % 2 === 0 ? 40 + (i % 4) * 4.5 : 58 + (i % 4) * 5;
    const x = Math.cos(angle) * ring;
    const z = Math.sin(angle) * ring - 6;
    const w = 3.0 + ((i * 17) % 4) * 0.9;
    const d = 3.0 + ((i * 11) % 3) * 0.8;
    const h = 8 + ((i * 23) % 16) + (ring > 52 ? 7 : 0);

    const bldg = new THREE.Mesh(unitBox, skylineMats[i % skylineMats.length]);
    bldg.scale.set(w, h, d);
    bldg.position.set(x, h / 2 - 1.1, z);
    root.add(bldg);

    // Stepped architectural crown / spire for authentic skyline silhouette
    if (i % 3 === 0) {
      const crown = new THREE.Mesh(unitBox, roofMat);
      crown.scale.set(w * 0.56, 2.2, d * 0.56);
      crown.position.set(x, h - 1.1 + 1.1, z);
      root.add(crown);
    } else if (i % 5 === 1) {
      const spire = new THREE.Mesh(unitBox, roofMat);
      spire.scale.set(0.24, 4.2, 0.24);
      spire.position.set(x, h - 1.1 + 2.1, z);
      root.add(spire);
    }
  }

  // Stylized drifting 3D cloud clusters across altitude bands
  const puffGeo = new THREE.DodecahedronGeometry(1, 1);
  disposables.push(puffGeo);
  for (let i = 0; i < 14; i += 1) {
    const cg = new THREE.Group();
    const puffs = 3 + (i % 3);
    for (let k = 0; k < puffs; k += 1) {
      const puff = new THREE.Mesh(puffGeo, cloudMat);
      const sc = 1.2 + ((i + k) % 3) * 0.55;
      puff.scale.set(sc * 1.4, sc * 0.75, sc);
      puff.position.set((k - (puffs - 1) / 2) * 1.35, (k % 2) * 0.35, (((k * 7) % 3) - 1) * 0.35);
      cg.add(puff);
    }
    cg.position.set(-28 + ((i * 13) % 56), 12 + i * 5.2, -16 - (i % 4) * 7);
    cg.userData = { speed: 0.45 + (i % 4) * 0.22 };
    root.add(cg);
    clouds.push(cg);
  }

  // Warm sun disc glowing in upper-right distance
  const sunGeo = new THREE.CircleGeometry(6.5, 24);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8, transparent: true, opacity: 0.85, fog: false });
  disposables.push(sunGeo, sunMat);
  const sunDisc = new THREE.Mesh(sunGeo, sunMat);
  sunDisc.position.set(26, 22, -72);
  root.add(sunDisc);

  // High-altitude starfield fading in above twilight layer
  const starPos = new Float32Array(180 * 3);
  for (let i = 0; i < 180; i += 1) {
    starPos[i * 3] = -55 + ((i * 73) % 110);
    starPos[i * 3 + 1] = 28 + ((i * 41) % 95);
    starPos[i * 3 + 2] = -35 - ((i * 19) % 45);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xfff8e1, size: 0.45, transparent: true, opacity: 0 });
  disposables.push(starGeo, starMat);
  const stars = new THREE.Points(starGeo, starMat);
  root.add(stars);

  return {
    root,
    clouds,
    stars,
    sunDisc,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
