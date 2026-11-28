import { describe, expect, it } from 'vitest';
import { highlightQueryParts } from './search-results';

describe('search highlight helper', () => {
  it('highlights matching query fragments case-insensitively and strips leading prefixes', () => {
    expect(highlightQueryParts('Hello GENx audit post! #genxaudit', '#genx')).toEqual([
      { text: 'Hello ', match: false },
      { text: 'GENx', match: true },
      { text: ' audit post! #', match: false },
      { text: 'genx', match: true },
      { text: 'audit', match: false },
    ]);

    expect(highlightQueryParts('Devil Creator', '@dev')).toEqual([
      { text: 'Dev', match: true },
      { text: 'il Creator', match: false },
    ]);

    expect(highlightQueryParts('Any text', 'a')).toEqual([{ text: 'Any text', match: false }]);
  });
});
