import { describe, expect, it } from 'vitest';
import {
  MAX_POST_FILES,
  REEL_CLIENT_MAX_DURATION_MS,
  REEL_CLIENT_MAX_SIZE_BYTES,
  validatePostFileSelection,
  validateReelDurationMs,
  validateReelFileBasic,
} from './post-composer-media';

describe('post-composer media validators', () => {
  it('enforces max 10 allowed image/MP4 files for posts', () => {
    const valid = [
      new File(['a'], 'one.jpg', { type: 'image/jpeg' }),
      new File(['b'], 'two.mp4', { type: 'video/mp4' }),
    ];
    expect(validatePostFileSelection(valid, 0)).toEqual({ accepted: valid });

    const invalidType = [new File(['x'], 'doc.pdf', { type: 'application/pdf' })];
    const resInvalid = validatePostFileSelection(invalidType, 0);
    expect(resInvalid.accepted).toHaveLength(0);
    expect(resInvalid.error).toContain('JPEG, PNG, WebP');

    const overflow = Array.from({ length: 4 }, (_, idx) => new File(['i'], `${idx}.png`, { type: 'image/png' }));
    const resOverflow = validatePostFileSelection(overflow, MAX_POST_FILES - 2);
    expect(resOverflow.accepted).toHaveLength(2);
    expect(resOverflow.error).toContain('up to 10');
  });

  it('enforces MP4-only, 100 MB cap, and 90s duration cap for reels', () => {
    expect(validateReelFileBasic({ name: 'pic.jpg', type: 'image/jpeg', size: 1024 })).toContain('MP4');
    expect(validateReelFileBasic({ name: 'clip.webm', type: 'video/webm', size: 1024 })).toContain('MP4');
    expect(
      validateReelFileBasic({ name: 'huge.mp4', type: 'video/mp4', size: REEL_CLIENT_MAX_SIZE_BYTES + 1 }),
    ).toContain('100 MB');
    expect(
      validateReelFileBasic({ name: 'good.mp4', type: 'video/mp4', size: REEL_CLIENT_MAX_SIZE_BYTES }),
    ).toBeNull();

    expect(validateReelDurationMs(0)).toContain('duration');
    expect(validateReelDurationMs(REEL_CLIENT_MAX_DURATION_MS + 1)).toContain('90 seconds');
    expect(validateReelDurationMs(REEL_CLIENT_MAX_DURATION_MS)).toBeNull();
  });
});
