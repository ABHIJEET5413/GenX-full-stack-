export type FanoutMode = 'FANOUT_ON_WRITE' | 'FANOUT_ON_READ';
export type FanoutPlan = { postId: string; authorId: string; mode: FanoutMode };

export class HybridFanoutPolicy {
  constructor(private readonly enabled: boolean, private readonly pushThreshold = 10_000) {}
  plan(input: { postId: string; authorId: string; followerCount: number }): FanoutPlan | null {
    if (!this.enabled) return null;
    if (!Number.isInteger(input.followerCount) || input.followerCount < 0) throw new Error('INVALID_FOLLOWER_COUNT');
    return { postId: input.postId, authorId: input.authorId, mode: input.followerCount <= this.pushThreshold ? 'FANOUT_ON_WRITE' : 'FANOUT_ON_READ' };
  }
}
