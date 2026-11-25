import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoryPurgeWorker, type ExpiredStoryCandidate, type ObjectDeleter, type StoryPurgeStore } from './story-purge-worker.js';

describe('StoryPurgeWorker fake-clock expiry', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('purges expired unhighlighted stories and deletes orphaned media once fake clock crosses expiresAt', async () => {
    const start = new Date('2026-11-26T00:00:00.000Z');
    vi.setSystemTime(start);

    const stories = new Map<string, { id: string; authorId: string; expiresAt: Date; highlighted: boolean; deletedAt: Date | null; mediaKeys: string[] }>([
      ['story-1', { id: 'story-1', authorId: 'u1', expiresAt: new Date('2026-11-27T00:00:00.000Z'), highlighted: false, deletedAt: null, mediaKeys: ['stories/u1/s1.jpg'] }],
      ['story-hl', { id: 'story-hl', authorId: 'u1', expiresAt: new Date('2026-11-27T00:00:00.000Z'), highlighted: true, deletedAt: null, mediaKeys: ['stories/u1/hl.jpg'] }],
    ]);
    const deletedObjectKeys: string[] = [];
    const store: StoryPurgeStore = {
      findExpiredUnpinned: async (cutoff, limit): Promise<ExpiredStoryCandidate[]> =>
        [...stories.values()]
          .filter((s) => !s.deletedAt && !s.highlighted && s.expiresAt <= cutoff)
          .slice(0, limit)
          .map((s) => ({ id: s.id, authorId: s.authorId, expiresAt: s.expiresAt, mediaKeys: s.mediaKeys })),
      markPurged: async (ids, purgedAt) => {
        for (const id of ids) {
          const item = stories.get(id);
          if (item) item.deletedAt = purgedAt;
        }
        return ids.length;
      },
    };
    const deleter: ObjectDeleter = { deleteObject: async (key) => { deletedObjectKeys.push(key); } };
    const worker = new StoryPurgeWorker(store, deleter, () => new Date());

    // Before expiry: nothing purged
    vi.advanceTimersByTime(23 * 60 * 60 * 1_000);
    expect(await worker.purgeExpired()).toEqual({ purgedCount: 0, deletedObjects: 0 });
    expect(deletedObjectKeys).toEqual([]);

    // Past 24h expiry: story-1 purged, highlighted story-hl preserved
    vi.advanceTimersByTime(2 * 60 * 60 * 1_000);
    expect(await worker.purgeExpired()).toEqual({ purgedCount: 1, deletedObjects: 1 });
    expect(stories.get('story-1')?.deletedAt).not.toBeNull();
    expect(stories.get('story-hl')?.deletedAt).toBeNull();
    expect(deletedObjectKeys).toEqual(['stories/u1/s1.jpg']);
  });
});
