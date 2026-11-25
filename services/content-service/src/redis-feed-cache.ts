import { connect } from 'node:net';
import type { FeedCache } from './feed.js';
import type { PostPage } from './repository.js';

export interface RedisCommandClient { command(parts: string[]): Promise<string | null>; }

export class RedisRespClient implements RedisCommandClient {
  constructor(private readonly url: URL) {}
  async command(parts: string[]): Promise<string | null> {
    return new Promise((resolve, reject) => {
      const socket = connect({ host: this.url.hostname, port: Number(this.url.port || 6379) });
      let buffer = Buffer.alloc(0);
      const finish = (value: string | null): void => { socket.end(); resolve(value); };
      socket.once('error', reject);
      socket.once('connect', () => socket.write(this.encode(parts)));
      socket.on('data', (chunk: Buffer) => {
        buffer = Buffer.concat([buffer, chunk]);
        const result = this.decode(buffer);
        if (!result) return;
        if (result.error) { socket.destroy(); reject(new Error(result.error)); return; }
        finish(result.value);
      });
    });
  }
  private encode(parts: string[]): string { return `*${parts.length}\r\n${parts.map((part) => `$${Buffer.byteLength(part)}\r\n${part}\r\n`).join('')}`; }
  private decode(buffer: Buffer): { value: string | null; error?: string } | null {
    const first = buffer.indexOf('\r\n'); if (first < 1) return null;
    const prefix = String.fromCharCode(buffer[0] ?? 0); const header = buffer.subarray(1, first).toString();
    if (prefix === '+' || prefix === ':') return { value: header };
    if (prefix === '-') return { value: null, error: header };
    if (prefix !== '$') return { value: null, error: 'Unsupported Redis response' };
    const length = Number(header); if (length === -1) return { value: null };
    const end = first + 2 + length + 2; if (!Number.isInteger(length) || buffer.length < end) return null;
    return { value: buffer.subarray(first + 2, first + 2 + length).toString() };
  }
}

type CachedPage = { items: Array<{ id: string; authorId: string; caption: string | null; location: string | null; createdAt: string; media: Array<{ objectKey: string; contentType: string; altText: string | null }> }>; nextCursor?: string };

export class RedisFeedCache implements FeedCache {
  constructor(private readonly client: RedisCommandClient) {}
  async get(key: string): Promise<PostPage | null> {
    const value = await this.client.command(['GET', key]); if (!value) return null;
    const parsed = JSON.parse(value) as unknown;
    if (!this.isCachedPage(parsed)) throw new Error('INVALID_CACHED_FEED');
    return { items: parsed.items.map((item) => ({ ...item, createdAt: new Date(item.createdAt) })), ...(parsed.nextCursor ? { nextCursor: parsed.nextCursor } : {}) };
  }
  async set(key: string, page: PostPage, ttlSeconds: number): Promise<void> { await this.client.command(['SET', key, JSON.stringify(page), 'EX', String(ttlSeconds)]); }
  private isCachedPage(value: unknown): value is CachedPage {
    if (!value || typeof value !== 'object' || !Array.isArray((value as { items?: unknown }).items)) return false;
    return (value as { items: unknown[] }).items.every((item) => !!item && typeof item === 'object' && typeof (item as { id?: unknown }).id === 'string' && typeof (item as { authorId?: unknown }).authorId === 'string' && typeof (item as { createdAt?: unknown }).createdAt === 'string' && Array.isArray((item as { media?: unknown }).media));
  }
}
