import { canonicalYouTubeUrl, extractYouTubeVideoId } from '@genx/shared-types';

const FILTERED_TERMS = [
  /\b(f+u+c+k+|sh+i+t+|b+i+t+c+h+|a+s+s+h+o+l+e+|c+u+n+t+|sl+u+t+|wh+o+r+e+|r+a+p+e+)\b/gi,
  /\b(n+i+g+g+[ae]r?|f+a+g+g*o*t?|r+e+t+a+r+d+|k+y+s+)\b/gi,
  /(discord\.gg\/|bit\.ly\/|tinyurl\.com\/|t\.me\/joinchat)/gi,
];

/** Strips dangerous HTML tags, script payloads, and control characters from room text/chat. */
export function sanitizeWatchText(raw: string, maxLen = 500): string {
  const withoutTags = raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  return withoutTags.slice(0, maxLen);
}

/** Sanitizes chat text and applies optional room abuse/spam filtering. */
export function filterWatchChatText(
  raw: string,
  filterEnabled: boolean,
  maxLen = 500,
): { text: string; filtered: boolean } {
  let clean = sanitizeWatchText(raw, maxLen);
  if (!clean) return { text: '', filtered: false };
  // Collapse excessive repeated characters (e.g. "aaaaaaaaaa" -> "aaaa")
  clean = clean.replace(/(.)\1{7,}/g, '$1$1$1$1');
  if (!filterEnabled) return { text: clean, filtered: false };
  let filtered = false;
  for (const rx of FILTERED_TERMS) {
    const next = clean.replace(rx, (m) => {
      filtered = true;
      return m.length <= 2 ? '**' : `${m[0]}${'*'.repeat(Math.min(m.length - 1, 6))}`;
    });
    clean = next;
  }
  return { text: clean, filtered };
}

/** Validates and canonicalizes a YouTube URL or video ID strictly for official IFrame playback. */
export function normalizeWatchSource(
  sourceType: 'YOUTUBE' | 'HLS' | 'MP4',
  rawUrl: string,
): { sourceUrl: string; videoId: string | null } {
  if (sourceType === 'YOUTUBE') {
    const id = extractYouTubeVideoId(rawUrl);
    if (!id) throw new Error('INVALID_YOUTUBE_URL');
    return { sourceUrl: canonicalYouTubeUrl(id), videoId: id };
  }
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('INVALID_SOURCE_URL');
  }
  return { sourceUrl: parsed.toString(), videoId: null };
}
