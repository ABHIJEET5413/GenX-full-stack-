import * as CANNON from 'cannon-es';
import {
  BLOCK_D,
  BLOCK_H,
  BLOCK_W,
  type ActiveBlockState,
  type PlacedBlockState,
} from './tower-types';

/**
 * Isolated cannon-es 3D rigid-body world used ONLY during edge-slip tumbles and structural collapses.
 * Keeps active stacking 100% jitter-free at 60 FPS while unleashing genuine 3D collisions when blocks fall.
 */
export class TowerCollapseSolver {
  private world: CANNON.World | null = null;
  private bodyMap = new Map<number, CANNON.Body>();
  private activeBody: CANNON.Body | null = null;
  private impactCooldown = 0;

  constructor(private readonly onImpact?: (strength: number, x: number, y: number) => void) {}

  private createWorld(): CANNON.World {
    this.clear();
    const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -28, 0) });
    world.broadphase = new CANNON.NaiveBroadphase();
    const mat = new CANNON.Material('concrete');
    world.addContactMaterial(new CANNON.ContactMaterial(mat, mat, { friction: 0.48, restitution: 0.18 }));
    world.defaultMaterial = mat;

    const ground = new CANNON.Body({ mass: 0, material: mat });
    ground.addShape(new CANNON.Plane());
    ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    ground.position.set(0, -1.1, 0);
    world.addBody(ground);

    const pad = new CANNON.Body({
      mass: 0,
      material: mat,
      shape: new CANNON.Box(new CANNON.Vec3(2.6, 0.55, 2.6)),
      position: new CANNON.Vec3(0, -0.55, 0),
    });
    world.addBody(pad);

    this.world = world;
    return world;
  }

  private bindImpact(body: CANNON.Body): void {
    body.addEventListener('collide', (ev: { contact: CANNON.ContactEquation }) => {
      const impact = Math.abs(ev.contact.getImpactVelocityAlongNormal());
      if (impact > 3.2 && this.impactCooldown <= 0) {
        this.impactCooldown = 0.085;
        this.onImpact?.(Math.min(1, impact / 18), body.position.x, body.position.y);
      }
    });
  }

  startActiveFall(
    blocks: readonly PlacedBlockState[],
    active: ActiveBlockState,
    reason: 'MISSED' | 'EDGE_SLIP',
    dx: number,
  ): void {
    const world = this.createWorld();
    const boxShape = new CANNON.Box(new CANNON.Vec3(BLOCK_W / 2, BLOCK_H / 2, BLOCK_D / 2));

    for (let i = 0; i < blocks.length; i += 1) {
      const b = blocks[i]!;
      world.addBody(
        new CANNON.Body({
          mass: 0,
          shape: boxShape,
          position: new CANNON.Vec3(b.x, b.y, b.z),
          quaternion: new CANNON.Quaternion(b.qx, b.qy, b.qz, b.qw),
        }),
      );
    }

    const sign = dx === 0 ? 1 : Math.sign(dx);
    const body = new CANNON.Body({
      mass: 12,
      shape: boxShape,
      position: new CANNON.Vec3(active.x, active.y, 0),
      quaternion: new CANNON.Quaternion(active.qx, active.qy, active.qz, active.qw),
      linearDamping: 0.06,
      angularDamping: 0.08,
    });

    if (reason === 'EDGE_SLIP') {
      body.velocity.set(sign * 2.6, 0.8, 0.35);
      body.angularVelocity.set(0.45, sign * 0.4, -sign * 4.9);
    } else {
      body.velocity.set(active.vx + sign * 0.9, Math.min(-4, active.vy * 0.75), 0.25);
      body.angularVelocity.set(0.25, 0.2, -sign * 1.8);
    }
    this.bindImpact(body);
    world.addBody(body);

    active.tumbling = true;
    this.activeBody = body;
  }

  startTowerCollapse(blocks: PlacedBlockState[], breakIndex: number, tipDir: number): void {
    const world = this.createWorld();
    const boxShape = new CANNON.Box(new CANNON.Vec3(BLOCK_W / 2, BLOCK_H / 2, BLOCK_D / 2));
    const safeBreak = Math.max(0, Math.min(blocks.length - 1, breakIndex));

    for (let i = 0; i < blocks.length; i += 1) {
      const b = blocks[i]!;
      const isToppling = i >= safeBreak;
      const body = new CANNON.Body({
        mass: isToppling ? 12 : 0,
        shape: boxShape,
        position: new CANNON.Vec3(b.x, b.y, b.z),
        quaternion: new CANNON.Quaternion(b.qx, b.qy, b.qz, b.qw),
        linearDamping: 0.05,
        angularDamping: 0.07,
      });

      if (isToppling) {
        b.detached = true;
        const relH = i - safeBreak + 1;
        const zJitter = ((i % 2 === 0 ? 1 : -1) * 0.45 * relH) / Math.max(1, blocks.length - safeBreak);
        body.velocity.set(tipDir * (1.8 + relH * 0.72), 0.45, zJitter);
        body.angularVelocity.set(zJitter * 0.55, tipDir * 0.35, -tipDir * (1.85 + relH * 0.28));
        this.bindImpact(body);
        this.bodyMap.set(b.id, body);
      }
      world.addBody(body);
    }
  }

  step(dt: number, blocks: PlacedBlockState[], active: ActiveBlockState | null): void {
    this.impactCooldown = Math.max(0, this.impactCooldown - dt);
    if (!this.world) return;
    this.world.step(1 / 60, dt, 3);

    for (let i = 0; i < blocks.length; i += 1) {
      const b = blocks[i]!;
      const body = this.bodyMap.get(b.id);
      if (!body) continue;
      b.x = body.position.x;
      b.y = body.position.y;
      b.z = body.position.z;
      b.qx = body.quaternion.x;
      b.qy = body.quaternion.y;
      b.qz = body.quaternion.z;
      b.qw = body.quaternion.w;
    }

    if (active && this.activeBody) {
      active.x = this.activeBody.position.x;
      active.y = this.activeBody.position.y;
      active.z = this.activeBody.position.z;
      active.qx = this.activeBody.quaternion.x;
      active.qy = this.activeBody.quaternion.y;
      active.qz = this.activeBody.quaternion.z;
      active.qw = this.activeBody.quaternion.w;
    }
  }

  clear(): void {
    this.bodyMap.clear();
    this.activeBody = null;
    this.world = null;
    this.impactCooldown = 0;
  }
}
