import { describe, expect, it } from 'vitest';
import {
  activateHoverboard,
  createInitialRunnerState,
  steerLane,
  stepRunnerState,
  triggerJump,
  triggerRoll,
} from './runner-engine';
import { LANE_WIDTH, THEME_DISTANCE } from './runner-types';

describe('Neon Rail Rush 3D simulation engine', () => {
  it('steers lanes, buffers jump/roll, collects coins, and cycles 3 environments', () => {
    const state = createInitialRunnerState();
    state.phase = 'PLAYING';
    state.obstacles = [];

    steerLane(state, 1);
    expect(state.lane).toBe(1);
    expect(state.telemetry.laneSwitches).toBe(1);

    triggerJump(state);
    expect(state.vy).toBeGreaterThan(10);
    expect(state.telemetry.jumps).toBe(1);

    // Place a coin directly in front of player
    state.coinsList = [{ id: 99, lane: 1, x: LANE_WIDTH, y: 1.0, z: 0.4, collected: false }];
    for (let i = 0; i < 30; i += 1) {
      stepRunnerState(state, 0.03);
    }
    expect(state.coins).toBeGreaterThanOrEqual(1);
    expect(state.score).toBeGreaterThan(0);

    triggerRoll(state);
    expect(state.rollTimer).toBeGreaterThan(0);

    // Theme automatically advances once distance crosses THEME_DISTANCE
    state.distance = THEME_DISTANCE + 10;
    stepRunnerState(state, 0.03);
    expect(state.theme).toBe('NEON_SUBWAY');
  });

  it('hoverboard absorbs frontal train crash; second stumble when monster is close triggers game over', () => {
    const state = createInitialRunnerState();
    state.phase = 'PLAYING';
    state.obstacles = [
      { id: 1, kind: 'TRAIN_STATIC', variant: 'COMMUTER', lane: 0, z: 0.5, length: 16, height: 3.1, speed: 0, paletteIndex: 0 },
    ];
    expect(activateHoverboard(state)).toBe(true);
    let saved = false;
    stepRunnerState(state, 0.02, { onShieldSave: () => { saved = true; } });
    expect(saved).toBe(true);
    expect(state.phase).toBe('PLAYING');

    // Clear invuln and force close monster stumble -> caught game over
    state.invulnTimer = 0;
    state.monsterDist = 1.4;
    state.obstacles = [
      { id: 2, kind: 'BARRIER_LOW', variant: 'COMMUTER', lane: 0, z: 0.5, length: 1.4, height: 1.25, speed: 0, paletteIndex: 0 },
    ];
    let ended = false;
    stepRunnerState(state, 0.02, { onGameOver: () => { ended = true; } });
    expect(ended).toBe(true);
    expect(state.phase).toBe('OVER');
  });
});
