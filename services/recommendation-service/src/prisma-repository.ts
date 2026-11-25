import { randomUUID } from 'node:crypto';
import { buildCursorPage, decodeCursor, type CursorPage } from '@genx/cursor';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import { rankCandidates, type RankedRecommendation } from './ranker.js';
import type {
  BioLink,
  BioProfileView,
  CreatorInsightsView,
  RecommendationRepository,
  SubscriptionView,
  TipView,
} from './repository.js';

type DateIdCursor = { createdAt: string; id: string };

export class PrismaRecommendationRepository implements RecommendationRepository {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly rerankEnabled = true,
  ) {}

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  async recommend(
    userId: string,
    surface: 'HOME' | 'EXPLORE' | 'REELS',
    experimentKey: string,
    cursor: string | undefined,
    limit: number,
  ): Promise<CursorPage<RankedRecommendation>> {
    const key = cursor ? decodeCursor<DateIdCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;

    const rows = await this.prisma.recommendationCandidate.findMany({
      where: {
        surface,
        ...(key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });

    const page = buildCursorPage(rows, limit, (r) => ({ createdAt: r.createdAt.toISOString(), id: r.id }));
    const nowMs = Date.now();
    const ranked = rankCandidates(
      page.items.map((r) => ({
        id: r.id,
        authorId: r.authorId,
        title: r.title,
        tags: r.tags,
        engagement: r.engagement,
        ageHours: Math.max(0, (nowMs - r.createdAt.getTime()) / 3_600_000),
      })),
      { userId, experimentKey, rerankEnabled: this.rerankEnabled },
    );

    return { items: ranked, nextCursor: page.nextCursor };
  }

  async upsertBio(
    userId: string,
    input: { headline: string; links: BioLink[]; idempotencyKey: string },
  ): Promise<BioProfileView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.creatorOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const existing = await db.creatorBioProfile.findUniqueOrThrow({ where: { userId } });
        return { userId: existing.userId, headline: existing.headline, links: existing.links as BioLink[], updatedAt: existing.updatedAt.toISOString() };
      }
      const saved = await db.creatorBioProfile.upsert({
        where: { userId },
        create: { userId, headline: input.headline, links: input.links as Prisma.InputJsonValue },
        update: { headline: input.headline, links: input.links as Prisma.InputJsonValue },
      });
      await db.creatorOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, resourceId: userId, action: 'UPSERT_BIO' } });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'creator.bio.updated.v1',
          payload: { userId, linkCount: input.links.length, idempotencyKey: input.idempotencyKey } as Prisma.InputJsonValue,
        },
      });
      return { userId: saved.userId, headline: saved.headline, links: saved.links as BioLink[], updatedAt: saved.updatedAt.toISOString() };
    });
  }

  async getBio(userId: string): Promise<BioProfileView> {
    const profile = await this.prisma.creatorBioProfile.findUnique({ where: { userId } });
    if (!profile) {
      return { userId, headline: '', links: [], updatedAt: new Date(0).toISOString() };
    }
    return { userId: profile.userId, headline: profile.headline, links: profile.links as BioLink[], updatedAt: profile.updatedAt.toISOString() };
  }

  async getInsights(userId: string): Promise<CreatorInsightsView> {
    const [subsCount, tipsAgg, bio] = await Promise.all([
      this.prisma.creatorSubscription.count({ where: { creatorId: userId } }),
      this.prisma.creatorTip.aggregate({ where: { creatorId: userId }, _count: true, _sum: { amountCents: true } }),
      this.prisma.creatorBioProfile.findUnique({ where: { userId } }),
    ]);
    const links = Array.isArray(bio?.links) ? (bio.links as BioLink[]) : [];
    return {
      userId,
      subscribersCount: subsCount,
      tipsCount: tipsAgg._count,
      totalTipsCents: tipsAgg._sum.amountCents ?? 0,
      bioLinksCount: links.length,
    };
  }

  async subscribe(
    userId: string,
    input: { creatorId: string; tier: 'SUPPORTER' | 'PRO'; testMode: true; idempotencyKey: string },
  ): Promise<SubscriptionView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.creatorOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const sub = await db.creatorSubscription.findUniqueOrThrow({ where: { id: prior.resourceId } });
        return { ...sub, tier: sub.tier as 'SUPPORTER' | 'PRO', createdAt: sub.createdAt.toISOString() };
      }
      const sub = await db.creatorSubscription.upsert({
        where: { subscriberId_creatorId: { subscriberId: userId, creatorId: input.creatorId } },
        create: { id: randomUUID(), subscriberId: userId, creatorId: input.creatorId, tier: input.tier, testMode: true },
        update: { tier: input.tier },
      });
      await db.creatorOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, resourceId: sub.id, action: 'SUBSCRIBE' } });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'creator.subscription.created.v1',
          payload: { subscriptionId: sub.id, subscriberId: userId, creatorId: input.creatorId, tier: input.tier, testMode: true, idempotencyKey: input.idempotencyKey } as Prisma.InputJsonValue,
        },
      });
      return { ...sub, tier: sub.tier as 'SUPPORTER' | 'PRO', createdAt: sub.createdAt.toISOString() };
    });
  }

  async sendTip(
    userId: string,
    input: { creatorId: string; amountCents: number; currency: string; note?: string | undefined; testMode: true; idempotencyKey: string },
  ): Promise<TipView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.creatorOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const tip = await db.creatorTip.findUniqueOrThrow({ where: { id: prior.resourceId } });
        return { ...tip, createdAt: tip.createdAt.toISOString() };
      }
      const id = randomUUID();
      const tip = await db.creatorTip.create({
        data: { id, senderId: userId, creatorId: input.creatorId, amountCents: input.amountCents, currency: input.currency, note: input.note ?? null, testMode: true },
      });
      await db.creatorOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, resourceId: id, action: 'SEND_TIP' } });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'creator.tip.sent.v1',
          payload: { tipId: id, senderId: userId, creatorId: input.creatorId, amountCents: input.amountCents, currency: input.currency, testMode: true, idempotencyKey: input.idempotencyKey } as Prisma.InputJsonValue,
        },
      });
      return { ...tip, createdAt: tip.createdAt.toISOString() };
    });
  }
}
