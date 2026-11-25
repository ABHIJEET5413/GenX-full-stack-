import { describe, expect, it } from 'vitest';
import { dictionaries, en, hi, t, type TranslationKey } from './index.js';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'object' && v !== null) {
      keys.push(...collectKeys(v as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys;
}

describe('@genx/i18n', () => {
  it('looks up English and Hindi translations', () => {
    expect(t('en', 'nav.home')).toBe('Home');
    expect(t('hi', 'nav.home')).toBe('होम');
    expect(t('en', 'safety.privacyCenter')).toBe('Privacy Center');
    expect(t('hi', 'safety.privacyCenter')).toBe('गोपनीयता केंद्र');
  });

  it('interpolates {var} parameters in both locales', () => {
    expect(t('en', 'messages.typingUser', { name: 'Aarav' })).toBe(
      'Aarav is typing…',
    );
    expect(t('hi', 'messages.typingUser', { name: 'आरव' })).toBe(
      'आरव लिख रहे हैं…',
    );
  });

  it('falls back to English when a localized key is missing', () => {
    const original = hi.feed.heading;
    (hi.feed as { heading: string }).heading = '';
    try {
      expect(t('hi', 'feed.heading')).toBe(en.feed.heading);
    } finally {
      (hi.feed as { heading: string }).heading = original;
    }
  });

  it('maintains full key parity between en and hi', () => {
    const enKeys = collectKeys(dictionaries.en);
    const hiKeys = collectKeys(dictionaries.hi);
    expect(hiKeys).toEqual(enKeys);
    for (const key of enKeys as TranslationKey[]) {
      expect(t('en', key).length).toBeGreaterThan(0);
      expect(t('hi', key).length).toBeGreaterThan(0);
    }
  });
});
