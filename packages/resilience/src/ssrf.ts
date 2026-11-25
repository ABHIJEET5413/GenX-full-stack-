export class SsrfBlockedError extends Error {
  constructor(reason: string) {
    super(`Blocked unsafe outbound URL: ${reason}`);
    this.name = 'SsrfBlockedError';
  }
}

const PRIVATE_V4_PREFIXES = ['10.', '127.', '0.', '169.254.', '192.168.'];

const isPrivateIpv4 = (host: string): boolean => {
  if (PRIVATE_V4_PREFIXES.some((p) => host.startsWith(p))) return true;
  if (host.startsWith('172.')) {
    const second = Number(host.split('.')[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
};

/** Validates outbound HTTP(S) URLs against SSRF targets (loopback, metadata IPs, private ranges, non-HTTP schemes). */
export const assertSafeExternalUrl = (rawUrl: string): URL => {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new SsrfBlockedError('Malformed URL');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new SsrfBlockedError(`Disallowed scheme ${parsed.protocol}`);
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === '::1' ||
    host === '[::1]' ||
    host.startsWith('fc') ||
    host.startsWith('fd') ||
    host.startsWith('fe80') ||
    isPrivateIpv4(host)
  ) {
    throw new SsrfBlockedError(`Disallowed internal host ${host}`);
  }
  return parsed;
};
