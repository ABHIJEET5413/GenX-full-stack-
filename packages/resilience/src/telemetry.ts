import crypto from 'node:crypto';

/** Generates or preserves a W3C traceparent header (`00-<traceId>-<spanId>-01`). */
export const ensureTraceParent = (incoming?: string | string[]): string => {
  const value = Array.isArray(incoming) ? incoming[0] : incoming;
  if (value && /^00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}$/i.test(value)) {
    return value;
  }
  const traceId = crypto.randomBytes(16).toString('hex');
  const spanId = crypto.randomBytes(8).toString('hex');
  return `00-${traceId}-${spanId}-01`;
};

export type SecurityHeaders = Record<string, string>;

export const DEFAULT_SECURITY_HEADERS: SecurityHeaders = {
  'content-security-policy': "default-src 'self'; img-src 'self' data: https:; media-src 'self' https: blob:; connect-src 'self' https: ws: wss:; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'cross-origin-opener-policy': 'same-origin',
  'permissions-policy': 'camera=(self), microphone=(self), geolocation=()',
};
