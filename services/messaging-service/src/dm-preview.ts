import type { DmMediaAttachment, DmMessageType } from './dm-types.js';

/** Strips control bytes while keeping normal printable UTF-8 and newlines. */
export const sanitizeDmText = (raw: string | null | undefined): string | null => {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
  return cleaned.length > 0 ? cleaned.slice(0, 4_000) : null;
};

export const normalizeMessageType = (rawType: string | null | undefined, attachmentType?: string | null): DmMessageType => {
  if (rawType === 'IMAGE' || rawType === 'VIDEO' || rawType === 'GIF' || rawType === 'AUDIO' || rawType === 'POST_SHARE' || rawType === 'WATCH_INVITE' || rawType === 'SYSTEM') {
    return rawType;
  }
  if (attachmentType === 'IMAGE') return 'IMAGE';
  if (attachmentType === 'VIDEO') return 'VIDEO';
  if (attachmentType === 'AUDIO_VOICE') return 'AUDIO';
  return 'TEXT';
};

export const parseMediaArray = (raw: unknown): DmMediaAttachment[] => {
  if (!Array.isArray(raw)) return [];
  const out: DmMediaAttachment[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if (typeof rec.contentType !== 'string') continue;
    out.push({
      contentType: rec.contentType,
      ...(typeof rec.mediaId === 'string' ? { mediaId: rec.mediaId } : {}),
      ...(typeof rec.objectKey === 'string' ? { objectKey: rec.objectKey } : {}),
      ...(typeof rec.url === 'string' ? { url: rec.url } : {}),
      ...(typeof rec.width === 'number' ? { width: rec.width } : {}),
      ...(typeof rec.height === 'number' ? { height: rec.height } : {}),
      ...(typeof rec.durationMs === 'number' ? { durationMs: rec.durationMs } : {}),
      ...(typeof rec.posterUrl === 'string' ? { posterUrl: rec.posterUrl } : {}),
    });
  }
  return out;
};

export const formatInboxPreview = (
  msg: {
    id: string;
    senderId: string;
    type: DmMessageType;
    body: string | null;
    unsentAt: Date | null;
    attachmentType?: string | null;
  } | null,
  viewerId: string,
): string => {
  if (!msg) return '';
  if (msg.unsentAt) return 'Message unsent';
  if (msg.type === 'SYSTEM' && msg.body === 'REQUEST_ACCEPTED') {
    return 'Request accepted';
  }
  if (msg.type === 'SYSTEM' && msg.body?.startsWith('CALL_RECORD:')) {
    try {
      const parsed = JSON.parse(msg.body.slice('CALL_RECORD:'.length)) as {
        mode?: string;
        endReason?: string;
        durationSec?: number;
      };
      const isVideo = parsed.mode === 'VIDEO';
      if (parsed.endReason === 'MISSED' || parsed.endReason === 'CANCELED') {
        return isVideo ? 'Missed video call' : 'Missed voice call';
      }
      if (parsed.endReason === 'DECLINED') {
        return isVideo ? 'Declined video call' : 'Declined voice call';
      }
      const sec = typeof parsed.durationSec === 'number' && parsed.durationSec > 0 ? Math.round(parsed.durationSec) : 0;
      if (sec > 0) {
        const mins = Math.floor(sec / 60);
        const rem = String(sec % 60).padStart(2, '0');
        return `${isVideo ? 'Video call' : 'Voice call'} · ${mins}:${rem}`;
      }
      return isVideo ? 'Video call' : 'Voice call';
    } catch {
      return 'Call';
    }
  }
  const prefix = msg.senderId === viewerId ? 'You: ' : '';
  switch (msg.type) {
    case 'IMAGE':
      return `${prefix}Sent a photo`;
    case 'VIDEO':
      return `${prefix}Sent a video`;
    case 'GIF':
      return `${prefix}Sent a GIF`;
    case 'AUDIO':
      return `${prefix}Sent a voice message`;
    case 'POST_SHARE':
      return `${prefix}Sent a post/reel`;
    case 'WATCH_INVITE':
      return msg.senderId === viewerId ? 'You: Invited to watch together' : 'Invited you to watch together';
    default: {
      if (msg.attachmentType === 'FILE') return `${prefix}Sent an attachment`;
      const text = msg.body?.replace(/\s+/g, ' ').trim();
      if (text) return `${prefix}${text.slice(0, 80)}`;
      return msg.attachmentType ? `${prefix}Sent an attachment` : '';
    }
  }
};
