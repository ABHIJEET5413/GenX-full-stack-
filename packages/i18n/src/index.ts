import { en, type TranslationDictionary } from './locales/en.js';
import { hi } from './locales/hi.js';

export type Locale = 'en' | 'hi';

type DotNestedKeys<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? DotNestedKeys<T[K], `${Prefix}${K}.`>
    : `${Prefix}${K}`;
}[keyof T & string];

export type TranslationKey = DotNestedKeys<typeof en>;

export const dictionaries: Record<Locale, TranslationDictionary> = {
  en,
  hi,
};

function resolveKey(dict: unknown, key: string): string | undefined {
  let current: unknown = dict;
  for (const segment of key.split('.')) {
    if (typeof current !== 'object' || current === null) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return typeof current === 'string' && current.length > 0 ? current : undefined;
}

function interpolate(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value !== undefined ? String(value) : match;
  });
}

export function t(
  locale: Locale,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  const localized = resolveKey(dictionaries[locale], key);
  const template = localized ?? resolveKey(dictionaries.en, key) ?? key;
  return interpolate(template, params);
}

export { en, hi };
export type { TranslationDictionary };
