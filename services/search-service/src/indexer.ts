import type { SearchRepository, UpsertSearchDoc } from './repository.js';

export type IndexableEvent = {
  eventId: string;
  topic: string;
  createdAt: string;
  payload: Record<string, unknown>;
};

export class SearchEventIndexer {
  constructor(private readonly repository: SearchRepository, private readonly now: () => Date = () => new Date()) {}

  async consume(event: IndexableEvent): Promise<{ indexed: number; lagMs: number }> {
    const sourceCreatedAt = new Date(event.createdAt);
    const validDate = Number.isNaN(sourceCreatedAt.valueOf()) ? this.now() : sourceCreatedAt;
    const lagMs = Math.max(0, this.now().getTime() - validDate.getTime());
    const fresh = await this.repository.recordEventLag(event.eventId, lagMs);
    if (!fresh) return { indexed: 0, lagMs: this.repository.latestLagMs() };

    const docs = this.mapToDocs(event, validDate);
    for (const doc of docs) await this.repository.upsert(doc);
    return { indexed: docs.length, lagMs };
  }

  private mapToDocs(event: IndexableEvent, sourceCreatedAt: Date): UpsertSearchDoc[] {
    const p = event.payload;
    if (event.topic === 'identity.user.registered.v1' && typeof p['userId'] === 'string' && typeof p['username'] === 'string') {
      return [{ entityId: p['userId'], type: 'USER', title: `@${p['username']}`, subtitle: 'GenX member', score: 10, sourceCreatedAt }];
    }
    if ((event.topic === 'content.post.published.v1' || event.topic === 'content.reel.published.v1')) {
      const entityId = typeof p['postId'] === 'string' ? p['postId'] : typeof p['reelId'] === 'string' ? p['reelId'] : '';
      if (!entityId) return [];
      const tags = Array.isArray(p['tags']) ? p['tags'].map(String) : [];
      const docs: UpsertSearchDoc[] = [{
        entityId,
        type: event.topic === 'content.reel.published.v1' ? 'REEL' : 'POST',
        title: tags.length ? tags.map((t) => `#${t}`).join(' ') : 'GenX Post',
        subtitle: typeof p['authorId'] === 'string' ? `by ${p['authorId']}` : undefined,
        tags,
        score: 5,
        sourceCreatedAt,
      }];
      for (const tag of tags) docs.push({ entityId: tag, type: 'HASHTAG', title: `#${tag}`, tags: [tag], score: 20, sourceCreatedAt });
      return docs;
    }
    return [];
  }
}
