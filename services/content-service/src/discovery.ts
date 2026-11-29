import type { z } from 'zod';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import type { createReelSchema, reelViewSchema } from '@genx/shared-types';
import { IdempotencyConflictError, MediaNotReadyError, type PostPage, type PostSummary } from './repository.js';
import type { RedisCommandClient } from './redis-feed-cache.js';
import {
  ExploreTrendingService,
  type ExploreTrendingPage,
  type ExploreTrendingQuery,
  type MediaUrlSigner,
} from './explore-trending.js';

export type CreateReel = z.infer<typeof createReelSchema>;
export type ReelViewInput = z.infer<typeof reelViewSchema>;
export type ReelSummary = PostSummary & { kind: 'REEL'; durationMs: number | null; audioTrack: string | null };
export type ReelPage = { items: ReelSummary[]; nextCursor?: string };
export type TrendingHashtag = { tag: string; score: number };
export class InvalidReelMediaError extends Error { constructor() { super('Reels only support MP4 video files'); } }
export type { ExploreTrendingItem, ExploreTrendingPage, ExploreTrendingQuery } from './explore-trending.js';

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

export interface DiscoveryRepository {
  createReel(authorId: string, input: CreateReel): Promise<{ id: string; authorId: string; createdAt: Date; durationMs: number | null; audioTrack: string | null; status?: string; scheduledAt?: Date | null }>;
  listReels(cursor: string | undefined, limit: number, viewerId?: string): Promise<ReelPage>;
  recordReelView(viewerId: string, input: ReelViewInput): Promise<void>;
  listByHashtag(tag: string, cursor: string | undefined, limit: number, viewerId?: string): Promise<PostPage>;
  listTrendingHashtags(limit: number): Promise<TrendingHashtag[]>;
  listExplore(viewerId: string, topic: string | undefined, cursor: string | undefined, limit: number): Promise<PostPage>;
  listExploreTrending?(viewerId: string, query: ExploreTrendingQuery, signer?: MediaUrlSigner): Promise<ExploreTrendingPage>;
  invalidateTrendingCache?(): void;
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

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const resolveDiscoveryRefs = async (
  prisma: PrismaClient,
): Promise<{ profileTbl: string | null; relTbl: string | null; blockTbl: string | null }> => {
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, string | null>>>(
    `SELECT
       COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS profile_tbl,
       COALESCE(CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"' END,
                CASE WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END) AS rel_tbl,
       COALESCE(CASE WHEN to_regclass('users."Block"') IS NOT NULL THEN 'users."Block"' END,
                CASE WHEN to_regclass('public."Block"') IS NOT NULL THEN 'public."Block"' END) AS block_tbl`,
  );
  const r = rows[0] ?? {};
  return { profileTbl: r.profile_tbl ?? null, relTbl: r.rel_tbl ?? null, blockTbl: r.block_tbl ?? null };
};

export class PrismaDiscoveryRepository implements DiscoveryRepository {
  private readonly trending: ExploreTrendingService;

  constructor(
    private readonly prisma: PrismaClient,
    private readonly redis?: RedisCommandClient | null,
  ) {
    this.trending = new ExploreTrendingService(prisma);
  }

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
      const refs = await resolveDiscoveryRefs(this.prisma).catch(() => ({ profileTbl: null, relTbl: null, blockTbl: null }));
      let isPrivateAuthor = false;
      if (refs.profileTbl) {
        const prof = await this.prisma.$queryRawUnsafe<Array<{ isPrivate: boolean }>>(
          `SELECT "isPrivate" FROM ${refs.profileTbl} WHERE "userId" = $1::uuid LIMIT 1`,
          authorId,
        ).catch(() => []);
        isPrivateAuthor = Boolean(prof[0]?.isPrivate);
      }
      if (!isPrivateAuthor) {
        await this.redis.command(['ZINCRBY', 'explore:trending:posts', '1', created.id]).catch(() => undefined);
        for (const tag of allTags) await this.redis.command(['ZINCRBY', 'explore:trending:hashtags', '1', tag]).catch(() => undefined);
      }
    }
    return created;
  }

  private async visibilityWhereSql(viewerId: string | undefined, requirePublicOnly: boolean): Promise<{ joins: string; cond: string; params: unknown[] }> {
    const refs = await resolveDiscoveryRefs(this.prisma);
    const validViewer = viewerId && UUID_RE.test(viewerId) ? viewerId : null;
    const joins = refs.profileTbl ? `LEFT JOIN ${refs.profileTbl} prof ON prof."userId" = p."authorId"` : '';
    const blockCond = refs.blockTbl && validViewer
      ? `AND NOT EXISTS (SELECT 1 FROM ${refs.blockTbl} b WHERE (b."sourceUserId" = $1::uuid AND b."targetUserId" = p."authorId") OR (b."sourceUserId" = p."authorId" AND b."targetUserId" = $1::uuid))`
      : '';
    const privCond = !refs.profileTbl
      ? ''
      : requirePublicOnly
        ? `AND COALESCE(prof."isPrivate", false) = false`
        : `AND (
             COALESCE(prof."isPrivate", false) = false
             OR ($1::uuid IS NOT NULL AND p."authorId" = $1::uuid)
             ${refs.relTbl ? `OR ($1::uuid IS NOT NULL AND EXISTS (SELECT 1 FROM ${refs.relTbl} rel WHERE rel."sourceUserId" = $1::uuid AND rel."targetUserId" = p."authorId" AND rel.status = 'FOLLOWING'))` : ''}
           )`;
    return { joins, cond: `${blockCond} ${privCond}`, params: [validViewer] };
  }

  async listReels(cursor: string | undefined, limit: number, viewerId?: string): Promise<ReelPage> {
    const key = cursor ? decodeCursor(cursor) : undefined;
    const vis = await this.visibilityWhereSql(viewerId, false);
    const params: unknown[] = [...vis.params, limit + 1];
    const cursorSql = key ? `AND (p."createdAt" < $3 OR (p."createdAt" = $3 AND p.id::text < $4))` : '';
    if (key) params.push(key.createdAt, key.id);
    const matchedIds = await this.prisma.$queryRawUnsafe<Array<{ id: string }>>(
      `SELECT p.id::text AS id
       FROM content."Post" p
       ${vis.joins}
       WHERE p.kind = 'REEL' AND p.status = 'PUBLISHED'
         ${vis.cond}
         ${cursorSql}
       ORDER BY p."createdAt" DESC, p.id DESC
       LIMIT $2`,
      ...params,
    );
    const sliceIds = matchedIds.slice(0, limit).map((r) => r.id);
    if (sliceIds.length === 0) return { items: [] };
    const rows = await this.prisma.post.findMany({
      where: { id: { in: sliceIds } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        authorId: true,
        caption: true,
        location: true,
        durationMs: true,
        audioTrack: true,
        likeCount: true,
        commentCount: true,
        hideLikeCount: true,
        commentsDisabled: true,
        createdAt: true,
        media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } },
      },
    });
    const validViewer = viewerId && UUID_RE.test(viewerId) ? viewerId : null;
    const [likes, saves] = validViewer
      ? await Promise.all([
          this.prisma.postLike.findMany({ where: { userId: validViewer, postId: { in: sliceIds } }, select: { postId: true } }),
          this.prisma.postSave.findMany({ where: { userId: validViewer, postId: { in: sliceIds } }, select: { postId: true } }),
        ])
      : [[], []];
    const likedSet = new Set(likes.map((l) => l.postId));
    const savedSet = new Set(saves.map((s) => s.postId));
    const last = rows.at(-1);
    return {
      items: rows.map((r) => ({
        id: r.id,
        authorId: r.authorId,
        kind: 'REEL',
        caption: r.caption,
        location: r.location,
        durationMs: r.durationMs,
        audioTrack: r.audioTrack,
        likeCount: r.likeCount,
        commentCount: r.commentCount,
        hideLikeCount: r.hideLikeCount,
        commentsDisabled: r.commentsDisabled,
        isLikedByMe: likedSet.has(r.id),
        isSavedByMe: savedSet.has(r.id),
        createdAt: r.createdAt,
        media: r.media.map((m) => ({ ...m.media, altText: m.altText })),
      })),
      ...(matchedIds.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}),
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

  async listByHashtag(tag: string, cursor: string | undefined, limit: number, viewerId?: string): Promise<PostPage> {
    const key = cursor ? decodeCursor(cursor) : undefined;
    const vis = await this.visibilityWhereSql(viewerId, false);
    const params: unknown[] = [...vis.params, tag.toLowerCase(), limit + 1];
    const cursorSql = key ? `AND (p."createdAt" < $4 OR (p."createdAt" = $4 AND p.id::text < $5))` : '';
    if (key) params.push(key.createdAt, key.id);
    const matchedIds = await this.prisma.$queryRawUnsafe<Array<{ id: string }>>(
      `SELECT p.id::text AS id
       FROM content."Post" p
       ${vis.joins}
       WHERE p.status = 'PUBLISHED'
         AND EXISTS (SELECT 1 FROM content."PostTag" pt WHERE pt."postId" = p.id AND lower(pt.tag) = $2)
         ${vis.cond}
         ${cursorSql}
       ORDER BY p."createdAt" DESC, p.id DESC
       LIMIT $3`,
      ...params,
    );
    const sliceIds = matchedIds.slice(0, limit).map((r) => r.id);
    if (sliceIds.length === 0) return { items: [] };
    const rows = await this.prisma.post.findMany({
      where: { id: { in: sliceIds } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: { id: true, authorId: true, caption: true, location: true, createdAt: true, media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } } },
    });
    const last = rows.at(-1);
    return {
      items: rows.map((r) => ({ ...r, media: r.media.map((m) => ({ ...m.media, altText: m.altText })) })),
      ...(matchedIds.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}),
    };
  }

  async listTrendingHashtags(limit: number): Promise<TrendingHashtag[]> {
    const refs = await resolveDiscoveryRefs(this.prisma);
    if (refs.profileTbl) {
      const rows = await this.prisma.$queryRawUnsafe<Array<{ tag: string; score: number }>>(
        `SELECT lower(pt.tag) AS tag, COUNT(*)::int AS score
         FROM content."PostTag" pt
         INNER JOIN content."Post" p ON p.id = pt."postId" AND p.status = 'PUBLISHED'
         LEFT JOIN ${refs.profileTbl} prof ON prof."userId" = p."authorId"
         WHERE COALESCE(prof."isPrivate", false) = false
         GROUP BY lower(pt.tag)
         ORDER BY score DESC, tag ASC
         LIMIT $1`,
        limit,
      );
      return rows.map((r) => ({ tag: r.tag, score: Number(r.score ?? 0) }));
    }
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
    if (topic) return this.listByHashtag(topic, cursor, limit, viewerId);
    const key = cursor ? decodeCursor(cursor) : undefined;
    const vis = await this.visibilityWhereSql(viewerId, true);
    const params: unknown[] = [...vis.params, Math.min(limit + 1, 100)];
    const cursorSql = key ? `AND (p."createdAt" < $3 OR (p."createdAt" = $3 AND p.id::text < $4))` : '';
    if (key) params.push(key.createdAt, key.id);
    const matchedIds = await this.prisma.$queryRawUnsafe<Array<{ id: string }>>(
      `SELECT p.id::text AS id
       FROM content."Post" p
       ${vis.joins}
       WHERE p.kind = 'POST'
         AND p.status = 'PUBLISHED'
         AND ($1::uuid IS NULL OR p."authorId" <> $1::uuid)
         AND (p."scheduledAt" IS NULL OR p."scheduledAt" <= NOW())
         ${vis.cond}
         ${cursorSql}
       ORDER BY p."createdAt" DESC, p.id DESC
       LIMIT $2`,
      ...params,
    );
    const sliceIds = matchedIds.slice(0, limit).map((r) => r.id);
    if (sliceIds.length === 0) return { items: [] };
    const rows = await this.prisma.post.findMany({
      where: { id: { in: sliceIds } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: { id: true, authorId: true, caption: true, location: true, createdAt: true, media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } } },
    });
    const last = rows.at(-1);
    return {
      items: rows.map((r) => ({ ...r, media: r.media.map((m) => ({ ...m.media, altText: m.altText })) })),
      ...(matchedIds.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}),
    };
  }

  async listExploreTrending(viewerId: string, query: ExploreTrendingQuery, signer?: MediaUrlSigner): Promise<ExploreTrendingPage> {
    return this.trending.listTrending(viewerId, query, signer);
  }

  invalidateTrendingCache(): void {
    this.trending.invalidateCache();
  }
}
