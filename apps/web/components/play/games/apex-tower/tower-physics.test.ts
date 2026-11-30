import { describe, expect, it, vi } from 'vitest';
import { TowerPhysicsEngine, analyzeTowerStability } from './tower-physics';
import { BLOCK_H, PAD_TOP_Y } from './tower-types';

function stepUntil(engine: TowerPhysicsEngine, pred: () => boolean, maxSteps = 600, dt = 1 / 60): boolean {
  for (let i = 0; i < maxSteps; i += 1) {
    if (pred()) return true;
    engine.step(dt);
  }
  return pred();
}

describe('TowerPhysicsEngine (crane pendulum, 1-pt scoring, COM sway & cannon-es collapse)', () => {
  it('awards exactly 1 point per successfully placed block and ramps swing speed as height grows', () => {
    const onLand = vi.fn();
    const engine = new TowerPhysicsEngine({ onLand });
    engine.reset(true);

    const initialOmega = engine.getSwingParams().omega;

    for (let floor = 1; floor <= 5; floor += 1) {
      // Wait for pendulum block to pass near center (x ≈ 0)
      const centered = stepUntil(engine, () => engine.simPhase === 'SWINGING' && Math.abs(engine.activeBlock?.x ?? 99) < 0.14);
      expect(centered).toBe(true);
      expect(engine.release()).toBe(true);
      // Step until block lands and next block is ready
      const landed = stepUntil(engine, () => engine.blocksPlaced === floor && engine.simPhase === 'SWINGING');
      expect(landed).toBe(true);
    }

    expect(engine.blocksPlaced).toBe(5);
    expect(onLand).toHaveBeenCalledTimes(5);
    expect(engine.getSwingParams().omega).toBeGreaterThan(initialOmega);
    expect(engine.instability).toBeLessThan(0.2);
    engine.dispose();
  });

  it('triggers realistic edge slip / miss rigid-body fall and ends run without awarding point for missed block', () => {
    const onCollapseStart = vi.fn();
    const onRunEnd = vi.fn();
    const engine = new TowerPhysicsEngine({ onCollapseStart, onRunEnd });
    engine.reset(true);

    // Release far off-center at pendulum extreme
    const atExtreme = stepUntil(engine, () => engine.simPhase === 'SWINGING' && Math.abs(engine.activeBlock?.x ?? 0) > 2.0);
    expect(atExtreme).toBe(true);
    expect(engine.release()).toBe(true);

    const collapsed = stepUntil(engine, () => engine.simPhase === 'COLLAPSING');
    expect(collapsed).toBe(true);
    expect(onCollapseStart).toHaveBeenCalledTimes(1);
    expect(['MISSED', 'EDGE_SLIP']).toContain(engine.failReason);

    const ended = stepUntil(engine, () => engine.simPhase === 'ENDED', 300);
    expect(ended).toBe(true);
    expect(onRunEnd).toHaveBeenCalledWith(expect.objectContaining({ blocksPlaced: 0 }));
    engine.dispose();
  });

  it('computes cumulative off-center COM imbalance and collapses tower with cannon-es physics when stability breaks', () => {
    const onCollapseStart = vi.fn();
    const onRunEnd = vi.fn();
    const engine = new TowerPhysicsEngine({ onCollapseStart, onRunEnd });
    engine.reset(true);

    // Place 1 centered base block, then push consecutive drops progressively rightward until COM tips
    stepUntil(engine, () => engine.simPhase === 'SWINGING' && Math.abs(engine.activeBlock?.x ?? 99) < 0.15);
    engine.release();
    stepUntil(engine, () => engine.blocksPlaced === 1 && engine.simPhase === 'SWINGING');

    let collapsed = false;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const topX = engine.blocks[engine.blocks.length - 1]!.x;
      stepUntil(
        engine,
        () => engine.simPhase === 'SWINGING' && engine.activeBlock !== null && engine.activeBlock.x > topX + 0.85 && engine.activeBlock.x < topX + 1.18,
      );
      engine.release();
      const settledOrCollapsed = stepUntil(
        engine,
        () => engine.simPhase === 'SWINGING' || engine.simPhase === 'COLLAPSING',
      );
      expect(settledOrCollapsed).toBe(true);
      if (engine.simPhase === 'COLLAPSING') {
        collapsed = true;
        break;
      }
    }

    expect(collapsed).toBe(true);
    expect(engine.failReason).toBe('COLLAPSED');
    expect(onCollapseStart).toHaveBeenCalledTimes(1);
    // Verify upper blocks detached into live cannon-es dynamic bodies and actually toppled down
    expect(engine.blocks.some((b) => b.detached)).toBe(true);

    const ended = stepUntil(engine, () => engine.simPhase === 'ENDED', 300);
    expect(ended).toBe(true);
    expect(onRunEnd).toHaveBeenCalledTimes(1);
    engine.dispose();
  });

  it('analyzeTowerStability increases monotonically with eccentric offset and identifies the failing joint', () => {
    const stable = analyzeTowerStability([
      { id: 1, floor: 1, skin: 'LOBBY', baseX: 0, baseY: PAD_TOP_Y + BLOCK_H / 2, x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 1, landBounce: 0, detached: false },
      { id: 2, floor: 2, skin: 'TERRACOTTA', baseX: 0.1, baseY: PAD_TOP_Y + BLOCK_H * 1.5, x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 1, landBounce: 0, detached: false },
    ]);
    const tipped = analyzeTowerStability([
      { id: 1, floor: 1, skin: 'LOBBY', baseX: 0, baseY: PAD_TOP_Y + BLOCK_H / 2, x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 1, landBounce: 0, detached: false },
      { id: 2, floor: 2, skin: 'TERRACOTTA', baseX: 0.9, baseY: PAD_TOP_Y + BLOCK_H * 1.5, x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 1, landBounce: 0, detached: false },
      { id: 3, floor: 3, skin: 'HARBOR', baseX: 1.75, baseY: PAD_TOP_Y + BLOCK_H * 2.5, x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 1, landBounce: 0, detached: false },
    ]);
    expect(stable.instability).toBeLessThan(0.2);
    expect(tipped.instability).toBeGreaterThanOrEqual(1.0);
    expect(tipped.leanSign).toBe(1);
    expect(tipped.weakestJoint).toBe(1);
  });
});
