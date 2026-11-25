import { isIP } from 'node:net';

export type LinkPreviewMetadata = {
  url: string;
  title: string | null;
  description: string | null;
};

export type DnsLookupFn = (hostname: string) => Promise<string[]>;
export type FetchFn = typeof fetch;

export type LinkPreviewFetcherOptions = {
  enabled?: boolean;
  timeoutMs?: number;
  maxRedirects?: number;
  maxBytes?: number;
  fetchFn?: FetchFn;
  lookup?: DnsLookupFn;
};

export class UnsafeLinkPreviewError extends Error {
  constructor(message = 'URL is blocked by SSRF policy') {
    super(message);
  }
}

export class LinkPreviewDisabledError extends Error {
  constructor() {
    super('Link previews are disabled');
  }
}

export class LinkPreviewFetchError extends Error {
  constructor(message = 'Failed to fetch link preview') {
    super(message);
  }
}

const DEFAULT_TIMEOUT_MS = 3_000;
const DEFAULT_MAX_REDIRECTS = 3;
const DEFAULT_MAX_BYTES = 262_144;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

const BLOCKED_HOSTNAMES = new Set(['localhost', 'localhost.localdomain', 'metadata.google.internal', 'metadata.goog']);

const isBlockedIpv4Octets = (octets: readonly [number, number, number, number]): boolean => {
  const [a, b] = octets;
  if (a === 0 || a === 10 || a === 127 || a >= 224) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
};

const parseIpv4 = (host: string): [number, number, number, number] | null => {
  if (!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return null;
  const parts = host.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return null;
  }
  return [parts[0]!, parts[1]!, parts[2]!, parts[3]!];
};

const parseIpv6Groups = (address: string): number[] | null => {
  let normalized = address.toLowerCase();
  const lastColon = normalized.lastIndexOf(':');
  if (lastColon !== -1 && normalized.slice(lastColon + 1).includes('.')) {
    const ipv4 = parseIpv4(normalized.slice(lastColon + 1));
    if (!ipv4) return null;
    const high = ((ipv4[0] << 8) | ipv4[1]).toString(16);
    const low = ((ipv4[2] << 8) | ipv4[3]).toString(16);
    normalized = `${normalized.slice(0, lastColon)}:${high}:${low}`;
  }

  const doubleColonParts = normalized.split('::');
  if (doubleColonParts.length > 2) return null;

  const parseSegment = (segment: string): number[] | null => {
    if (!segment) return [];
    const tokens = segment.split(':');
    const groups: number[] = [];
    for (const token of tokens) {
      if (!/^[0-9a-f]{1,4}$/.test(token)) return null;
      groups.push(Number.parseInt(token, 16));
    }
    return groups;
  };

  if (doubleColonParts.length === 1) {
    const groups = parseSegment(doubleColonParts[0] ?? '');
    return groups && groups.length === 8 ? groups : null;
  }

  const left = parseSegment(doubleColonParts[0] ?? '');
  const right = parseSegment(doubleColonParts[1] ?? '');
  if (!left || !right || left.length + right.length >= 8) return null;
  const missing = 8 - (left.length + right.length);
  return [...left, ...Array<number>(missing).fill(0), ...right];
};

export const isBlockedIp = (rawAddress: string): boolean => {
  const address = rawAddress.replace(/^\[|\]$/g, '').toLowerCase();
  if (!address || address.includes('%')) return true;

  const ipv4 = parseIpv4(address);
  if (ipv4) return isBlockedIpv4Octets(ipv4);

  if (address.includes(':')) {
    const groups = parseIpv6Groups(address);
    if (!groups) return true;
    const g0 = groups[0] ?? 0;
    const g1 = groups[1] ?? 0;
    const g2 = groups[2] ?? 0;
    const g3 = groups[3] ?? 0;
    const g4 = groups[4] ?? 0;
    const g5 = groups[5] ?? 0;
    const g6 = groups[6] ?? 0;
    const g7 = groups[7] ?? 0;

    if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
      if (g6 === 0 && (g7 === 0 || g7 === 1)) return true; // :: and ::1
      if (g6 !== 0 || g7 > 1) {
        return isBlockedIpv4Octets([(g6 >> 8) & 0xff, g6 & 0xff, (g7 >> 8) & 0xff, g7 & 0xff]);
      }
    }
    if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0xffff) {
      return isBlockedIpv4Octets([(g6 >> 8) & 0xff, g6 & 0xff, (g7 >> 8) & 0xff, g7 & 0xff]);
    }
    if ((g0 & 0xfe00) === 0xfc00) return true; // fc00::/7
    if ((g0 & 0xffc0) === 0xfe80) return true; // fe80::/10
    if ((g0 & 0xff00) === 0xff00) return true; // ff00::/8
    return false;
  }

  return isIP(address) !== 0;
};

export const assertSafePreviewUrl = (rawUrl: string): URL => {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new UnsafeLinkPreviewError('Malformed URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new UnsafeLinkPreviewError('Only http:// and https:// URLs are allowed');
  }
  if (parsed.username || parsed.password) {
    throw new UnsafeLinkPreviewError('Embedded URL credentials are not allowed');
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '').replace(/\.+$/, '').toLowerCase();
  if (!host || host.includes('%')) {
    throw new UnsafeLinkPreviewError('Invalid hostname');
  }
  if (BLOCKED_HOSTNAMES.has(host) || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new UnsafeLinkPreviewError('Local or internal hostnames are blocked');
  }
  if (isBlockedIp(host)) {
    throw new UnsafeLinkPreviewError('Private or reserved IP addresses are blocked');
  }
  return parsed;
};

const decodeHtmlEntities = (text: string): string =>
  text
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_match, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_match, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/\s+/g, ' ')
    .trim();

const parseMetaAttributes = (tag: string): Record<string, string> => {
  const attrs: Record<string, string> = {};
  const attrPattern = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null = attrPattern.exec(tag);
  while (match !== null) {
    const key = (match[1] ?? '').toLowerCase();
    const value = match[2] ?? match[3] ?? match[4] ?? '';
    if (key) attrs[key] = value;
    match = attrPattern.exec(tag);
  }
  return attrs;
};

export const extractHtmlMetadata = (html: string): { title: string | null; description: string | null } => {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  let title = titleMatch?.[1] ? decodeHtmlEntities(titleMatch[1]).slice(0, 300) || null : null;
  let description: string | null = null;
  let ogTitle: string | null = null;
  let ogDescription: string | null = null;

  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of metaTags) {
    const attrs = parseMetaAttributes(tag);
    const content = attrs.content ? decodeHtmlEntities(attrs.content) : '';
    if (!content) continue;
    const name = (attrs.name ?? '').toLowerCase();
    const property = (attrs.property ?? '').toLowerCase();
    if (name === 'description' && !description) description = content.slice(0, 500);
    if (property === 'og:description' && !ogDescription) ogDescription = content.slice(0, 500);
    if (property === 'og:title' && !ogTitle) ogTitle = content.slice(0, 300);
  }

  title = title ?? ogTitle;
  description = description ?? ogDescription;
  return { title, description };
};

const readBodyCapped = async (response: Response, maxBytes: number): Promise<string> => {
  if (!response.body) {
    return (await response.text()).slice(0, maxBytes);
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      const remaining = maxBytes - total;
      const slice = value.byteLength > remaining ? value.subarray(0, remaining) : value;
      chunks.push(slice);
      total += slice.byteLength;
      if (value.byteLength >= remaining) break;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  return new TextDecoder('utf-8').decode(Buffer.concat(chunks));
};

export class LinkPreviewFetcher {
  readonly enabled: boolean;
  private readonly timeoutMs: number;
  private readonly maxRedirects: number;
  private readonly maxBytes: number;
  private readonly fetchFn: FetchFn;
  private readonly lookup: DnsLookupFn | undefined;

  constructor(options: LinkPreviewFetcherOptions = {}) {
    this.enabled = options.enabled ?? false;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.maxRedirects = options.maxRedirects ?? DEFAULT_MAX_REDIRECTS;
    this.maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
    this.fetchFn = options.fetchFn ?? fetch;
    this.lookup = options.lookup;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private async validateTarget(rawUrl: string): Promise<URL> {
    const parsed = assertSafePreviewUrl(rawUrl);
    const host = parsed.hostname.replace(/^\[|\]$/g, '').replace(/\.+$/, '').toLowerCase();
    if (this.lookup && isIP(host) === 0) {
      const resolved = await this.lookup(host);
      if (resolved.length === 0 || resolved.some((ip) => isBlockedIp(ip))) {
        throw new UnsafeLinkPreviewError('Resolved host IP is blocked by SSRF policy');
      }
    }
    return parsed;
  }

  async fetch(rawUrl: string): Promise<LinkPreviewMetadata> {
    assertSafePreviewUrl(rawUrl);
    if (!this.enabled) {
      throw new LinkPreviewDisabledError();
    }
    let current = await this.validateTarget(rawUrl);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      for (let hops = 0; hops <= this.maxRedirects; hops += 1) {
        const response = await this.fetchFn(current.toString(), {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: { accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1', 'user-agent': 'GenX-LinkPreview/1.0' },
        });

        if (REDIRECT_STATUSES.has(response.status)) {
          const location = response.headers.get('location');
          if (!location) throw new LinkPreviewFetchError('Redirect response missing location');
          if (hops === this.maxRedirects) throw new LinkPreviewFetchError('Too many redirects');
          const nextRaw = new URL(location, current).toString();
          current = await this.validateTarget(nextRaw);
          continue;
        }

        if (!response.ok) {
          throw new LinkPreviewFetchError(`Upstream responded with status ${response.status}`);
        }

        const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
        if (contentType && !contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
          return { url: current.toString(), title: null, description: null };
        }

        const html = await readBodyCapped(response, this.maxBytes);
        const { title, description } = extractHtmlMetadata(html);
        return { url: current.toString(), title, description };
      }

      throw new LinkPreviewFetchError('Too many redirects');
    } catch (error: unknown) {
      if (error instanceof UnsafeLinkPreviewError || error instanceof LinkPreviewDisabledError || error instanceof LinkPreviewFetchError) {
        throw error;
      }
      throw new LinkPreviewFetchError(error instanceof Error ? error.message : 'Failed to fetch link preview');
    } finally {
      clearTimeout(timer);
    }
  }
}
