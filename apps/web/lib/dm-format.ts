import type { TranslationKey } from '@genx/i18n';
import type { DmConversationListItem } from './dm-types';

type TranslateFn = (key: TranslationKey, params?: Record<string, string | number>) => string;

export function formatCompactAge(iso: string | null | undefined): string {
  if (!iso) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1_000));
  if (diffSec < 60) return 'now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w`;
}

export function formatActivityLine(
  showActivityStatus: boolean,
  online: boolean,
  lastActiveAt: string | null,
  tr: TranslateFn,
): string {
  if (!showActivityStatus) return '';
  if (online) return tr('messages.activeNow');
  if (!lastActiveAt) return '';
  const diffMins = Math.max(1, Math.floor((Date.now() - Date.parse(lastActiveAt)) / 60_000));
  if (diffMins < 60) return tr('messages.activeMinutesAgo', { count: diffMins });
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return tr('messages.activeHoursAgo', { count: diffHrs });
  if (diffHrs < 48) return tr('messages.activeToday');
  return '';
}

export function formatDayTimeDivider(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  const timeStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (sameDay) return timeStr;
  return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${timeStr}`;
}

export type ParsedCallRecord = {
  kind: 'CALL_RECORD';
  callId: string;
  mode: 'AUDIO' | 'VIDEO';
  endReason: string;
  durationSec: number;
  callerId: string;
  callerName: string;
};

export function parseCallRecord(
  body: string | null | undefined,
  mediaMeta?: Record<string, unknown> | null,
): ParsedCallRecord | null {
  if (mediaMeta && mediaMeta.kind === 'CALL_RECORD' && typeof mediaMeta.callId === 'string') {
    return {
      kind: 'CALL_RECORD',
      callId: mediaMeta.callId,
      mode: mediaMeta.mode === 'VIDEO' ? 'VIDEO' : 'AUDIO',
      endReason: typeof mediaMeta.endReason === 'string' ? mediaMeta.endReason : 'COMPLETED',
      durationSec: typeof mediaMeta.durationSec === 'number' ? mediaMeta.durationSec : 0,
      callerId: typeof mediaMeta.callerId === 'string' ? mediaMeta.callerId : '',
      callerName: typeof mediaMeta.callerName === 'string' ? mediaMeta.callerName : 'Member',
    };
  }
  if (typeof body === 'string' && body.startsWith('CALL_RECORD:')) {
    try {
      const parsed = JSON.parse(body.slice('CALL_RECORD:'.length)) as Record<string, unknown>;
      if (parsed.kind === 'CALL_RECORD' && typeof parsed.callId === 'string') {
        return parseCallRecord(null, parsed);
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function formatCallDuration(durationSec: number): string {
  const sec = Math.max(0, Math.round(durationSec));
  const mins = Math.floor(sec / 60);
  const rem = String(sec % 60).padStart(2, '0');
  return `${mins}:${rem}`;
}

export function formatRowPreview(conv: DmConversationListItem, myUserId: string, tr: TranslateFn): string {
  const last = conv.lastMessage;
  if (last?.type === 'SYSTEM') {
    const rec = parseCallRecord(last.text);
    if (rec) {
      if (rec.endReason === 'MISSED' || rec.endReason === 'CANCELED') {
        return rec.mode === 'VIDEO' ? tr('calls.missedVideo') : tr('calls.missedVoice');
      }
      if (rec.endReason === 'DECLINED') return tr('calls.declinedCall');
      const baseLabel = rec.mode === 'VIDEO' ? tr('calls.videoCall') : tr('calls.voiceCall');
      return rec.durationSec > 0 ? `${baseLabel} · ${formatCallDuration(rec.durationSec)}` : baseLabel;
    }
  }
  if (conv.unreadCount > 3) return tr('messages.newMessagesMany');
  if (conv.unreadCount > 1) return tr('messages.newMessagesCount', { count: conv.unreadCount });

  if (!last) return conv.previewText || '';
  if (last.unsentAt) return tr('messages.messageUnsent');

  let base = '';
  switch (last.type) {
    case 'IMAGE':
      base = tr('messages.previewPhoto');
      break;
    case 'VIDEO':
      base = tr('messages.previewVideo');
      break;
    case 'GIF':
      base = tr('messages.previewGif');
      break;
    case 'AUDIO':
      base = tr('messages.previewVoice');
      break;
    case 'POST_SHARE':
      base = conv.previewText.toLowerCase().includes('reel') ? tr('messages.previewReel') : tr('messages.previewPost');
      break;
    default:
      base = last.text ?? conv.previewText ?? tr('messages.previewAttachment');
      break;
  }

  if (last.senderId === myUserId && last.type !== 'SYSTEM') {
    return tr('messages.youPrefix', { text: base });
  }
  return base;
}

export type TextSegment =
  | { type: 'text'; value: string }
  | { type: 'link'; value: string; href: string };

const URL_REGEX = /(https?:\/\/[^\s<>"']+)/gi;

export function splitSafeLinks(input: string): TextSegment[] {
  const parts: TextSegment[] = [];
  let lastIndex = 0;
  for (const match of input.matchAll(URL_REGEX)) {
    const idx = match.index ?? 0;
    const raw = match[0];
    if (idx > lastIndex) {
      parts.push({ type: 'text', value: input.slice(lastIndex, idx) });
    }
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        parts.push({ type: 'link', value: raw, href: parsed.toString() });
      } else {
        parts.push({ type: 'text', value: raw });
      }
    } catch {
      parts.push({ type: 'text', value: raw });
    }
    lastIndex = idx + raw.length;
  }
  if (lastIndex < input.length) {
    parts.push({ type: 'text', value: input.slice(lastIndex) });
  }
  return parts;
}
