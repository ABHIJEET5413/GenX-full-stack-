import { describe, expect, it } from 'vitest';
import {
  getRoomBackgroundGradient,
  VOICE_GIFT_CATALOG,
  VOICE_LEVEL_LADDER,
  VOICE_ROOM_BACKGROUNDS,
} from './voice-catalog';

describe('voice-catalog', () => {
  it('defines strictly ascending 16-tier Popularity ladder starting at 0', () => {
    expect(VOICE_LEVEL_LADDER).toHaveLength(16);
    expect(VOICE_LEVEL_LADDER[0]?.level).toBe(1);
    expect(VOICE_LEVEL_LADDER[0]?.minPopularity).toBe(0);
    for (let i = 1; i < VOICE_LEVEL_LADDER.length; i++) {
      expect(VOICE_LEVEL_LADDER[i]!.level).toBe(i + 1);
      expect(VOICE_LEVEL_LADDER[i]!.minPopularity).toBeGreaterThan(VOICE_LEVEL_LADDER[i - 1]!.minPopularity);
    }
  });

  it('keeps free gift catalog consistent at 10 Popularity per coin with unique ids', () => {
    const ids = new Set(VOICE_GIFT_CATALOG.map((g) => g.id));
    expect(ids.size).toBe(VOICE_GIFT_CATALOG.length);
    for (const gift of VOICE_GIFT_CATALOG) {
      expect(gift.cost).toBeGreaterThan(0);
      expect(gift.popularity).toBe(gift.cost * 10);
    }
  });

  it('returns fallback gradient for unknown room background', () => {
    expect(VOICE_ROOM_BACKGROUNDS).toHaveLength(6);
    expect(getRoomBackgroundGradient('UNKNOWN_BG')).toBe(VOICE_ROOM_BACKGROUNDS[0]!.gradient);
  });
});
