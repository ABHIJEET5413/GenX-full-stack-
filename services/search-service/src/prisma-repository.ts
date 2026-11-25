import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { buildCursorPage, decodeCursor } from '@genx/cursor';
import type { MeilisearchClient } from './meilisearch.js';
import type { SearchDoc, SearchDocType, SearchPage, SearchQueryType, SearchRepository, UpsertSearchDoc } from './repository.js';

type SearchCursor = { score: number; id: string };

const typesForQuery = (type: SearchQueryType): SearchDocType[] | undefined => {
  if (type === 'USERS') return ['USER'];
  if (type === 'HASHTAGS') return ['HASHTAG'];
  if (type === 'POSTS') return ['POST', 'REEL'];
  return undefined;
};

export class PrismaSearchRepository implements SearchRepository {
  private lastLagMs = 0;

  constructor(
    private readonly prisma: PrismaClient,
    private readonly meili?: MeilisearchClient,
    private readonly now: () => Date = () => new Date(),
  ) {}

  latestLagMs(): number { return this.lastLagMs; }

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  async autocomplete(query: string, type: SearchQueryType, limit: number): Promise<SearchDoc[]> {
    if (this.meili) {
      const hits = await this.meili.search(query, type, limit).catch(() => null);
      if (hits) return hits;
    }
    const allowed = typesForQuery(type);
    const normalized = query.trim().toLowerCase();
    const rows = await this.prisma.searchDocument.findMany({
      where: {
        ...(allowed ? { type: { in: allowed } } : {}),
        OR: [
          { title: { startsWith: query.trim(), mode: 'insensitive' } },
          { title: { contains: query.trim(), mode: 'insensitive' } },
          { subtitle: { contains: query.trim(), mode: 'insensitive' } },
          { tags: { has: normalized } },
        ],
      },
      orderBy: [{ score: 'desc' }, { updatedAt: 'desc' }, { id: 'desc' }],
      take: limit,
    });
    return rows.map((r) => ({ ...r, type: r.type as SearchDocType }));
  }

  async search(query: string, type: SearchQueryType, cursor: string | undefined, limit: number): Promise<SearchPage> {
    if (!cursor && this.meili) {
      const hits = await this.meili.search(query, type, limit + 1).catch(() => null);
      if (hits) {
        const page = buildCursorPage(hits, limit, (d) => ({ score: d.score, id: d.id }));
        return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
      }
    }
    const key = cursor ? decodeCursor<SearchCursor>(cursor) : undefined;
    const allowed = typesForQuery(type);
    const normalized = query.trim().toLowerCase();
    const rows = await this.prisma.searchDocument.findMany({
      where: {
        ...(allowed ? { type: { in: allowed } } : {}),
        OR: [
          { title: { contains: query.trim(), mode: 'insensitive' } },
          { subtitle: { contains: query.trim(), mode: 'insensitive' } },
          { tags: { has: normalized } },
        ],
        ...(key ? { OR: [{ score: { lt: key.score } }, { score: key.score, id: { lt: key.id } }] } : {}),
      },
      orderBy: [{ score: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });
    const docs = rows.map((r) => ({ ...r, type: r.type as SearchDocType }));
    const page = buildCursorPage(docs, limit, (d) => ({ score: d.score, id: d.id }));
    return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
  }

  async upsert(doc: UpsertSearchDoc): Promise<{ lagMs: number }> {
    const id = randomUUID();
    const saved = await this.prisma.searchDocument.upsert({
      where: { type_entityId: { type: doc.type, entityId: doc.entityId } },
      create: { id, entityId: doc.entityId, type: doc.type, title: doc.title, subtitle: doc.subtitle ?? null, tags: doc.tags ?? [], score: doc.score ?? 0 },
      update: { title: doc.title, subtitle: doc.subtitle ?? null, tags: doc.tags ?? [], ...(doc.score !== undefined ? { score: doc.score } : {}) },
      select: { id: true },
    });
    const lagMs = doc.sourceCreatedAt ? Math.max(0, this.now().getTime() - doc.sourceCreatedAt.getTime()) : 0;
    this.lastLagMs = lagMs;
    if (this.meili) await this.meili.upsertDocuments([{ ...doc, id: saved.id }]).catch(() => undefined);
    return { lagMs };
  }

  async recordEventLag(eventId: string, lagMs: number): Promise<boolean> {
    const existing = await this.prisma.searchEventOperation.findUnique({ where: { eventId }, select: { eventId: true } });
    if (existing) return false;
    await this.prisma.searchEventOperation.create({ data: { eventId, lagMs } });
    this.lastLagMs = lagMs;
    return true;
  }
}
