import {
  BLOCK_H,
  BLOCK_W,
  CABLE_LENGTH,
  DROP_CLEARANCE,
  DROP_GRAVITY,
  GOOD_OFFSET,
  MAX_LANDING_OFFSET,
  PAD_TOP_Y,
  PERFECT_OFFSET,
  type ActiveBlockState,
  type CraneState,
  type DropQuality,
  type PlacedBlockState,
  type TowerFailReason,
  type TowerHudSnapshot,
  type TowerSimCallbacks,
  type TowerSimPhase,
} from './tower-types';
import { analyzeTowerStability, pickSkinForFloor, zAngleToQuat } from './tower-balance';
import { TowerCollapseSolver } from './tower-collapse';

export { analyzeTowerStability, pickSkinForFloor };

export class TowerPhysicsEngine {
  readonly blocks: PlacedBlockState[] = [];
  activeBlock: ActiveBlockState | null = null;
  readonly crane: CraneState = {
    pivotX: 0,
    pivotY: PAD_TOP_Y + DROP_CLEARANCE + BLOCK_H * 0.5 + CABLE_LENGTH,
    angle: 0,
    angularVel: 0,
    cableLength: CABLE_LENGTH,
    slingRetract: 0,
  };

  simPhase: TowerSimPhase = 'IDLE';
  blocksPlaced = 0;
  streak = 0;
  maxStreak = 0;
  perfectCount = 0;
  instability = 0;
  leanSign = 0;
  failReason: TowerFailReason | null = null;

  private nextId = 1;
  private pendTime = 0;
  private settleTimer = 0;
  private collapseTimer = 0;
  private creakCooldown = 0;
  private swayAngle = 0;
  private swayVel = 0;
  private windPhase = 0;
  private weakestJoint = 0;
  private readonly collapseSolver: TowerCollapseSolver;

  constructor(private readonly callbacks: TowerSimCallbacks = {}) {
    this.collapseSolver = new TowerCollapseSolver((strength, x, y) => {
      this.callbacks.onDebrisImpact?.(strength, x, y);
    });
  }

  reset(startImmediately: boolean): void {
    this.blocks.length = 0;
    this.activeBlock = null;
    this.collapseSolver.clear();

    this.nextId = 1;
    this.blocksPlaced = 0;
    this.streak = 0;
    this.maxStreak = 0;
    this.perfectCount = 0;
    this.instability = 0;
    this.leanSign = 0;
    this.weakestJoint = 0;
    this.failReason = null;
    this.pendTime = 0.4;
    this.settleTimer = 0;
    this.collapseTimer = 0;
    this.creakCooldown = 0;
    this.swayAngle = 0;
    this.swayVel = 0;
    this.windPhase = 0;

    this.crane.pivotX = 0;
    this.crane.pivotY = this.computeTargetPivotY();
    this.crane.angle = 0;
    this.crane.angularVel = 0;
    this.crane.slingRetract = 0;

    this.spawnNextHangingBlock();
    this.simPhase = startImmediately ? 'SWINGING' : 'IDLE';
  }

  start(): void {
    if (this.simPhase === 'IDLE') this.simPhase = 'SWINGING';
  }

  getHudSnapshot(): TowerHudSnapshot {
    return {
      blocksPlaced: this.blocksPlaced,
      streak: this.streak,
      maxStreak: this.maxStreak,
      instability: Math.min(1, this.instability),
      leanSign: this.leanSign,
      simPhase: this.simPhase,
      failReason: this.failReason,
    };
  }

  getTowerTopY(): number {
    return PAD_TOP_Y + this.blocks.length * BLOCK_H;
  }

  getSwingParams(): { omega: number; maxAngle: number } {
    const floor = this.blocks.length + 1;
    const omega = 1.65 + Math.min(1.65, (floor - 1) * 0.052);
    const maxAngle = Math.min(0.62, 0.42 + (floor - 1) * 0.0085);
    return { omega, maxAngle };
  }

  private computeTargetPivotY(): number {
    return this.getTowerTopY() + DROP_CLEARANCE + BLOCK_H * 0.5 + CABLE_LENGTH;
  }

  private spawnNextHangingBlock(): void {
    const floor = this.blocks.length + 1;
    const skin = pickSkinForFloor(floor);
    const id = this.nextId++;
    this.pendTime = floor % 2 === 1 ? Math.PI * 0.35 : Math.PI * 1.35;
    this.crane.slingRetract = 0;

    const { omega, maxAngle } = this.getSwingParams();
    const angle = Math.sin(this.pendTime) * maxAngle;
    this.crane.angle = angle;
    this.crane.angularVel = Math.cos(this.pendTime) * maxAngle * omega;

    const rotZ = angle * 0.72;
    const [qx, qy, qz, qw] = zAngleToQuat(rotZ);
    this.activeBlock = {
      id,
      floor,
      skin,
      x: this.crane.pivotX + Math.sin(angle) * CABLE_LENGTH,
      y: this.crane.pivotY - Math.cos(angle) * CABLE_LENGTH,
      z: 0,
      vx: 0,
      vy: 0,
      rotZ,
      qx,
      qy,
      qz,
      qw,
      attached: true,
      tumbling: false,
    };
  }

  release(): boolean {
    if (this.simPhase !== 'SWINGING' || !this.activeBlock || !this.activeBlock.attached) return false;
    const linearVx = Math.cos(this.crane.angle) * this.crane.angularVel * CABLE_LENGTH;
    this.activeBlock.attached = false;
    this.activeBlock.vx = Math.max(-0.42, Math.min(0.42, linearVx * 0.055));
    this.activeBlock.vy = -1.8;
    this.simPhase = 'DROPPING';
    this.callbacks.onRelease?.(this.activeBlock.x, this.activeBlock.y);
    return true;
  }

  step(dt: number): void {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    this.creakCooldown = Math.max(0, this.creakCooldown - safeDt);

    const targetPivotY = this.computeTargetPivotY();
    this.crane.pivotY += (targetPivotY - this.crane.pivotY) * Math.min(1, safeDt * 5.5);
    const topBaseX = this.blocks.length > 0 ? this.blocks[this.blocks.length - 1]!.baseX : 0;
    const targetPivotX = Math.max(-1.6, Math.min(1.6, topBaseX * 0.45));
    this.crane.pivotX += (targetPivotX - this.crane.pivotX) * Math.min(1, safeDt * 3.2);

    for (let i = 0; i < this.blocks.length; i += 1) {
      const b = this.blocks[i]!;
      if (b.landBounce > 0) b.landBounce = Math.max(0, b.landBounce - safeDt * 4.5);
    }

    if (this.simPhase === 'IDLE' || this.simPhase === 'SWINGING') {
      this.stepPendulum(safeDt);
      this.stepTowerSway(safeDt);
    } else if (this.simPhase === 'DROPPING') {
      this.crane.slingRetract = Math.min(1, this.crane.slingRetract + safeDt * 6.5);
      this.crane.angle *= Math.exp(-3.5 * safeDt);
      this.stepTowerSway(safeDt);
      this.stepDroppingBlock(safeDt);
    } else if (this.simPhase === 'SETTLING') {
      this.crane.slingRetract = Math.max(0, this.crane.slingRetract - safeDt * 4.2);
      this.crane.angle *= Math.exp(-3.5 * safeDt);
      this.stepTowerSway(safeDt);
      this.settleTimer -= safeDt;
      if (this.settleTimer <= 0 && this.simPhase === 'SETTLING') {
        this.spawnNextHangingBlock();
        this.simPhase = 'SWINGING';
      }
    } else if (this.simPhase === 'COLLAPSING') {
      this.crane.slingRetract = Math.min(1, this.crane.slingRetract + safeDt * 4);
      this.crane.angle *= Math.exp(-2.5 * safeDt);
      this.collapseSolver.step(safeDt, this.blocks, this.activeBlock);
      this.collapseTimer -= safeDt;
      if (this.collapseTimer <= 0 && this.simPhase === 'COLLAPSING') {
        this.simPhase = 'ENDED';
        this.callbacks.onRunEnd?.({
          blocksPlaced: this.blocksPlaced,
          maxStreak: Math.max(1, this.maxStreak),
          perfectCount: this.perfectCount,
          reason: this.failReason ?? 'COLLAPSED',
        });
      }
    }
  }

  private stepPendulum(dt: number): void {
    const { omega, maxAngle } = this.getSwingParams();
    this.pendTime += omega * dt;
    const angle = Math.sin(this.pendTime) * maxAngle;
    this.crane.angle = angle;
    this.crane.angularVel = Math.cos(this.pendTime) * maxAngle * omega;

    if (this.activeBlock && this.activeBlock.attached) {
      this.activeBlock.x = this.crane.pivotX + Math.sin(angle) * CABLE_LENGTH;
      this.activeBlock.y = this.crane.pivotY - Math.cos(angle) * CABLE_LENGTH;
      this.activeBlock.rotZ = angle * 0.72;
      const [qx, qy, qz, qw] = zAngleToQuat(this.activeBlock.rotZ);
      this.activeBlock.qx = qx;
      this.activeBlock.qy = qy;
      this.activeBlock.qz = qz;
      this.activeBlock.qw = qw;
    }
  }

  private stepTowerSway(dt: number): void {
    const n = this.blocks.length;
    if (n === 0) return;

    this.windPhase += dt * (1.35 + Math.min(1.5, n * 0.04));
    const targetLean = -this.leanSign * Math.pow(Math.min(1, this.instability), 1.35) * 0.145;
    const swayDrive =
      Math.sin(this.windPhase) *
      (0.008 * Math.min(10, Math.max(0, n - 2)) + Math.pow(this.instability, 1.4) * 0.16);

    const stiffness = Math.max(5.5, 13.5 - this.instability * 6.5);
    const damping = Math.max(1.1, 3.2 - this.instability * 1.75);
    this.swayVel += (-stiffness * (this.swayAngle - targetLean) - damping * this.swayVel + swayDrive) * dt;
    this.swayAngle += this.swayVel * dt;

    if (this.instability >= 0.55 && Math.abs(this.swayVel) > 0.065 && this.creakCooldown <= 0) {
      this.creakCooldown = Math.max(0.85, 2.2 - this.instability * 1.2);
      this.callbacks.onWobbleCreak?.(Math.min(1, this.instability));
    }

    for (let i = 0; i < n; i += 1) {
      const b = this.blocks[i]!;
      if (b.detached) continue;
      const t = (i + 1) / Math.max(1, n);
      const localTilt = this.swayAngle * (0.25 + 0.75 * t);
      const leverHeight = b.baseY + BLOCK_H * 0.5;
      b.x = b.baseX - Math.sin(this.swayAngle) * leverHeight * (0.38 + 0.62 * t);
      b.y = b.baseY - (1 - Math.cos(localTilt)) * leverHeight * 0.25;
      b.z = 0;
      const [qx, qy, qz, qw] = zAngleToQuat(localTilt);
      b.qx = qx;
      b.qy = qy;
      b.qz = qz;
      b.qw = qw;
    }

    if (this.simPhase !== 'IDLE' && this.instability >= 0.9 && Math.abs(this.swayAngle) > 0.235) {
      this.beginTowerCollapse('COLLAPSED', this.weakestJoint, this.leanSign || Math.sign(-this.swayAngle) || 1);
    }
  }

  private stepDroppingBlock(dt: number): void {
    const active = this.activeBlock;
    if (!active) return;

    active.vy -= DROP_GRAVITY * dt;
    active.x += active.vx * dt;
    active.y += active.vy * dt;
    active.rotZ *= Math.exp(-8 * dt);
    const [qx, qy, qz, qw] = zAngleToQuat(active.rotZ);
    active.qx = qx;
    active.qy = qy;
    active.qz = qz;
    active.qw = qw;

    const topBlock = this.blocks.length > 0 ? this.blocks[this.blocks.length - 1]! : null;
    const supportX = topBlock ? topBlock.x : 0;
    const supportSurfaceY = topBlock ? topBlock.y + BLOCK_H * 0.5 : PAD_TOP_Y;
    if (active.y - BLOCK_H * 0.5 > supportSurfaceY) return;

    const dx = active.x - supportX;
    const absDx = Math.abs(dx);
    if (absDx >= BLOCK_W * 0.96) return this.beginActiveFall('MISSED', dx);
    if (absDx >= MAX_LANDING_OFFSET) {
      active.y = supportSurfaceY + BLOCK_H * 0.5;
      return this.beginActiveFall('EDGE_SLIP', dx);
    }

    const prevBaseX = topBlock ? topBlock.baseX : 0;
    const isPerfect = absDx <= PERFECT_OFFSET;
    const placedBaseX = isPerfect ? prevBaseX + dx * 0.1 : prevBaseX + dx;
    const candidate: PlacedBlockState = {
      id: active.id,
      floor: active.floor,
      skin: active.skin,
      baseX: placedBaseX,
      baseY: PAD_TOP_Y + this.blocks.length * BLOCK_H + BLOCK_H * 0.5,
      x: isPerfect ? supportX + dx * 0.1 : active.x,
      y: supportSurfaceY + BLOCK_H * 0.5,
      z: 0,
      qx: 0,
      qy: 0,
      qz: 0,
      qw: 1,
      landBounce: 1,
      detached: false,
    };

    const prevInstability = this.instability;
    const prevLeanSign = this.leanSign;
    this.blocks.push(candidate);
    this.activeBlock = null;

    const stability = analyzeTowerStability(this.blocks);
    this.instability = stability.instability;
    this.leanSign = stability.leanSign;
    this.weakestJoint = stability.weakestJoint;

    if (stability.instability >= 1.0) {
      this.beginTowerCollapse('COLLAPSED', stability.weakestJoint, stability.leanSign || Math.sign(dx) || 1);
      return;
    }

    // Successfully placed & standing -> EXACTLY 1 point per block!
    this.blocksPlaced += 1;

    let quality: DropQuality;
    if (isPerfect) {
      quality = 'PERFECT';
      this.streak += 1;
      this.perfectCount += 1;
      if (this.streak > this.maxStreak) this.maxStreak = this.streak;
      this.swayVel *= 0.4;
      this.swayAngle *= 0.68;
    } else {
      this.streak = 0;
      const saved =
        prevInstability >= 0.42 &&
        prevLeanSign !== 0 &&
        Math.sign(dx) === -prevLeanSign &&
        stability.instability < prevInstability - 0.08;
      quality = saved ? 'SAVED' : absDx <= GOOD_OFFSET ? 'GOOD' : 'RISKY';
      if (saved) this.swayVel *= 0.55;
      this.swayVel += -(dx / BLOCK_W) * (1.25 + this.blocks.length * 0.075);
    }

    this.callbacks.onLand?.({
      floor: candidate.floor,
      quality,
      streak: this.streak,
      x: candidate.x,
      y: supportSurfaceY,
      instability: Math.min(1, this.instability),
      alignDelta: dx,
    });
    this.simPhase = 'SETTLING';
    this.settleTimer = 0.24;
  }

  private beginActiveFall(reason: 'MISSED' | 'EDGE_SLIP', dx: number): void {
    if (!this.activeBlock) return;
    this.collapseSolver.startActiveFall(this.blocks, this.activeBlock, reason, dx);
    this.failReason = reason;
    this.simPhase = 'COLLAPSING';
    this.collapseTimer = 1.65;
    this.callbacks.onCollapseStart?.({ reason, breakFloor: this.activeBlock.floor, x: this.activeBlock.x, y: this.activeBlock.y });
  }

  private beginTowerCollapse(reason: TowerFailReason, breakIndex: number, tipDir: number): void {
    this.collapseSolver.startTowerCollapse(this.blocks, breakIndex, tipDir);
    const safeBreak = Math.max(0, Math.min(this.blocks.length - 1, breakIndex));
    const breakBlock = this.blocks[safeBreak]!;
    this.failReason = reason;
    this.simPhase = 'COLLAPSING';
    this.collapseTimer = 2.15;
    this.callbacks.onCollapseStart?.({ reason, breakFloor: breakBlock.floor, x: breakBlock.x, y: breakBlock.y });
  }

  dispose(): void {
    this.collapseSolver.clear();
  }
}
