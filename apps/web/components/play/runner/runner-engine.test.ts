import { describe, expect, it, vi } from 'vitest';
import {
  activateHoverboard,
  createInitialRunnerState,
  steerLane,
  stepRunner,
  triggerJump,
  triggerRoll,
} from './runner-engine';
import { JETPACK_Y } from './runner-types';

describe('Neon Rail Rush runner engine', () => {
  it('steers across 3 lanes, jumps, rolls, and accumulates score & distance', () => {
    const state = createInitialRunnerState();
    state.phase = 'RUNNING';
    state.obstacles = [];

    steerLane(state, -1);
    expect(state.lane).toBe(-1);
    steerLane(state, -1);
    expect(state.lane).toBe(-1);
    steerLane(state, 1);
    expect(state.lane).toBe(0);

    triggerJump(state);
    expect(state.vy).toBeGreaterThan(10);
    stepRunner(state, 0.04);
    expect(state.y).toBeGreaterThan(0);
    expect(state.distance).toBeGreaterThan(0);
    expect(state.score).toBeGreaterThan(0);

    triggerRoll(state);
    expect(state.rollTimer).toBeGreaterThan(0);
    expect(state.vy).toBeLessThan(0);
  });

  it('collects coins, activates jetpack aerial flight, saves crashes with hoverboard, and ends on monster catch', () => {
    const state = createInitialRunnerState();
    state.phase = 'RUNNING';
    state.obstacles = [];
    state.coinsList = [{ id: 1, lane: 0, x: 0, y: 0.9, z: 0.5, collected: false }];
    state.powerupItems = [{ id: 2, kind: 'JETPACK', lane: 0, y: 0.9, z: 0.6, collected: false }];

    const onCoin = vi.fn();
    const onPowerup = vi.fn();
    stepRunner(state, 0.03, { onCoin, onPowerup });
    expect(state.coins).toBe(1);
    expect(onCoin).toHaveBeenCalledTimes(1);
    expect(onPowerup).toHaveBeenCalledWith('JETPACK');
    expect(state.powerups.jetpack).toBeGreaterThan(0);

    for (let i = 0; i < 20; i += 1) stepRunner(state, 0.04);
    expect(state.y).toBeGreaterThan(JETPACK_Y * 0.7);

    // Disable jetpack, put on hoverboard, crash -> saved!
    state.powerups.jetpack = 0;
    state.y = 0;
    state.invulnTimer = 0;
    expect(activateHoverboard(state)).toBe(true);
    state.obstacles = [{ id: 9, kind: 'BARRIER_LOW', lane: 0, z: 0.4, length: 1.5, height: 1.25, color: '#ef4444', accent: '#fff', hit: false }];
    const onShieldSave = vi.fn();
    stepRunner(state, 0.02, { onShieldSave });
    expect(onShieldSave).toHaveBeenCalledTimes(1);
    expect(state.phase).toBe('RUNNING');

    // Crash without hoverboard -> Game Over
    state.invulnTimer = 0;
    state.obstacles = [{ id: 10, kind: 'TRAIN_STATIC', lane: 0, z: 0.4, length: 10, height: 2.55, color: '#2563eb', accent: '#fff', hit: false }];
    const onGameOver = vi.fn();
    stepRunner(state, 0.02, { onGameOver });
    expect(state.phase).toBe('OVER');
    expect(onGameOver).toHaveBeenCalledTimes(1);
  });
});
