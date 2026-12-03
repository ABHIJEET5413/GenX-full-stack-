'use client';

import * as THREE from 'three';
import type { VoiceRoomGameStateDto } from '../../../lib/voice-api';
import { cloneFurnitureModel, createContactShadowPlane, loadPbrTextureSet } from './voice-3d-assets';
import type { Voice3DSoundEngine } from './voice-3d-sound';

export const TRUTH_DARE_CENTER = { x: 0, z: -0.45 } as const;

export type TruthDareSeatPose = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  angle: number;
  tableRadius: number;
  chairRadius: number;
  spectatorMinRadius: number;
};

/** Computes exact symmetric N-player circular seating coordinates facing the center bottle */
export function getTruthDareSeatTransform(slotIndex: number, totalPlayers: number): TruthDareSeatPose {
  const n = Math.max(1, totalPlayers);
  const tableRadius = n <= 3 ? 1.14 : n <= 5 ? 1.38 : 1.62;
  const chairRadius = tableRadius + 0.88;
  const angle = (slotIndex / n) * Math.PI * 2;
  const x = TRUTH_DARE_CENTER.x + Math.sin(angle) * chairRadius;
  const z = TRUTH_DARE_CENTER.z + Math.cos(angle) * chairRadius;
  return {
    x,
    y: 0,
    z,
    yaw: angle + Math.PI, // Avatar faces directly inward toward the spinning bottle
    angle,
    tableRadius,
    chairRadius,
    spectatorMinRadius: chairRadius + 1.12,
  };
}

type DynamicChairNode = {
  group: THREE.Group;
  ring: THREE.Mesh;
  targetX: number;
  targetZ: number;
  targetYaw: number;
  profileId: string;
};

/** Builds a photorealistic horizontal emerald-champagne glass bottle whose neck points along local +Z */
function buildPhysicalSpinBottle(brassMat: THREE.Material): { pivot: THREE.Group; neckGlow: THREE.PointLight } {
  const pivot = new THREE.Group();
  const bottleGroup = new THREE.Group();
  // Rotate lathe (+Y axis) onto horizontal +Z axis so bottle neck points straight along +Z
  bottleGroup.rotation.x = Math.PI / 2;
  bottleGroup.scale.setScalar(1.52);
  bottleGroup.position.set(0, 0.098, -0.04);

  const pts = [
    new THREE.Vector2(0.001, -0.19),
    new THREE.Vector2(0.056, -0.19),
    new THREE.Vector2(0.064, -0.17),
    new THREE.Vector2(0.064, 0.02),
    new THREE.Vector2(0.054, 0.08),
    new THREE.Vector2(0.026, 0.145),
    new THREE.Vector2(0.022, 0.24),
    new THREE.Vector2(0.026, 0.255),
    new THREE.Vector2(0.021, 0.26),
    new THREE.Vector2(0.001, 0.26),
  ];
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#0e5c3a',
    emissive: '#052616',
    emissiveIntensity: 0.24,
    roughness: 0.14,
    metalness: 0.12,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 0.96,
  });
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), glassMat);
  body.castShadow = true;
  bottleGroup.add(body);

  // Gold foil neck wrap & vintage champagne label
  const foil = new THREE.Mesh(new THREE.CylinderGeometry(0.0245, 0.027, 0.075, 22), brassMat);
  foil.position.y = 0.205;
  const cork = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.018, 0.036, 16),
    new THREE.MeshStandardMaterial({ color: '#9c7752', roughness: 0.82 }),
  );
  cork.position.y = 0.268;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0655, 0.0655, 0.095, 28, 1, true),
    new THREE.MeshStandardMaterial({ color: '#f3ebd8', roughness: 0.65, metalness: 0.08 }),
  );
  label.position.y = -0.06;
  bottleGroup.add(foil, cork, label);

  // Crisp champagne-gold tip collar + directional pointer chevron so the target is unmistakably readable
  const tipRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.028, 0.006, 8, 20),
    new THREE.MeshStandardMaterial({ color: '#f7dba0', emissive: '#d89b3c', emissiveIntensity: 0.65 }),
  );
  tipRing.position.y = 0.255;
  tipRing.rotation.x = Math.PI / 2;
  bottleGroup.add(tipRing);

  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.11, 3),
    new THREE.MeshStandardMaterial({ color: '#f7dba0', emissive: '#d89b3c', emissiveIntensity: 0.55, metalness: 0.8, roughness: 0.25 }),
  );
  arrow.rotation.x = Math.PI / 2;
  arrow.position.set(0, 0.024, 0.41);

  const neckGlow = new THREE.PointLight('#ffcf78', 0.35, 2.2);
  neckGlow.position.set(0, 0.16, 0.28);
  pivot.add(bottleGroup, arrow, neckGlow);
  return { pivot, neckGlow };
}

/**
 * Dynamic 3D Truth & Dare Circular Arena:
 * - Scales dark veined marble table + brass rim smoothly to N seated players
 * - Dynamically adds, removes, and symmetrically rearranges N luxury armchairs
 * - Drives synchronized physics-eased 3D glass bottle spin + ticking foley + winner spotlight
 */
export class Voice3DTruthDareArena {
  public readonly group = new THREE.Group();
  private readonly tableWrap = new THREE.Group();
  private readonly bottlePivot: THREE.Group;
  private readonly neckGlow: THREE.PointLight;
  private readonly winnerSpot: THREE.SpotLight;
  private readonly chairs = new Map<string, DynamicChairNode>();
  private readonly brassMat: THREE.MeshStandardMaterial;

  private active = false;
  private targetTableScale = 1.15;
  private currentTableScale = 1.15;
  private currentBottleAngle = 0;
  private lastTickStep = 0;
  private lastSpinStartedAt: number | null = null;
  private landedSpinAt: number | null = null;
  private disposed = false;

  constructor(private readonly sound: Voice3DSoundEngine) {
    this.group.position.set(TRUTH_DARE_CENTER.x, 0, TRUTH_DARE_CENTER.z);
    this.group.visible = false;

    const marblePbr = loadPbrTextureSet('marble_01', 2, 2);
    const walnutPbr = loadPbrTextureSet('american_walnut_veneer', 2, 2);
    this.brassMat = new THREE.MeshStandardMaterial({ color: '#d8ae61', metalness: 0.9, roughness: 0.2 });

    const tabletopMat = new THREE.MeshPhysicalMaterial({
      map: marblePbr.map,
      normalMap: marblePbr.normalMap,
      roughnessMap: marblePbr.roughnessMap,
      color: '#252b38',
      roughness: 0.14,
      metalness: 0.1,
      clearcoat: 0.94,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.15,
    });
    const walnutMat = new THREE.MeshStandardMaterial({
      map: walnutPbr.map,
      normalMap: walnutPbr.normalMap,
      roughnessMap: walnutPbr.roughnessMap,
      color: '#634632',
      roughness: 0.48,
    });

    // Sculpted round marble tabletop (unit radius scaled smoothly by targetTableScale)
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.98, 0.08, 64), tabletopMat);
    tableTop.position.y = 0.72;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;

    const brassRim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.024, 14, 64), this.brassMat);
    brassRim.rotation.x = Math.PI / 2;
    brassRim.position.y = 0.74;

    const innerGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.014, 10, 48),
      new THREE.MeshStandardMaterial({ color: '#e5b869', emissive: '#c8923a', emissiveIntensity: 0.52, metalness: 0.85, roughness: 0.22 }),
    );
    innerGlowRing.rotation.x = Math.PI / 2;
    innerGlowRing.position.y = 0.768;

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, 0.68, 32), walnutMat);
    pedestal.position.y = 0.35;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;

    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.04, 36), this.brassMat);
    baseRing.position.y = 0.03;

    const shadow = createContactShadowPlane(2.7, 2.7, 0.68);
    shadow.position.y = 0.023;
    this.tableWrap.add(tableTop, brassRim, innerGlowRing, pedestal, baseRing, shadow);
    this.group.add(this.tableWrap);

    // Dark matte obsidian center spinner platter so the emerald glass bottle pops with zero glare
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.47, 0.018, 48),
      new THREE.MeshStandardMaterial({ color: '#141923', roughness: 0.84, metalness: 0.08 }),
    );
    hub.position.y = 0.768;
    hub.receiveShadow = true;
    this.group.add(hub);

    const builtBottle = buildPhysicalSpinBottle(this.brassMat);
    this.bottlePivot = builtBottle.pivot;
    this.neckGlow = builtBottle.neckGlow;
    this.bottlePivot.position.y = 0.782;
    this.group.add(this.bottlePivot);

    // Dramatic warm golden spotlight illuminating the chosen player when the bottle stops
    this.winnerSpot = new THREE.SpotLight('#ffd27d', 0, 12, Math.PI * 0.22, 0.6, 1.2);
    this.winnerSpot.position.set(0, 4.6, 0);
    this.winnerSpot.target.position.set(0, 0.5, 0);
    this.group.add(this.winnerSpot, this.winnerSpot.target);
  }

  public syncGameState(game: VoiceRoomGameStateDto | null): void {
    const isActive = Boolean(game?.active);
    this.active = isActive;
    this.group.visible = isActive;
    if (!isActive || !game) {
      this.winnerSpot.intensity = 0;
      return;
    }

    const n = Math.max(1, game.players.length);
    const activeSet = new Set(game.players.map((p) => p.profileId));

    // Remove chairs of players who left the game immediately!
    for (const [pid, node] of this.chairs.entries()) {
      if (!activeSet.has(pid)) {
        this.group.remove(node.group);
        this.chairs.delete(pid);
      }
    }

    // Add or smoothly reposition chairs for exact N seated players
    game.players.forEach((pl, idx) => {
      const pose = getTruthDareSeatTransform(idx, n);
      this.targetTableScale = pose.tableRadius;
      const localX = pose.x - TRUTH_DARE_CENTER.x;
      const localZ = pose.z - TRUTH_DARE_CENTER.z;

      let node = this.chairs.get(pl.profileId);
      if (!node) {
        const chairGroup = new THREE.Group();
        chairGroup.position.set(localX, 0, localZ);
        chairGroup.rotation.y = pose.yaw;

        const shadow = createContactShadowPlane(1.26, 1.26, 0.65);
        shadow.position.y = 0.023;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.58, 0.66, 40),
          new THREE.MeshBasicMaterial({ color: '#e5b869', transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }),
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.026;
        chairGroup.add(shadow, ring);

        void cloneFurnitureModel('modern_arm_chair_01', 1.02, { tintHex: '#dfd6c9' }).then((mesh) => {
          if (!mesh || this.disposed) return;
          mesh.position.set(0, 0.018, -0.08);
          chairGroup.add(mesh);
        });

        this.group.add(chairGroup);
        node = { group: chairGroup, ring, targetX: localX, targetZ: localZ, targetYaw: pose.yaw, profileId: pl.profileId };
        this.chairs.set(pl.profileId, node);
      } else {
        node.targetX = localX;
        node.targetZ = localZ;
        node.targetYaw = pose.yaw;
      }
    });
  }

  /** Steps smooth circular seat rearrangement, physics-eased 3D bottle spin, foley ticks & winner spotlight */
  public update(
    dt: number,
    elapsed: number,
    game: VoiceRoomGameStateDto | null,
    onBottleLanded?: (selectedProfileId: string) => void,
  ): void {
    if (!this.active || !game) return;
    const smooth = 1 - Math.exp(-dt * 8.0);

    // Smooth table radius resize when N changes
    this.currentTableScale += (this.targetTableScale - this.currentTableScale) * smooth;
    this.tableWrap.scale.set(this.currentTableScale, 1, this.currentTableScale);

    // Smoothly glide every chair to its exact symmetric radial slot
    const nowMs = Date.now();
    const spinStart = game.spinStartedAtMs;
    const isSpinning = Boolean(spinStart && nowMs - spinStart < game.spinDurationMs);

    for (const [pid, node] of this.chairs.entries()) {
      node.group.position.x += (node.targetX - node.group.position.x) * smooth;
      node.group.position.z += (node.targetZ - node.group.position.z) * smooth;
      let dYaw = node.targetYaw - node.group.rotation.y;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      node.group.rotation.y += dYaw * smooth;

      const mat = node.ring.material as THREE.MeshBasicMaterial;
      const isWinner = !isSpinning && game.selectedProfileId === pid;
      const isSpinner = game.phase === 'READY_TO_SPIN' && game.currentSpinnerProfileId === pid;
      if (isWinner) {
        mat.color.set('#f5c451');
        mat.opacity = 0.65 + Math.sin(elapsed * 7) * 0.2;
      } else if (isSpinner) {
        mat.color.set('#7dd3fc');
        mat.opacity = 0.45 + Math.sin(elapsed * 4.5) * 0.14;
      } else {
        mat.color.set('#e5b869');
        mat.opacity = 0.12;
      }
    }

    // Physics-eased 3D bottle spin synced to server timestamp
    if (spinStart) {
      if (this.lastSpinStartedAt !== spinStart) {
        this.lastSpinStartedAt = spinStart;
        this.lastTickStep = Math.floor(game.spinStartAngle / (Math.PI / 3));
      }
      const rawT = Math.max(0, Math.min(1, (nowMs - spinStart) / Math.max(400, game.spinDurationMs)));
      const eased = 1 - Math.pow(1 - rawT, 4.1);
      const settleWobble = rawT > 0.88 && rawT < 1 ? Math.sin((rawT - 0.88) * 65) * (1 - rawT) * 0.08 : 0;
      this.currentBottleAngle = game.spinStartAngle + (game.bottleAngle - game.spinStartAngle) * eased + settleWobble;
      this.bottlePivot.rotation.y = this.currentBottleAngle;
      this.bottlePivot.rotation.z = rawT < 1 ? Math.sin(elapsed * 22) * 0.025 * (1 - rawT) : 0;

      const tickStep = Math.floor(this.currentBottleAngle / (Math.PI / 3));
      if (rawT < 0.99 && tickStep !== this.lastTickStep) {
        this.lastTickStep = tickStep;
        this.sound.playBottleTick(1 - rawT);
      }

      if (rawT >= 1 && this.landedSpinAt !== spinStart) {
        this.landedSpinAt = spinStart;
        this.sound.playBottleLand();
        if (game.selectedProfileId) onBottleLanded?.(game.selectedProfileId);
      }
      this.neckGlow.intensity = rawT < 1 ? 0.52 + Math.sin(elapsed * 18) * 0.14 : 0.32;
    } else {
      this.bottlePivot.rotation.y += (game.bottleAngle - this.bottlePivot.rotation.y) * smooth;
      this.bottlePivot.rotation.z = 0;
      this.neckGlow.intensity = 0.28 + Math.sin(elapsed * 2.5) * 0.06;
    }

    // Focus golden spotlight cleanly onto chosen player once bottle stops
    const winnerNode = !isSpinning && game.selectedProfileId ? this.chairs.get(game.selectedProfileId) : null;
    if (winnerNode) {
      this.winnerSpot.target.position.x += (winnerNode.group.position.x - this.winnerSpot.target.position.x) * smooth;
      this.winnerSpot.target.position.z += (winnerNode.group.position.z - this.winnerSpot.target.position.z) * smooth;
      this.winnerSpot.intensity += (7.5 - this.winnerSpot.intensity) * smooth;
    } else {
      this.winnerSpot.intensity += (0 - this.winnerSpot.intensity) * smooth;
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.chairs.clear();
    this.group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
  }
}
