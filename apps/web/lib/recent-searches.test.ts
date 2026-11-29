import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addRecentSearch,
  clearRecentSearches,
  loadDismissedExploreIds,
  loadRecentSearches,
  removeRecentSearch,
  saveDismissedExploreIds,
} from './recent-searches';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

describe('recent-searches store', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { localStorage: createMemoryStorage() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('adds, deduplicates to front, and caps at 15 items', () => {
    for (let i = 1; i <= 18; i += 1) {
      addRecentSearch({
        id: `q:${i}`,
        kind: 'QUERY',
        label: `term-${i}`,
        href: `/search?q=term-${i}`,
      });
    }
    const list = loadRecentSearches();
    expect(list).toHaveLength(15);
    expect(list[0]?.id).toBe('q:18');

    const bumped = addRecentSearch({
      id: 'q:10',
      kind: 'QUERY',
      label: 'term-10',
      href: '/search?q=term-10',
    });
    expect(bumped).toHaveLength(15);
    expect(bumped[0]?.id).toBe('q:10');
  });

  it('removes a single entry and clears all entries cleanly', () => {
    addRecentSearch({ id: 'user:maya', kind: 'USER', label: '@maya', href: '/u/maya' });
    addRecentSearch({ id: 'tag:editorial', kind: 'HASHTAG', label: '#editorial', href: '/explore/tags/editorial' });

    const remaining = removeRecentSearch('user:maya');
    expect(remaining.map((item) => item.id)).toEqual(['tag:editorial']);

    clearRecentSearches();
    expect(loadRecentSearches()).toEqual([]);
  });

  it('persists and deduplicates dismissed explore post IDs', () => {
    saveDismissedExploreIds(['post-1', 'post-2', 'post-1']);
    expect(loadDismissedExploreIds()).toEqual(['post-1', 'post-2']);
  });
});
