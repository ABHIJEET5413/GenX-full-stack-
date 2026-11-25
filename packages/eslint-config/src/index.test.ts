import { describe, expect, it } from 'vitest';
import recommendedConfig, {
  architecturalGuards,
  getGuardRule,
  recommendedRules,
} from './index.js';

describe('@genx/eslint-config', () => {
  it('exports recommended metadata banning explicit any', () => {
    expect(recommendedConfig.name).toBe('@genx/eslint-config/recommended');
    expect(recommendedRules['@typescript-eslint/no-explicit-any']).toBe('error');

    const anyRule = getGuardRule('@typescript-eslint/no-explicit-any');
    expect(anyRule).toBeDefined();
    expect(anyRule?.severity).toBe('error');
    expect(anyRule?.bannedPatterns).toContain(': any');
    expect(anyRule?.bannedPatterns).toContain('as any');
  });

  it('bans fs.writeFile in upload handlers', () => {
    expect(recommendedRules['genx/no-local-upload-write']).toBe('error');

    const uploadRule = getGuardRule('genx/no-local-upload-write');
    expect(uploadRule).toBeDefined();
    expect(uploadRule?.category).toBe('storage');
    expect(uploadRule?.bannedPatterns).toContain('fs.writeFile');
    expect(uploadRule?.bannedPatterns).toContain('createWriteStream');
  });

  it('bans offset and page query params in favor of cursor pagination', () => {
    expect(recommendedRules['genx/no-offset-pagination']).toBe('error');

    const paginationRule = getGuardRule('genx/no-offset-pagination');
    expect(paginationRule).toBeDefined();
    expect(paginationRule?.category).toBe('pagination');
    expect(paginationRule?.bannedPatterns).toEqual(['offset', 'skip', 'page']);
  });

  it('includes no-restricted-syntax selectors and full guard catalog', () => {
    const restricted = recommendedRules['no-restricted-syntax'];
    expect(Array.isArray(restricted)).toBe(true);
    expect(architecturalGuards.length).toBeGreaterThanOrEqual(5);
    expect(getGuardRule('genx/non-existent')).toBeUndefined();
  });
});
