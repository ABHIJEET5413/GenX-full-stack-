import type { PublicAuthor } from './social-types';

export interface CaptionSegment {
  type: 'text' | 'mention' | 'hashtag';
  value: string;
  target: string;
}

export interface NormalizedFeedAuthor {
  displayName: string;
  username: string;
  handleHref: string | null;
  avatarUrl: string | null;
  initial: string;
  verifiedBadge: boolean;
  activeStoryId: string | null;
}

const UUID_LIKE_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-/i;

export function isRawIdLike(value: string | null | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return UUID_LIKE_RE.test(trimmed);
}

export function normalizeFeedAuthor(
  authorId: string | undefined,
  author: PublicAuthor | undefined,
  fallbackLabel = 'GenX user',
): NormalizedFeedAuthor {
  const rawUsername = author?.username && !isRawIdLike(author.username) ? author.username.trim() : '';
  const rawName = author?.name && !isRawIdLike(author.name) ? author.name.trim() : '';
  const label = rawUsername || rawName || fallbackLabel;
  const displayName = rawName || rawUsername || fallbackLabel;
  const hrefKey = rawUsername || (authorId && !isRawIdLike(authorId) ? authorId : authorId ?? '');
  const initial = (label.replace(/^@/, '').trim()[0] || 'G').toUpperCase();
  return {
    displayName,
    username: label,
    handleHref: hrefKey ? `/u/${encodeURIComponent(hrefKey)}` : null,
    avatarUrl: author?.avatarUrl ?? null,
    initial,
    verifiedBadge: Boolean(author?.verifiedBadge),
    activeStoryId: author?.activeStoryId ?? null,
  };
}

export function formatFeedRelativeTime(iso: string, nowMs: number = Date.now()): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) return 'now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d`;
  const diffWeek = Math.floor(diffDay / 7);
  if (diffWeek < 52) return `${diffWeek}w`;
  return `${Math.floor(diffDay / 365)}y`;
}

export function formatFeedTooltipDate(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '';
  try {
    return new Date(ts).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function formatFeedBottomTimestamp(iso: string, nowMs: number = Date.now()): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) return 'JUST NOW';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return diffMin === 1 ? '1 MINUTE AGO' : `${diffMin} MINUTES AGO`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return diffHr === 1 ? '1 HOUR AGO' : `${diffHr} HOURS AGO`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return diffDay === 1 ? '1 DAY AGO' : `${diffDay} DAYS AGO`;
  const diffWeek = Math.floor(diffDay / 7);
  if (diffWeek <= 3) return diffWeek === 1 ? '1 WEEK AGO' : `${diffWeek} WEEKS AGO`;
  try {
    return new Date(ts)
      .toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
      .toUpperCase();
  } catch {
    return `${diffWeek} WEEKS AGO`;
  }
}

export function formatLikeCount(count: number): string {
  const safe = Math.max(0, Math.floor(count));
  if (safe === 1) return '1 like';
  if (safe < 10_000) return `${safe.toLocaleString('en-US')} likes`;
  if (safe < 1_000_000) {
    const k = (safe / 1_000).toFixed(1).replace(/\.0$/, '');
    return `${k}K likes`;
  }
  const m = (safe / 1_000_000).toFixed(1).replace(/\.0$/, '');
  return `${m}M likes`;
}

export function parseCaptionSegments(text: string): CaptionSegment[] {
  const parts: CaptionSegment[] = [];
  const regex = /(@[a-zA-Z0-9_]{3,20}|#[a-zA-Z0-9_]{1,50})/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push({ type: 'text', value: text.slice(lastIdx, match.index), target: '' });
    }
    const token = match[0];
    if (token.startsWith('@')) {
      const uname = token.slice(1).toLowerCase();
      parts.push({ type: 'mention', value: token, target: `/u/${encodeURIComponent(uname)}` });
    } else {
      const tag = token.slice(1).toLowerCase();
      parts.push({
        type: 'hashtag',
        value: token,
        target: `/explore/tags/${encodeURIComponent(tag)}`,
      });
    }
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIdx), target: '' });
  }
  return parts;
}
