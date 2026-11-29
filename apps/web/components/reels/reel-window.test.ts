import { describe, expect, it } from 'vitest';
import { formatCompactCount, getReelWindowState } from './reel-window';

describe('reel-window helpers', () => {
  it('assigns active, preload, adjacent, and virtual states cleanly across a long list', () => {
    const states = [0, 1, 2, 3, 4, 5].map((idx) => getReelWindowState(idx, 2));
    expect(states).toEqual(['virtual', 'adjacent', 'active', 'preload', 'virtual', 'virtual']);
    expect(getReelWindowState(0, 0)).toBe('active');
    expect(getReelWindowState(1, 0)).toBe('preload');
  });

  it('formats engagement counts into compact K/M strings', () => {
    expect(formatCompactCount(0)).toBe('0');
    expect(formatCompactCount(842)).toBe('842');
    expect(formatCompactCount(1200)).toBe('1.2K');
    expect(formatCompactCount(10000)).toBe('10K');
    expect(formatCompactCount(1500000)).toBe('1.5M');
  });
});
