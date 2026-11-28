import { describe, expect, it } from 'vitest';
import {
  formatFeedBottomTimestamp,
  formatFeedRelativeTime,
  formatLikeCount,
  normalizeFeedAuthor,
  parseCaptionSegments,
} from './feed-format';

describe('feed-format helpers', () => {
  it('formats compact relative times and bottom uppercase timestamps cleanly', () => {
    const base = Date.parse('2026-11-29T12:00:00.000Z');
    expect(formatFeedRelativeTime('2026-11-29T11:59:30.000Z', base)).toBe('now');
    expect(formatFeedRelativeTime('2026-11-29T10:00:00.000Z', base)).toBe('2h');
    expect(formatFeedRelativeTime('2026-11-26T12:00:00.000Z', base)).toBe('3d');
    expect(formatFeedRelativeTime('2026-11-22T12:00:00.000Z', base)).toBe('1w');

    expect(formatFeedBottomTimestamp('2026-11-29T10:00:00.000Z', base)).toBe('2 HOURS AGO');
    expect(formatFeedBottomTimestamp('2026-11-29T11:00:00.000Z', base)).toBe('1 HOUR AGO');
    expect(formatFeedBottomTimestamp('2026-11-28T12:00:00.000Z', base)).toBe('1 DAY AGO');
  });

  it('formats singular, comma-grouped, and 10K+ abbreviated like counts', () => {
    expect(formatLikeCount(1)).toBe('1 like');
    expect(formatLikeCount(1234)).toBe('1,234 likes');
    expect(formatLikeCount(9999)).toBe('9,999 likes');
    expect(formatLikeCount(10200)).toBe('10.2K likes');
    expect(formatLikeCount(10000)).toBe('10K likes');
    expect(formatLikeCount(1250000)).toBe('1.3M likes');
  });

  it('never leaks raw UUIDs when resolving author metadata', () => {
    const rawOnly = normalizeFeedAuthor('f67041fb-e63e-4c5a-a412-cdd98e3bf61c', undefined, 'GenX user');
    expect(rawOnly.username).toBe('GenX user');
    expect(rawOnly.initial).toBe('G');

    const withUser = normalizeFeedAuthor('f67041fb-e63e-4c5a-a412-cdd98e3bf61c', {
      name: 'abhijeet',
      username: 'devil2',
      verifiedBadge: false,
    });
    expect(withUser.username).toBe('devil2');
    expect(withUser.displayName).toBe('abhijeet');
    expect(withUser.handleHref).toBe('/u/devil2');
    expect(withUser.initial).toBe('D');
  });

  it('parses @mentions and #hashtags cleanly', () => {
    expect(parseCaptionSegments('Hello @Devil2 check #SpiderMan!')).toEqual([
      { type: 'text', value: 'Hello ', target: '' },
      { type: 'mention', value: '@Devil2', target: '/u/devil2' },
      { type: 'text', value: ' check ', target: '' },
      { type: 'hashtag', value: '#SpiderMan', target: '/search?q=%23SpiderMan&type=posts' },
      { type: 'text', value: '!', target: '' },
    ]);
  });
});
