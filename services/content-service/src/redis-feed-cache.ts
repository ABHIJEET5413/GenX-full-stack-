import { connect } from 'node:net';
import type { FeedCache } from './feed.js';
import type { PostPage } from './repository.js';

export interface RedisCommandClient {
  command(parts: string[]): Promise<string | null>;
  commandList?(parts: string[]): Promise<string[]>;
}

export class RedisRespClient implements RedisCommandClient {
  constructor(private readonly url: URL) {}
  async command(parts: string[]): Promise<string | null> {
    const res = await this.send(parts);
    return typeof res === 'string' || res === null ? res : res[0] ?? null;
  }
  async commandList(parts: string[]): Promise<string[]> {
    const res = await this.send(parts);
    return Array.isArray(res) ? res : [];
  }
  private async send(parts: string[]): Promise<string | string[] | null> {
    return new Promise((resolve, reject) => {
      const socket = connect({ host: this.url.hostname, port: Number(this.url.port || 6379) });
      let buffer = Buffer.alloc(0);
      const finish = (value: string | string[] | null): void => { socket.end(); resolve(value); };
      socket.once('error', reject);
      socket.once('connect', () => socket.write(this.encode(parts)));
      socket.on('data', (chunk: Buffer) => {
        buffer = Buffer.concat([buffer, chunk]);
        const result = this.decodeValue(buffer, 0);
        if (!result) return;
        if (result.error) { socket.destroy(); reject(new Error(result.error)); return; }
        finish(result.value);
      });
    });
  }
  private encode(parts: string[]): string { return `*${parts.length}\r\n${parts.map((part) => `$${Buffer.byteLength(part)}\r\n${part}\r\n`).join('')}`; }
  private decodeValue(buffer: Buffer, position: number): { value: string | string[] | null; nextOffset: number; error?: string } | null {
    const first = buffer.indexOf('\r\n', position); if (first < position + 1) return null;
    const prefix = String.fromCharCode(buffer[position] ?? 0); const header = buffer.subarray(position + 1, first).toString();
    if (prefix === '+' || prefix === ':') return { value: header, nextOffset: first + 2 };
    if (prefix === '-') return { value: null, nextOffset: first + 2, error: header };
    if (prefix === '*') {
      const count = Number(header);
      if (count === -1) return { value: [], nextOffset: first + 2 };
      const items: string[] = [];
      let cursor = first + 2;
      for (let i = 0; i < count; i += 1) {
        const entry = this.decodeValue(buffer, cursor);
        if (!entry) return null;
        if (entry.error) return entry;
        if (typeof entry.value === 'string') items.push(entry.value);
        cursor = entry.nextOffset;
      }
      return { value: items, nextOffset: cursor };
    }
    if (prefix !== '$') return { value: null, nextOffset: first + 2, error: 'Unsupported Redis response' };
    const length = Number(header); if (length === -1) return { value: null, nextOffset: first + 2 };
    const end = first + 2 + length + 2; if (!Number.isInteger(length) || buffer.length < end) return null;
    return { value: buffer.subarray(first + 2, first + 2 + length).toString(), nextOffset: end };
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
