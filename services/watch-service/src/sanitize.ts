import { canonicalYouTubeUrl, extractYouTubeVideoId } from '@genx/shared-types';

/** Strips dangerous HTML tags, script payloads, and control characters from room text/chat. */
export function sanitizeWatchText(raw: string, maxLen = 500): string {
  const withoutTags = raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  return withoutTags.slice(0, maxLen);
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
