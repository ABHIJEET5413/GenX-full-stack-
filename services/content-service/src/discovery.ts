import type { z } from 'zod';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import type { createReelSchema, reelViewSchema } from '@genx/shared-types';
import { IdempotencyConflictError, MediaNotReadyError, type PostPage, type PostSummary } from './repository.js';
import type { RedisCommandClient } from './redis-feed-cache.js';

export type CreateReel = z.infer<typeof createReelSchema>;
export type ReelViewInput = z.infer<typeof reelViewSchema>;
export type ReelSummary = PostSummary & { kind: 'REEL'; durationMs: number | null; audioTrack: string | null };
export type ReelPage = { items: ReelSummary[]; nextCursor?: string };
export type TrendingHashtag = { tag: string; score: number };
export class InvalidReelMediaError extends Error { constructor() { super('Reels only support MP4 video files'); } }

const TAG_PATTERN = /(?:^|\s)#([a-zA-Z0-9_]{1,50})\b/g;
const MENTION_PATTERN = /(?:^|\s)@([a-zA-Z0-9._]{3,30})\b/g;

export const extractHashtagsAndMentions = (caption?: string | null): { tags: string[]; mentions: string[] } => {
  if (!caption) return { tags: [], mentions: [] };
  const tags = new Set<string>();
  const mentions = new Set<string>();
  for (const match of caption.matchAll(TAG_PATTERN)) if (match[1]) tags.add(match[1].toLowerCase());
  for (const match of caption.matchAll(MENTION_PATTERN)) if (match[1]) mentions.add(match[1].toLowerCase());
  return { tags: [...tags].slice(0, 20), mentions: [...mentions].slice(0, 20) };
};

export interface SeenContentFilter {
  markSeen(viewerId: string, postIds: string[]): Promise<void>;
  hasSeen(viewerId: string, postId: string): Promise<boolean>;
  filterUnseen<T extends { id: string }>(viewerId: string, items: T[]): Promise<T[]>;
}

const fnv1a = (input: string, seed: number): number => {
  let hash = 2166136261 ^ seed;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

export class RedisBloomSeenFilter implements SeenContentFilter {
  private readonly bits = 8192;
  private readonly hashes = 3;
  constructor(private readonly client: RedisCommandClient) {}

  private offsets(postId: string): number[] {
    const h1 = fnv1a(postId, 0x9e3779b1);
    const h2 = fnv1a(postId, 0x85ebca6b);
    return Array.from({ length: this.hashes }, (_, idx) => (h1 + idx * h2) % this.bits);
  }

  async markSeen(viewerId: string, postIds: string[]): Promise<void> {
    const key = `seen:bloom:${viewerId}`;
    for (const postId of postIds) {
      for (const bit of this.offsets(postId)) {
        await this.client.command(['SETBIT', key, String(bit), '1']);
      }
    }
    await this.client.command(['EXPIRE', key, String(7 * 86_400)]);
  }

  async hasSeen(viewerId: string, postId: string): Promise<boolean> {
    const key = `seen:bloom:${viewerId}`;
    for (const bit of this.offsets(postId)) {
      const value = await this.client.command(['GETBIT', key, String(bit)]);
      if (value !== '1') return false;
    }
    return true;
  }

  async filterUnseen<T extends { id: string }>(viewerId: string, items: T[]): Promise<T[]> {
    const checks = await Promise.all(items.map(async (item) => ({ item, seen: await this.hasSeen(viewerId, item.id) })));
    return checks.filter((c) => !c.seen).map((c) => c.item);
  }
}

export interface DiscoveryRepository {
  createReel(authorId: string, input: CreateReel): Promise<{ id: string; authorId: string; createdAt: Date; durationMs: number | null; audioTrack: string | null; status?: string; scheduledAt?: Date | null }>;
  listReels(cursor: string | undefined, limit: number): Promise<ReelPage>;
  recordReelView(viewerId: string, input: ReelViewInput): Promise<void>;
  listByHashtag(tag: string, cursor: string | undefined, limit: number): Promise<PostPage>;
  listTrendingHashtags(limit: number): Promise<TrendingHashtag[]>;
  listExplore(viewerId: string, topic: string | undefined, cursor: string | undefined, limit: number): Promise<PostPage>;
  markSeen(viewerId: string, postIds: string[]): Promise<void>;
}

const decodeCursor = (cursor: string): { createdAt: Date; id: string } => {
  try {
    const [ts, id] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[];
    if (typeof ts !== 'string' || typeof id !== 'string') throw new Error();
    const createdAt = new Date(ts);
    if (Number.isNaN(createdAt.valueOf())) throw new Error();
    return { createdAt, id };
  } catch { throw new Error('INVALID_CURSOR'); }
};

export class PrismaDiscoveryRepository implements DiscoveryRepository {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly redis?: RedisCommandClient,
    private readonly seenFilter?: SeenContentFilter,
  ) {}

  async createReel(authorId: string, input: CreateReel): Promise<{ id: string; authorId: string; createdAt: Date; durationMs: number | null; audioTrack: string | null; status?: string; scheduledAt?: Date | null }> {
    const extracted = extractHashtagsAndMentions(input.caption);
    const allTags = [...new Set([...(input.tags ?? []), ...extracted.tags])].slice(0, 20);
    const scheduledAt = input.scheduledAt && input.scheduledAt > new Date() ? input.scheduledAt : null;
    const created = await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.postMutation.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        if (prior.action !== 'PUBLISH_REEL') throw new IdempotencyConflictError();
        return db.post.findUniqueOrThrow({ where: { id: prior.postId }, select: { id: true, authorId: true, createdAt: true, durationMs: true, audioTrack: true, status: true, scheduledAt: true } });
      }
      const asset = await db.mediaAsset.findFirst({ where: { id: input.mediaId, ownerId: authorId, status: 'READY' }, select: { id: true, contentType: true } });
      if (!asset) throw new MediaNotReadyError();
      if (asset.contentType !== 'video/mp4') throw new InvalidReelMediaError();
      const post = await db.post.create({
        data: {
          authorId,
          kind: 'REEL',
          caption: input.caption ?? null,
          durationMs: input.durationMs,
          audioTrack: input.audioTrack ?? null,
          ...(scheduledAt ? { status: 'SCHEDULED', scheduledAt } : {}),
        },
        select: { id: true, authorId: true, createdAt: true, durationMs: true, audioTrack: true, status: true, scheduledAt: true },
      });
      await db.postMedia.create({ data: { postId: post.id, mediaId: input.mediaId, ordinal: 0 } });
      if (allTags.length) await db.postTag.createMany({ data: allTags.map((tag) => ({ postId: post.id, tag })) });
      if (extracted.mentions.length) await db.postMention.createMany({ data: extracted.mentions.map((username) => ({ postId: post.id, username })) });
      await db.postMutation.create({ data: { authorId, postId: post.id, action: 'PUBLISH_REEL', idempotencyKey: input.idempotencyKey } });
      await db.outboxEvent.create({
        data: scheduledAt
          ? { topic: 'content.post.scheduled.v1', aggregateId: post.id, payload: { postId: post.id, authorId, scheduledAt: scheduledAt.toISOString(), mediaIds: [input.mediaId], idempotencyKey: input.idempotencyKey } }
          : { topic: 'content.reel.published.v1', aggregateId: post.id, payload: { reelId: post.id, authorId, mediaId: input.mediaId, durationMs: input.durationMs, tags: allTags, idempotencyKey: input.idempotencyKey } },
      });
      return post;
    });
    if (this.redis && !scheduledAt) {
      await this.redis.command(['ZINCRBY', 'explore:trending:posts', '1', created.id]).catch(() => undefined);
      for (const tag of allTags) await this.redis.command(['ZINCRBY', 'explore:trending:hashtags', '1', tag]).catch(() => undefined);
    }
    return created;
  }

  async listReels(cursor: string | undefined, limit: number): Promise<ReelPage> {
    const key = cursor ? decodeCursor(cursor) : undefined;
    const rows = await this.prisma.post.findMany({
      where: { kind: 'REEL', status: 'PUBLISHED', ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: limit + 1,
      select: { id: true, authorId: true, caption: true, location: true, durationMs: true, audioTrack: true, createdAt: true, media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } } },
    });
    const page = rows.slice(0, limit); const last = page.at(-1);
    return {
      items: page.map((r) => ({ id: r.id, authorId: r.authorId, kind: 'REEL', caption: r.caption, location: r.location, durationMs: r.durationMs, audioTrack: r.audioTrack, createdAt: r.createdAt, media: r.media.map((m) => ({ ...m.media, altText: m.altText })) })),
      ...(rows.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}),
    };
  }

  async recordReelView(viewerId: string, input: ReelViewInput): Promise<void> {
    await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      if (await db.postMutation.findUnique({ where: { authorId_idempotencyKey: { authorId: viewerId, idempotencyKey: input.idempotencyKey } } })) return;
      await db.postMutation.create({ data: { authorId: viewerId, postId: input.reelId, action: 'VIEW_REEL', idempotencyKey: input.idempotencyKey } });
      await db.outboxEvent.create({ data: { topic: 'content.reel.viewed.v1', aggregateId: input.reelId, payload: { reelId: input.reelId, viewerId, watchDurationMs: input.watchDurationMs, idempotencyKey: input.idempotencyKey } } });
    });
    if (this.redis) await this.redis.command(['ZINCRBY', 'explore:trending:posts', '1', input.reelId]).catch(() => undefined);
  }

  async listByHashtag(tag: string, cursor: string | undefined, limit: number): Promise<PostPage> {
    const key = cursor ? decodeCursor(cursor) : undefined;
    const rows = await this.prisma.post.findMany({
      where: { status: 'PUBLISHED', tags: { some: { tag: tag.toLowerCase() } }, ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: limit + 1,
      select: { id: true, authorId: true, caption: true, location: true, createdAt: true, media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } } },
    });
    const page = rows.slice(0, limit); const last = page.at(-1);
    return {
      items: page.map((r) => ({ ...r, media: r.media.map((m) => ({ ...m.media, altText: m.altText })) })),
      ...(rows.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}),
    };
  }

  async listTrendingHashtags(limit: number): Promise<TrendingHashtag[]> {
    if (this.redis?.commandList) {
      const raw = await this.redis.commandList(['ZREVRANGE', 'explore:trending:hashtags', '0', String(limit - 1), 'WITHSCORES']).catch(() => []);
      if (raw.length >= 2) {
        const result: TrendingHashtag[] = [];
        for (let i = 0; i + 1 < raw.length; i += 2) {
          const tag = raw[i];
          const score = Number(raw[i + 1]);
          if (tag && Number.isFinite(score)) result.push({ tag, score });
        }
        if (result.length > 0) return result;
      }
    }
    const grouped = await this.prisma.postTag.groupBy({ by: ['tag'], _count: { postId: true }, orderBy: { _count: { postId: 'desc' } }, take: limit });
    return grouped.map((g) => ({ tag: g.tag, score: g._count.postId }));
  }

  async listExplore(viewerId: string, topic: string | undefined, cursor: string | undefined, limit: number): Promise<PostPage> {
    if (topic) return this.listByHashtag(topic, cursor, limit);
    const key = cursor ? decodeCursor(cursor) : undefined;
    const rows = await this.prisma.post.findMany({
      where: { status: 'PUBLISHED', ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: Math.min(limit * 3 + 1, 120),
      select: { id: true, authorId: true, caption: true, location: true, createdAt: true, media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } } },
    });
    const mapped = rows.map((r) => ({ ...r, media: r.media.map((m) => ({ ...m.media, altText: m.altText })) }));
    const filtered = this.seenFilter ? await this.seenFilter.filterUnseen(viewerId, mapped).catch(() => mapped) : mapped;
    const page = filtered.slice(0, limit); const last = page.at(-1);
    return { items: page, ...(filtered.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}) };
  }

  async markSeen(viewerId: string, postIds: string[]): Promise<void> {
    if (this.seenFilter) await this.seenFilter.markSeen(viewerId, postIds);
  }
}
