'use client';

import { useEffect, useState } from 'react';
import { socialApi } from '../../lib/social-api';

export type SuggestCandidate = { id: string; label: string; sub?: string };

export function useCaptionAutocomplete(caption: string) {
  const [suggestions, setSuggestions] = useState<SuggestCandidate[]>([]);
  const [trigger, setTrigger] = useState<{ prefix: '@' | '#'; query: string } | null>(null);

  useEffect(() => {
    const match = caption.match(/(?:^|\s)([@#])([A-Za-z0-9_.]{1,24})$/);
    if (!match || !match[1] || !match[2]) {
      setTrigger(null);
      setSuggestions([]);
      return;
    }
    const prefix = match[1] as '@' | '#';
    const query = match[2];
    setTrigger({ prefix, query });

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await socialApi.autocomplete(
          query,
          prefix === '@' ? 'USERS' : 'HASHTAGS',
          6,
          { signal: controller.signal },
        );
        if (prefix === '@') {
          setSuggestions(res.users.map((u) => ({ id: u.id, label: `@${u.username}`, ...(u.name ? { sub: u.name } : {}) })));
        } else {
          setSuggestions(res.hashtags.map((h) => ({ id: h.tag, label: `#${h.tag}`, sub: `${h.postCount} posts` })));
        }
      } catch {
        setSuggestions([]);
      }
    }, 180);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [caption]);

  const applySuggestion = (token: string, onChangeCaption: (val: string) => void) => {
    if (!trigger) return;
    onChangeCaption(caption.replace(/(^|\s)[@#][A-Za-z0-9_.]{1,24}$/, `$1${token} `));
    setSuggestions([]);
    setTrigger(null);
  };

  return { suggestions, applySuggestion };
}
