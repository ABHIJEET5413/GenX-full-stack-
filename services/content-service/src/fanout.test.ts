import { describe, expect, it } from 'vitest';
import { HybridFanoutPolicy } from './fanout.js';

describe('HybridFanoutPolicy', () => {
  it('uses fan-out-on-write through the threshold and pull above it', () => {
    const policy = new HybridFanoutPolicy(true);
    expect(policy.plan({ postId: 'post-1', authorId: 'author-1', followerCount: 10_000 })?.mode).toBe('FANOUT_ON_WRITE');
    expect(policy.plan({ postId: 'post-2', authorId: 'author-1', followerCount: 10_001 })?.mode).toBe('FANOUT_ON_READ');
  });

  it('does not plan fan-out while the feature is disabled', () => {
    expect(new HybridFanoutPolicy(false).plan({ postId: 'post-1', authorId: 'author-1', followerCount: 1 })).toBeNull();
  });
});
