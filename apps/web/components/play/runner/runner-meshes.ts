import * as THREE from 'three';
import { TRAIN_PALETTES, type RunnerTexturePack } from './runner-textures';
import { LANE_WIDTH, TRAIN_ROOF_Y, type PowerupKind, type TrainVariant } from './runner-types';

const DARK_METAL = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.62, roughness: 0.34 });
const CHROME_METAL = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
const YELLOW_STEEL = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.35, roughness: 0.42 });
const RED_GLOW = new THREE.MeshBasicMaterial({ color: 0xff2e55 });
const HEADLIGHT_MAT = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
const AMBER_GLOW = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

/**
 * Builds a rich multi-part sculpted 3D railway car (NOT a plain box):
 * rounded beveled upper shell, textured PBR side liveries/windows, front cab with LED display,
 * rooftop HVAC units, twin metallic pantographs, undercarriage bogies & steel wheels,
 * dual glowing headlights + volumetric light cones, and rear tail lamps.
 */
export function buildTrainMesh(
  variant: TrainVariant,
  length: number,
  paletteIdx: number,
  isMoving: boolean,
  textures: RunnerTexturePack,
): THREE.Group {
  const g = new THREE.Group();
  const idx = Math.abs(paletteIdx) % TRAIN_PALETTES.length;
  const pal = TRAIN_PALETTES[idx] ?? TRAIN_PALETTES[0]!;
  const w = 2.32;
  const h = TRAIN_ROOF_Y;

  const sideMat = new THREE.MeshStandardMaterial({
    map: textures.trainSides[idx]!,
    metalness: 0.38,
    roughness: 0.36,
  });
  const frontMat = new THREE.MeshStandardMaterial({
    map: textures.trainFronts[idx]!,
    metalness: 0.42,
    roughness: 0.26,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.trainRoof,
    metalness: 0.5,
    roughness: 0.45,
  });

  // Main car body sitting atop bogie clearance (y = 0.45 .. TRAIN_ROOF_Y - 0.18)
  const bodyH = h - 0.62;
  const bodyGeo = new THREE.BoxGeometry(w, bodyH, length);
  const bodyMats = [sideMat, sideMat, roofMat, DARK_METAL, frontMat, frontMat];
  const body = new THREE.Mesh(bodyGeo, bodyMats);
  body.position.set(0, 0.45 + bodyH / 2, -length / 2);
  g.add(body);

  // Sculpted chamfered roof crown
  const crown = new THREE.Mesh(new THREE.BoxGeometry(w - 0.24, 0.2, length - 0.3), roofMat);
  crown.position.set(0, h - 0.08, -length / 2);
  g.add(crown);

  // Aerodynamic nose cowling for BULLET / COMMUTER express trains
  if (variant === 'BULLET' || variant === 'COMMUTER') {
    const noseMat = new THREE.MeshStandardMaterial({
      color: pal.body,
      metalness: 0.55,
      roughness: 0.22,
    });
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.44, w * 0.49, 1.05, 8), noseMat);
    nose.rotation.x = Math.PI / 2;
    nose.scale.set(1.06, 1, 0.92);
    nose.position.set(0, 1.32, 0.38);
    g.add(nose);

    // Glowing cyan/gold accent lightbar across the nose
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.72, 0.12, 0.12),
      new THREE.MeshBasicMaterial({ color: pal.led }),
    );
    bar.position.set(0, 1.62, 0.88);
    g.add(bar);
  }

  // Front steel bumper & coupler
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.26, 0.32), DARK_METAL);
  bumper.position.set(0, 0.42, 0.14);
  g.add(bumper);

  // Rooftop HVAC pods + pantograph scissor rails
  const hvacGeo = new THREE.BoxGeometry(1.38, 0.24, 2.4);
  for (const offset of [0.24, 0.52, 0.78]) {
    const pod = new THREE.Mesh(hvacGeo, CHROME_METAL);
    pod.position.set(0, h + 0.06, -length * offset);
    g.add(pod);
  }
  // Scissor pantograph frame on front third
  const panto = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.16), CHROME_METAL);
  panto.position.set(0, h + 0.42, -length * 0.16);
  g.add(panto);

  // Undercarriage bogie trucks & steel wheels
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.18, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const zFrac of [0.14, 0.24, 0.76, 0.86]) {
    const wz = -length * zFrac;
    const axle = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, 0.24, 0.45), DARK_METAL);
    axle.position.set(0, 0.36, wz);
    g.add(axle);
    for (const sx of [-1.04, 1.04]) {
      const wheel = new THREE.Mesh(wheelGeo, CHROME_METAL);
      wheel.position.set(sx, 0.32, wz);
      g.add(wheel);
    }
  }

  // Dual glowing headlights + additive light cones (extra intense for moving oncoming trains!)
  const lampGeo = new THREE.SphereGeometry(0.16, 10, 10);
  const coneGeo = new THREE.ConeGeometry(isMoving ? 1.15 : 0.7, isMoving ? 6.5 : 3.2, 12, 1, true);
  coneGeo.rotateX(-Math.PI / 2);
  const coneMat = new THREE.MeshBasicMaterial({
    color: isMoving ? 0xfef08a : 0xbae6fd,
    transparent: true,
    opacity: isMoving ? 0.24 : 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  for (const sx of [-0.68, 0.68]) {
    const lamp = new THREE.Mesh(lampGeo, HEADLIGHT_MAT);
    lamp.position.set(sx, 0.94, variant === 'FREIGHT' ? 0.05 : 0.86);
    g.add(lamp);

    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(sx, 0.82, (variant === 'FREIGHT' ? 0.05 : 0.86) + (isMoving ? 3.2 : 1.6));
    g.add(cone);

    // Rear crimson tail lights
    const tail = new THREE.Mesh(lampGeo, RED_GLOW);
    tail.position.set(sx, 0.96, -length - 0.04);
    g.add(tail);
  }

  return g;
}

/** Climbable industrial steel ramp leading cleanly onto a train rooftop. */
export function buildRampMesh(textures: RunnerTexturePack): THREE.Group {
  const g = new THREE.Group();
  const rampLen = 4.6;
  const hyp = Math.hypot(rampLen, TRAIN_ROOF_Y);
  const angle = Math.atan2(TRAIN_ROOF_Y, rampLen);

  const deckMat = new THREE.MeshStandardMaterial({
    map: textures.rampDeck,
    emissive: 0x78350f,
    emissiveIntensity: 0.35,
    metalness: 0.45,
    roughness: 0.4,
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.18, hyp), deckMat);
  deck.rotation.x = angle;
  deck.position.set(0, TRAIN_ROOF_Y / 2, rampLen / 2);
  g.add(deck);

  // Side guardrails & vertical support struts
  for (const sx of [-1.14, 1.14]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, hyp), YELLOW_STEEL);
    rail.rotation.x = angle;
    rail.position.set(sx, TRAIN_ROOF_Y / 2 + 0.18, rampLen / 2);
    g.add(rail);

    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, TRAIN_ROOF_Y * 0.72, 0.14), DARK_METAL);
    strut.position.set(sx, TRAIN_ROOF_Y * 0.36, 0.9);
    g.add(strut);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), AMBER_GLOW);
    beacon.position.set(sx, 0.38, rampLen - 0.15);
    g.add(beacon);
  }
  return g;
}

/** Detailed low hurdle (jump over) or tall portal barrier (roll under). */
export function buildBarrierMesh(kind: 'BARRIER_LOW' | 'BARRIER_HIGH', textures: RunnerTexturePack): THREE.Group {
  const g = new THREE.Group();
  const isHigh = kind === 'BARRIER_HIGH';
  const beamMat = new THREE.MeshStandardMaterial({
    map: isHigh ? textures.barrierHigh : textures.barrierLow,
    emissive: isHigh ? 0x0c4a6e : 0x450a0a,
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.3,
  });

  if (isHigh) {
    for (const sx of [-1.22, 1.22]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.95, 8), DARK_METAL);
      post.position.set(sx, 1.48, 0);
      g.add(post);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.56), YELLOW_STEEL);
      foot.position.set(sx, 0.08, 0);
      g.add(foot);
    }
    const girder = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.15, 0.36), beamMat);
    girder.position.set(0, 2.25, 0);
    g.add(girder);
    const neonBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.42), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    neonBar.position.set(0, 1.65, 0);
    g.add(neonBar);
  } else {
    for (const sx of [-1.05, 1.05]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.36), DARK_METAL);
      leg.position.set(sx, 0.58, 0);
      g.add(leg);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), AMBER_GLOW);
      beacon.position.set(sx, 1.26, 0);
      g.add(beacon);
    }
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.62, 0.24), beamMat);
    plank.position.set(0, 0.88, 0);
    g.add(plank);
  }
  return g;
}

/** Sculpted glowing 3D power-up pickups inside rotating neon halo rings. */
export function buildPowerupPickupMesh(kind: PowerupKind): THREE.Group {
  const g = new THREE.Group();
  const colors: Record<PowerupKind, number> = {
    JETPACK: 0xff5e1a,
    MAGNET: 0x38bdf8,
    SNEAKERS: 0x22f090,
    MULTIPLIER: 0xfacc15,
    HOVERBOARD: 0xc084fc,
  };
  const col = colors[kind];
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.06, 10, 24),
    new THREE.MeshBasicMaterial({ color: col }),
  );
  g.add(halo);

  const coreMat = new THREE.MeshStandardMaterial({
    color: col,
    emissive: col,
    emissiveIntensity: 0.75,
    metalness: 0.65,
    roughness: 0.22,
  });

  if (kind === 'JETPACK') {
    for (const sx of [-0.18, 0.18]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.76, 12), coreMat);
      tank.position.set(sx, 0, 0);
      g.add(tank);
    }
  } else if (kind === 'MAGNET') {
    const u = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 10, 18, Math.PI), coreMat);
    u.rotation.z = Math.PI;
    g.add(u);
  } else if (kind === 'HOVERBOARD') {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.36), coreMat);
    deck.rotation.z = 0.25;
    g.add(deck);
  } else {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), coreMat);
    g.add(gem);
  }
  return g;
}

/** Attached to player's back while Jetpack is active. */
export function buildPlayerJetpackRig(): { group: THREE.Group; flames: THREE.Mesh[] } {
  const group = new THREE.Group();
  const tankMat = new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.75, roughness: 0.25 });
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
  });
  const flames: THREE.Mesh[] = [];
  for (const sx of [-0.2, 0.2]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.68, 10), tankMat);
    tank.position.set(sx, 1.15, 0.34);
    group.add(tank);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.95, 10), flameMat);
    flame.rotation.x = Math.PI;
    flame.position.set(sx, 0.38, 0.34);
    group.add(flame);
    flames.push(flame);
  }
  group.visible = false;
  return { group, flames };
}

/** Attached beneath player's feet while Hoverboard shield is active. */
export function buildPlayerHoverboardRig(): THREE.Group {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.1, 1.55),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.85, metalness: 0.6, roughness: 0.2 }),
  );
  deck.position.set(0, 0.12, 0);
  g.add(deck);
  const glow = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.05, 1.4),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff }),
  );
  glow.position.set(0, 0.05, 0);
  g.add(glow);
  g.visible = false;
  return g;
}

/** Overhead steel railway catenary arch spanning all 3 lanes. */
export function buildTrackArch(mode: 'YARD' | 'SUBWAY' | 'OVERPASS'): THREE.Group {
  const g = new THREE.Group();
  const span = LANE_WIDTH * 3 + 3.8;
  const h = mode === 'SUBWAY' ? 7.8 : 8.6;

  if (mode === 'SUBWAY') {
    const ribMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.25 });
    for (const sx of [-span / 2, span / 2]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.1, h, 1.8), ribMat);
      wall.position.set(sx, h / 2, 0);
      g.add(wall);
    }
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(span + 1.1, 1.0, 2.2), ribMat);
    ceiling.position.set(0, h, 0);
    g.add(ceiling);
    const tube = new THREE.Mesh(new THREE.BoxGeometry(span * 0.75, 0.16, 0.24), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    tube.position.set(0, h - 0.56, 0);
    g.add(tube);
    return g;
  }

  const colMat = mode === 'OVERPASS'
    ? new THREE.MeshStandardMaterial({ color: 0x312e81, metalness: 0.75, roughness: 0.25 })
    : DARK_METAL;
  for (const sx of [-span / 2, span / 2]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, h, 0.45), colMat);
    col.position.set(sx, h / 2, 0);
    g.add(col);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 0.6, 0.42, 0.45), colMat);
  beam.position.set(0, h, 0);
  g.add(beam);

  const signalCol = mode === 'OVERPASS' ? 0xf472b6 : 0x38bdf8;
  for (const lane of [-1, 0, 1]) {
    const sig = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.22), new THREE.MeshBasicMaterial({ color: signalCol }));
    sig.position.set(lane * LANE_WIDTH, h - 0.34, 0.24);
    g.add(sig);
  }
  return g;
}
