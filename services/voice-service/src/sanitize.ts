import { createHash } from 'node:crypto';

const HTML_TAG_RE = /<\/?[^>]+(>|$)/g;
const CTRL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

// Anti-doxxing & PII patterns (phone numbers, links, off-platform social contact invites)
const PHONE_RE = /(?:\+?\d[\s\-().]{0,3}){9,14}\d/g;
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"']+/gi;
const SOCIAL_HANDLE_RE = /\b(?:insta(?:gram)?|snap(?:chat)?|telegram|tg|whatsapp|wa\.me|t\.me|discord\.gg|signal|kik)\s*[:/\-@]?\s*[a-z0-9._-]{2,32}/gi;
const EMAIL_RE = /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/gi;
const PROFANITY_RE = /\b(fuck|fucking|shit|bitch|asshole|bastard|slut|whore|cunt|nigger|faggot|rape|nude|nudes|sexting|porn)\b/gi;

export function stripHtml(input: string, maxLen: number): string {
  return input.replace(HTML_TAG_RE, '').replace(CTRL_RE, '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export type SanitizedChatResult = {
  body: string;
  piiBlocked: boolean;
  filtered: boolean;
};

export function sanitizeVoiceChatMessage(raw: string): SanitizedChatResult {
  const clean = stripHtml(raw, 320);
  let body = clean;
  let piiBlocked = false;
  let filtered = clean !== raw.trim();

  if (PHONE_RE.test(body)) {
    body = body.replace(PHONE_RE, '[contact hidden]');
    piiBlocked = true;
    filtered = true;
  }
  if (URL_RE.test(body)) {
    body = body.replace(URL_RE, '[link hidden]');
    piiBlocked = true;
    filtered = true;
  }
  if (SOCIAL_HANDLE_RE.test(body)) {
    body = body.replace(SOCIAL_HANDLE_RE, '[social handle hidden]');
    piiBlocked = true;
    filtered = true;
  }
  if (EMAIL_RE.test(body)) {
    body = body.replace(EMAIL_RE, '[email hidden]');
    piiBlocked = true;
    filtered = true;
  }
  if (PROFANITY_RE.test(body)) {
    body = body.replace(PROFANITY_RE, '***');
    filtered = true;
  }

  return { body: body.trim(), piiBlocked, filtered };
}

export function hashRoomPasscode(passcode: string): string {
  return createHash('sha256').update(`genx-voice-pin:${passcode}`).digest('hex');
}

export function utcDayKey(nowMs: number): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function utcWeekKey(nowMs: number): string {
  const d = new Date(nowMs);
  const start = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86_400_000) + 1;
  const week = Math.ceil(dayOfYear / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}
