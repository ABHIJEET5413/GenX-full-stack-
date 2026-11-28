import type { z } from 'zod';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import type { createStorySchema } from '@genx/shared-types';
import { IdempotencyConflictError, MediaNotReadyError } from './repository.js';
import type { RedisCommandClient } from './redis-feed-cache.js';
import { PrismaStoryInteractionRepository, StoryForbiddenError, StoryNotFoundError, type StoryInteractionRepository } from './story-interactions.js';

export type CreateStory = z.infer<typeof createStorySchema>;
export type StoryAudience = 'PUBLIC' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'CUSTOM';
export type StoryRecord = { id: string; authorId: string; audience: string; expiresAt: Date; createdAt: Date };
export type StoryMediaItem = { mediaId: string; objectKey: string; contentType: string };
export type StoryPollSummary = { id: string; question: string; options: string[]; counts: number[]; myVote: number | null };
export type StoryQuestionSummary = { id: string; prompt: string; answerCount: number };
export type StoryDetail = StoryRecord & {
  media: StoryMediaItem[]; viewCount: number; reactionCount: number; replyCount: number;
  polls: StoryPollSummary[]; questions: StoryQuestionSummary[];
};
export type StoryPage = { items: StoryDetail[]; nextCursor?: string };
export type StoryViewEntry = { viewerId: string; viewedAt: Date };
export type StoryViewPage = { items: StoryViewEntry[]; nextCursor?: string };
export type StoryViewerContext = {
  viewerId: string; followingIds: Set<string>; closeFriendOfIds: Set<string>; blockedIds: Set<string>;
};

export interface StoryViewCounter {
  record(storyId: string, viewerId: string): Promise<void>;
  count(storyId: string): Promise<number | null>;
}

export class RedisHyperLogLogViewCounter implements StoryViewCounter {
  constructor(private readonly client: RedisCommandClient) {}
  async record(storyId: string, viewerId: string): Promise<void> {
    await this.client.command(['PFADD', `story:views:hll:${storyId}`, viewerId]);
  }
  async count(storyId: string): Promise<number | null> {
    const raw = await this.client.command(['PFCOUNT', `story:views:hll:${storyId}`]);
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) ? parsed : null;
  }
}

export const canViewStory = (
  story: { authorId: string; audience: string; customMemberIds?: string[]; authorIsPrivate?: boolean },
  ctx: StoryViewerContext,
): boolean => {
  if (ctx.blockedIds.has(story.authorId)) return false;
  if (story.authorId === ctx.viewerId) return true;
  if (story.audience === 'PUBLIC') return story.authorIsPrivate ? ctx.followingIds.has(story.authorId) : true;
  if (story.audience === 'FOLLOWERS') return ctx.followingIds.has(story.authorId);
  if (story.audience === 'CLOSE_FRIENDS') return ctx.closeFriendOfIds.has(story.authorId);
  if (story.audience === 'CUSTOM') return (story.customMemberIds ?? []).includes(ctx.viewerId);
  return false;
};

export interface StoryRepository extends Partial<StoryInteractionRepository> {
  create(authorId: string, input: CreateStory): Promise<StoryRecord>;
  listFeed?(ctx: StoryViewerContext, cursor: string | undefined, limit: number): Promise<StoryPage>;
  getStory?(storyId: string, ctx: StoryViewerContext): Promise<StoryDetail | null>;
  recordView?(storyId: string, viewerId: string, idempotencyKey: string): Promise<{ viewCount: number }>;
  listViews?(authorId: string, storyId: string, cursor: string | undefined, limit: number): Promise<StoryViewPage>;
}

const decodeCursor = (cursor: string): { ts: Date; id: string } => {
  try {
    const [tsRaw, id] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[];
    if (typeof tsRaw !== 'string' || typeof id !== 'string') throw new Error();
    const ts = new Date(tsRaw);
    if (Number.isNaN(ts.valueOf())) throw new Error();
    return { ts, id };
  } catch { throw new Error('INVALID_CURSOR'); }
};

export class PrismaStoryRepository implements StoryRepository {
  private readonly interactions: PrismaStoryInteractionRepository;
  constructor(private readonly prisma: PrismaClient, private readonly viewCounter?: StoryViewCounter, private readonly now: () => Date = () => new Date()) {
    this.interactions = new PrismaStoryInteractionRepository(prisma, now);
  }
  async create(authorId: string, input: CreateStory): Promise<StoryRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.storyOperation.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey: input.idempotencyKey } }, select: { storyId: true, action: true } });
      if (prior?.action === 'CREATE') return database.story.findUniqueOrThrow({ where: { id: prior.storyId }, select: { id: true, authorId: true, audience: true, expiresAt: true, createdAt: true } });
      if (prior) throw new IdempotencyConflictError();
      const assets = await database.mediaAsset.findMany({ where: { id: { in: input.mediaIds }, ownerId: authorId, status: 'READY' }, select: { id: true } });
      if (assets.length !== input.mediaIds.length) throw new MediaNotReadyError();
      const story = await database.story.create({ data: { authorId, audience: input.audience, expiresAt: input.expiresAt ?? new Date(this.now().getTime() + 24 * 60 * 60 * 1_000), media: { createMany: { data: input.mediaIds.map((mediaId, ordinal) => ({ mediaId, ordinal })) } }, ...(input.audience === 'CUSTOM' ? { audienceMembers: { createMany: { data: [...new Set(input.audienceUserIds ?? [])].map((userId) => ({ userId })) } } } : {}) }, select: { id: true, authorId: true, audience: true, expiresAt: true, createdAt: true } });
      await database.storyOperation.create({ data: { authorId, idempotencyKey: input.idempotencyKey, storyId: story.id, action: 'CREATE' } });
      await database.outboxEvent.create({ data: { topic: 'content.story.created.v1', aggregateId: story.id, payload: { storyId: story.id, authorId, audience: story.audience, expiresAt: story.expiresAt.toISOString(), mediaIds: input.mediaIds, idempotencyKey: input.idempotencyKey } } });
      return story;
    });
  }
  private async hydrateStoryPrivacyAndViewerCtx(
    ctx: StoryViewerContext,
    authorIds: string[],
  ): Promise<{ ctx: StoryViewerContext; privateAuthors: Set<string> }> {
    const unique = [...new Set(authorIds)];
    if (unique.length === 0) return { ctx, privateAuthors: new Set() };
    const refs = await this.prisma.$queryRawUnsafe<Array<{ profileTbl: string | null; relTbl: string | null; blockTbl: string | null; prefTbl: string | null }>>(
      `SELECT
         COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                  CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS "profileTbl",
         COALESCE(CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"' END,
                  CASE WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END) AS "relTbl",
         COALESCE(CASE WHEN to_regclass('users."Block"') IS NOT NULL THEN 'users."Block"' END,
                  CASE WHEN to_regclass('public."Block"') IS NOT NULL THEN 'public."Block"' END) AS "blockTbl",
         COALESCE(CASE WHEN to_regclass('users."RelationshipPreference"') IS NOT NULL THEN 'users."RelationshipPreference"' END,
                  CASE WHEN to_regclass('public."RelationshipPreference"') IS NOT NULL THEN 'public."RelationshipPreference"' END) AS "prefTbl"`,
    ).catch(() => []);
    const r = refs[0];
    if (!r) return { ctx, privateAuthors: new Set() };

    const followingIds = new Set(ctx.followingIds);
    const blockedIds = new Set(ctx.blockedIds);
    const closeFriendOfIds = new Set(ctx.closeFriendOfIds);
    const privateAuthors = new Set<string>();

    if (r.profileTbl) {
      const pRows = await this.prisma.$queryRawUnsafe<Array<{ userId: string }>>(
        `SELECT "userId"::text AS "userId" FROM ${r.profileTbl} WHERE "userId"::text = ANY($1::text[]) AND "isPrivate" = true`,
        unique,
      ).catch(() => []);
      for (const row of pRows) privateAuthors.add(row.userId);
    }
    if (r.relTbl) {
      const relRows = await this.prisma.$queryRawUnsafe<Array<{ targetUserId: string }>>(
        `SELECT "targetUserId"::text AS "targetUserId" FROM ${r.relTbl} WHERE "sourceUserId"::text = $1 AND "targetUserId"::text = ANY($2::text[]) AND status = 'FOLLOWING'`,
        ctx.viewerId,
        unique,
      ).catch(() => []);
      for (const row of relRows) followingIds.add(row.targetUserId);
    }
    if (r.blockTbl) {
      const blockRows = await this.prisma.$queryRawUnsafe<Array<{ otherId: string }>>(
        `SELECT CASE WHEN "sourceUserId"::text = $1 THEN "targetUserId"::text ELSE "sourceUserId"::text END AS "otherId"
         FROM ${r.blockTbl}
         WHERE ("sourceUserId"::text = $1 AND "targetUserId"::text = ANY($2::text[]))
            OR ("targetUserId"::text = $1 AND "sourceUserId"::text = ANY($2::text[]))`,
        ctx.viewerId,
        unique,
      ).catch(() => []);
      for (const row of blockRows) blockedIds.add(row.otherId);
    }
    if (r.prefTbl) {
      const cfRows = await this.prisma.$queryRawUnsafe<Array<{ sourceUserId: string }>>(
        `SELECT "sourceUserId"::text AS "sourceUserId" FROM ${r.prefTbl} WHERE "targetUserId"::text = $1 AND "sourceUserId"::text = ANY($2::text[]) AND preference = 'CLOSE_FRIEND'`,
        ctx.viewerId,
        unique,
      ).catch(() => []);
      for (const row of cfRows) closeFriendOfIds.add(row.sourceUserId);
    }

    return {
      ctx: { viewerId: ctx.viewerId, followingIds, blockedIds, closeFriendOfIds },
      privateAuthors,
    };
  }

  async listFeed(ctx: StoryViewerContext, cursor: string | undefined, limit: number): Promise<StoryPage> {
    const key = cursor ? decodeCursor(cursor) : undefined;
    const rows = await this.prisma.story.findMany({
      where: { deletedAt: null, expiresAt: { gt: this.now() }, ...(key ? { OR: [{ createdAt: { lt: key.ts } }, { createdAt: key.ts, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: Math.min(limit * 3 + 1, 150),
      include: {
        media: { orderBy: { ordinal: 'asc' }, select: { mediaId: true, media: { select: { objectKey: true, contentType: true } } } },
        audienceMembers: { select: { userId: true } },
        polls: { include: { votes: { select: { userId: true, optionIndex: true } } } },
        questions: { include: { _count: { select: { answers: true } } } },
        _count: { select: { viewers: true, reactions: true, replies: true } },
      },
    });
    const hydrated = await this.hydrateStoryPrivacyAndViewerCtx(ctx, rows.map((r) => r.authorId));
    const allowed = rows.filter((row) =>
      canViewStory(
        {
          authorId: row.authorId,
          audience: row.audience,
          customMemberIds: row.audienceMembers.map((m) => m.userId),
          authorIsPrivate: hydrated.privateAuthors.has(row.authorId),
        },
        hydrated.ctx,
      ),
    );
    const page = allowed.slice(0, limit); const last = page.at(-1);
    const items = await Promise.all(page.map((row) => this.toDetail(row, ctx.viewerId)));
    return { items, ...(allowed.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}) };
  }
  async getStory(storyId: string, ctx: StoryViewerContext): Promise<StoryDetail | null> {
    const row = await this.prisma.story.findFirst({
      where: { id: storyId, deletedAt: null },
      include: {
        media: { orderBy: { ordinal: 'asc' }, select: { mediaId: true, media: { select: { objectKey: true, contentType: true } } } },
        audienceMembers: { select: { userId: true } },
        highlights: { select: { highlightId: true } },
        polls: { include: { votes: { select: { userId: true, optionIndex: true } } } },
        questions: { include: { _count: { select: { answers: true } } } },
        _count: { select: { viewers: true, reactions: true, replies: true } },
      },
    });
    if (!row) return null;
    if (row.expiresAt <= this.now() && row.highlights.length === 0) return null;
    const hydrated = await this.hydrateStoryPrivacyAndViewerCtx(ctx, [row.authorId]);
    if (
      !canViewStory(
        {
          authorId: row.authorId,
          audience: row.audience,
          customMemberIds: row.audienceMembers.map((m) => m.userId),
          authorIsPrivate: hydrated.privateAuthors.has(row.authorId),
        },
        hydrated.ctx,
      )
    ) throw new StoryForbiddenError();
    return this.toDetail(row, ctx.viewerId);
  }
  async recordView(storyId: string, viewerId: string, idempotencyKey: string): Promise<{ viewCount: number }> {
    const result = await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.storyOperation.findUnique({ where: { authorId_idempotencyKey: { authorId: viewerId, idempotencyKey } } });
      const story = await db.story.findFirst({ where: { id: storyId, deletedAt: null, expiresAt: { gt: this.now() } }, select: { id: true, authorId: true } });
      if (!story) throw new StoryNotFoundError();
      if (!prior) {
        await db.storyView.upsert({ where: { storyId_viewerId: { storyId, viewerId } }, create: { storyId, viewerId }, update: {} });
        await db.storyOperation.create({ data: { authorId: viewerId, idempotencyKey, storyId, action: 'VIEW' } });
        await db.outboxEvent.create({ data: { topic: 'content.story.viewed.v1', aggregateId: storyId, payload: { storyId, authorId: story.authorId, viewerId, idempotencyKey } } });
      }
      const dbCount = await db.storyView.count({ where: { storyId } });
      return { dbCount };
    });
    if (this.viewCounter) {
      await this.viewCounter.record(storyId, viewerId).catch(() => undefined);
      const hllCount = await this.viewCounter.count(storyId).catch(() => null);
      if (hllCount !== null) return { viewCount: Math.max(hllCount, result.dbCount) };
    }
    return { viewCount: result.dbCount };
  }
  async listViews(authorId: string, storyId: string, cursor: string | undefined, limit: number): Promise<StoryViewPage> {
    const story = await this.prisma.story.findFirst({ where: { id: storyId, deletedAt: null }, select: { authorId: true } });
    if (!story) throw new StoryNotFoundError();
    if (story.authorId !== authorId) throw new StoryForbiddenError();
    const key = cursor ? decodeCursor(cursor) : undefined;
    const rows = await this.prisma.storyView.findMany({
      where: { storyId, ...(key ? { OR: [{ viewedAt: { lt: key.ts } }, { viewedAt: key.ts, viewerId: { lt: key.id } }] } : {}) },
      orderBy: [{ viewedAt: 'desc' }, { viewerId: 'desc' }], take: limit + 1, select: { viewerId: true, viewedAt: true },
    });
    const items = rows.slice(0, limit); const last = items.at(-1);
    return { items, ...(rows.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.viewedAt.toISOString(), last.viewerId])).toString('base64url') } : {}) };
  }
  react = (userId: string, input: Parameters<StoryInteractionRepository['react']>[1]) => this.interactions.react(userId, input);
  reply = (senderId: string, input: Parameters<StoryInteractionRepository['reply']>[1]) => this.interactions.reply(senderId, input);
  createPoll = (authorId: string, input: Parameters<StoryInteractionRepository['createPoll']>[1]) => this.interactions.createPoll(authorId, input);
  votePoll = (userId: string, input: Parameters<StoryInteractionRepository['votePoll']>[1]) => this.interactions.votePoll(userId, input);
  createQuestion = (authorId: string, input: Parameters<StoryInteractionRepository['createQuestion']>[1]) => this.interactions.createQuestion(authorId, input);
  answerQuestion = (responderId: string, input: Parameters<StoryInteractionRepository['answerQuestion']>[1]) => this.interactions.answerQuestion(responderId, input);
  createHighlight = (ownerId: string, input: Parameters<StoryInteractionRepository['createHighlight']>[1]) => this.interactions.createHighlight(ownerId, input);
  listHighlights = (ownerId: string, cursor: string | undefined, limit: number) => this.interactions.listHighlights(ownerId, cursor, limit);
  addHighlightItem = (ownerId: string, highlightId: string, storyId: string, idempotencyKey: string) => this.interactions.addHighlightItem(ownerId, highlightId, storyId, idempotencyKey);

  private async toDetail(row: {
    id: string; authorId: string; audience: string; expiresAt: Date; createdAt: Date;
    media: Array<{ mediaId: string; media: { objectKey: string; contentType: string } }>;
    polls: Array<{ id: string; question: string; options: unknown; votes: Array<{ userId: string; optionIndex: number }> }>;
    questions: Array<{ id: string; prompt: string; _count: { answers: number } }>;
    _count: { viewers: number; reactions: number; replies: number };
  }, viewerId: string): Promise<StoryDetail> {
    const hll = this.viewCounter ? await this.viewCounter.count(row.id).catch(() => null) : null;
    return {
      id: row.id, authorId: row.authorId, audience: row.audience, expiresAt: row.expiresAt, createdAt: row.createdAt,
      media: row.media.map((m) => ({ mediaId: m.mediaId, objectKey: m.media.objectKey, contentType: m.media.contentType })),
      viewCount: hll !== null ? Math.max(hll, row._count.viewers) : row._count.viewers,
      reactionCount: row._count.reactions, replyCount: row._count.replies,
      polls: row.polls.map((p) => {
        const opts = Array.isArray(p.options) ? (p.options as string[]) : [];
        return { id: p.id, question: p.question, options: opts, counts: opts.map((_, i) => p.votes.filter((v) => v.optionIndex === i).length), myVote: p.votes.find((v) => v.userId === viewerId)?.optionIndex ?? null };
      }),
      questions: row.questions.map((q) => ({ id: q.id, prompt: q.prompt, answerCount: q._count.answers })),
    };
  }
}
