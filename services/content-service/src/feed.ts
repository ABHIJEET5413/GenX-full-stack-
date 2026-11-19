import type { PostPage, PostSummary } from './repository.js';

export interface FeedReadRepository {
  listHomeFeed(viewerId: string, cursor: string | undefined, limit: number): Promise<PostPage>;
}

export interface FeedCache {
  get(key: string): Promise<PostPage | null>;
  set(key: string, page: PostPage, ttlSeconds: number): Promise<void>;
}

export class FeedRanker {
  constructor(private readonly scoreFor: (item: PostSummary) => number = () => 0) {}
  rank(items: PostSummary[]): PostSummary[] {
    return [...items].sort((left, right) => {
      const score = this.scoreFor(right) - this.scoreFor(left);
      if (Number.isFinite(score) && score !== 0) return score;
      const time = right.createdAt.valueOf() - left.createdAt.valueOf();
      return time !== 0 ? time : right.id.localeCompare(left.id);
    });
  }
}

export class CacheAsideFeedReader {
  constructor(private readonly repository: FeedReadRepository, private readonly cache?: FeedCache, private readonly ranker?: FeedRanker) {}
  async list(viewerId: string, cursor: string | undefined, limit: number): Promise<PostPage> {
    const key = `feed:v1:${this.ranker ? 'ranked' : 'chronological'}:${viewerId}:${cursor ?? 'first'}:${limit}`;
    let cached: PostPage | null = null;
    try { cached = this.cache ? await this.cache.get(key) : null; } catch { cached = null; }
    if (cached) return cached;
    const fetched = await this.repository.listHomeFeed(viewerId, cursor, limit);
    const page = this.ranker ? { ...fetched, items: this.ranker.rank(fetched.items) } : fetched;
    try { if (this.cache) await this.cache.set(key, page, 30); } catch { /* PostgreSQL remains the read fallback. */ }
    return page;
  }
}
