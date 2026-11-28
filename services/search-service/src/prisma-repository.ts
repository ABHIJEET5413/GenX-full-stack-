import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { buildCursorPage, decodeCursor } from '@genx/cursor';
import type { MeilisearchClient } from './meilisearch.js';
import {
  parseSearchTerm,
  resolveDomainTables,
  searchDomainHashtags,
  searchDomainPosts,
  searchDomainUsers,
  type DomainTableRefs,
  type MediaUrlResolver,
} from './postgres-search.js';
import type {
  SearchAutocompleteResult,
  SearchDoc,
  SearchDocType,
  SearchHashtagResult,
  SearchPage,
  SearchPostResult,
  SearchQueryType,
  SearchRepository,
  SearchUserResult,
  SearchViewerContext,
  UpsertSearchDoc,
} from './repository.js';

type SearchCursor = { score: number; id: string };

const typesForQuery = (type: SearchQueryType): SearchDocType[] | undefined => {
  if (type === 'USERS') return ['USER'];
  if (type === 'HASHTAGS') return ['HASHTAG'];
  if (type === 'POSTS') return ['POST', 'REEL'];
  return undefined;
};

const toSearchDocs = (
  users: SearchUserResult[],
  hashtags: SearchHashtagResult[],
  posts: SearchPostResult[],
): SearchDoc[] => {
  const out: SearchDoc[] = [];
  for (const user of users) {
    out.push({
      id: `user-${user.id}`,
      entityId: user.id,
      type: 'USER',
      title: `@${user.username}`,
      subtitle: user.name,
      tags: [],
      score: user.fuzzyMatch ? 5 : 20,
      createdAt: new Date(0),
    });
  }
  for (const tag of hashtags) {
    out.push({
      id: `tag-${tag.tag}`,
      entityId: tag.tag,
      type: 'HASHTAG',
      title: `#${tag.tag}`,
      subtitle: `${tag.postCount} ${tag.postCount === 1 ? 'post' : 'posts'}`,
      tags: [tag.tag],
      score: tag.postCount,
      createdAt: new Date(0),
    });
  }
  for (const post of posts) {
    out.push({
      id: `post-${post.id}`,
      entityId: post.id,
      type: post.kind,
      title: post.caption ?? (post.tags[0] ? `#${post.tags[0]}` : 'GenX Post'),
      subtitle: `@${post.author.username ?? post.author.name}`,
      tags: post.tags,
      score: 10,
      createdAt: new Date(post.createdAt),
    });
  }
  return out;
};

export class PrismaSearchRepository implements SearchRepository {
  private lastLagMs = 0;
  private domainTables: DomainTableRefs | null | undefined = undefined;

  constructor(
    private readonly prisma: PrismaClient,
    private readonly meili?: MeilisearchClient,
    private readonly now: () => Date = () => new Date(),
    private readonly mediaUrls?: MediaUrlResolver,
  ) {}

  latestLagMs(): number { return this.lastLagMs; }

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  private async getDomainTables(): Promise<DomainTableRefs | null> {
    if (this.domainTables !== undefined) return this.domainTables;
    const refs = await resolveDomainTables(this.prisma);
    if (refs) this.domainTables = refs;
    return refs;
  }

  async autocomplete(
    query: string,
    type: SearchQueryType,
    limit: number,
    viewer: SearchViewerContext = {},
  ): Promise<SearchDoc[]> {
    const detailed = await this.autocompleteDetailed(query, type, limit, viewer);
    return detailed.items;
  }

  async autocompleteDetailed(
    query: string,
    type: SearchQueryType,
    limit: number,
    viewer: SearchViewerContext = {},
  ): Promise<SearchAutocompleteResult> {
    const parsed = parseSearchTerm(query);
    if (parsed.tooShort) {
      return { query: parsed.raw, users: [], hashtags: [], items: [] };
    }

    const refs = await this.getDomainTables();
    if (refs) {
      const wantUsers = !viewer.isAnonymous && (type === 'ALL' || type === 'USERS');
      const wantHashtags = type === 'ALL' || type === 'HASHTAGS';
      const [usersRes, hashtagsRes] = await Promise.all([
        wantUsers
          ? searchDomainUsers(this.prisma, refs, parsed, viewer, undefined, Math.min(limit, 5), this.mediaUrls)
          : Promise.resolve({ items: [] as SearchUserResult[], nextCursor: null }),
        wantHashtags
          ? searchDomainHashtags(this.prisma, refs, parsed, viewer, undefined, Math.min(limit, 3))
          : Promise.resolve({ items: [] as SearchHashtagResult[], nextCursor: null }),
      ]);
      return {
        query: parsed.raw,
        users: usersRes.items,
        hashtags: hashtagsRes.items,
        items: toSearchDocs(usersRes.items, hashtagsRes.items, []),
      };
    }

    if (this.meili) {
      const hits = await this.meili.search(parsed.stripped, type, limit).catch(() => null);
      if (hits) return { query: parsed.raw, users: [], hashtags: [], items: hits };
    }

    const allowed = typesForQuery(type);
    const rows = await this.prisma.searchDocument.findMany({
      where: {
        ...(allowed ? { type: { in: allowed } } : {}),
        ...(viewer.isAnonymous ? { type: { not: 'USER' } } : {}),
        OR: [
          { title: { startsWith: parsed.stripped, mode: 'insensitive' } },
          { title: { startsWith: `@${parsed.stripped}`, mode: 'insensitive' } },
          { title: { startsWith: `#${parsed.stripped}`, mode: 'insensitive' } },
          { title: { contains: parsed.stripped, mode: 'insensitive' } },
          { subtitle: { contains: parsed.stripped, mode: 'insensitive' } },
          { tags: { has: parsed.lowerTerm } },
        ],
      },
      orderBy: [{ score: 'desc' }, { updatedAt: 'desc' }, { id: 'desc' }],
      take: limit,
    });
    const docs = rows.map((r) => ({ ...r, type: r.type as SearchDocType }));
    return { query: parsed.raw, users: [], hashtags: [], items: docs };
  }

  async search(
    query: string,
    type: SearchQueryType,
    cursor: string | undefined,
    limit: number,
    viewer: SearchViewerContext = {},
  ): Promise<SearchPage> {
    const parsed = parseSearchTerm(query);
    if (parsed.tooShort) {
      return { query: parsed.raw, type, users: [], hashtags: [], posts: [], items: [], nextCursor: null };
    }

    if (viewer.isAnonymous && type === 'USERS') {
      return {
        query: parsed.raw,
        type,
        users: [],
        hashtags: [],
        posts: [],
        items: [],
        nextCursor: null,
        message: 'Complete your account to search people',
      };
    }

    const refs = await this.getDomainTables();
    if (refs) {
      if (type === 'USERS') {
        const res = await searchDomainUsers(this.prisma, refs, parsed, viewer, cursor, limit, this.mediaUrls);
        return { query: parsed.raw, type, users: res.items, hashtags: [], posts: [], items: toSearchDocs(res.items, [], []), nextCursor: res.nextCursor };
      }
      if (type === 'HASHTAGS') {
        const res = await searchDomainHashtags(this.prisma, refs, parsed, viewer, cursor, limit);
        return { query: parsed.raw, type, users: [], hashtags: res.items, posts: [], items: toSearchDocs([], res.items, []), nextCursor: res.nextCursor };
      }
      if (type === 'POSTS') {
        const res = await searchDomainPosts(this.prisma, refs, parsed, viewer, cursor, limit, this.mediaUrls);
        return { query: parsed.raw, type, users: [], hashtags: [], posts: res.items, items: toSearchDocs([], [], res.items), nextCursor: res.nextCursor };
      }

      if (cursor) {
        const postRes = await searchDomainPosts(this.prisma, refs, parsed, viewer, cursor, limit, this.mediaUrls);
        return { query: parsed.raw, type, users: [], hashtags: [], posts: postRes.items, items: toSearchDocs([], [], postRes.items), nextCursor: postRes.nextCursor };
      }

      const [userRes, tagRes, postRes] = await Promise.all([
        viewer.isAnonymous
          ? Promise.resolve({ items: [] as SearchUserResult[], nextCursor: null })
          : searchDomainUsers(this.prisma, refs, parsed, viewer, undefined, Math.min(limit, 8), this.mediaUrls),
        searchDomainHashtags(this.prisma, refs, parsed, viewer, undefined, Math.min(limit, 8)),
        searchDomainPosts(this.prisma, refs, parsed, viewer, undefined, limit, this.mediaUrls),
      ]);

      return {
        query: parsed.raw,
        type,
        users: userRes.items,
        hashtags: tagRes.items,
        posts: postRes.items,
        items: toSearchDocs(userRes.items, tagRes.items, postRes.items),
        nextCursor: postRes.nextCursor,
      };
    }

    if (!cursor && this.meili) {
      const hits = await this.meili.search(parsed.stripped, type, limit + 1).catch(() => null);
      if (hits) {
        const page = buildCursorPage(hits, limit, (d) => ({ score: d.score, id: d.id }));
        return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
      }
    }
    const key = cursor ? decodeCursor<SearchCursor>(cursor) : undefined;
    const allowed = typesForQuery(type);
    const rows = await this.prisma.searchDocument.findMany({
      where: {
        ...(allowed ? { type: { in: allowed } } : {}),
        ...(viewer.isAnonymous ? { type: { not: 'USER' } } : {}),
        OR: [
          { title: { contains: parsed.stripped, mode: 'insensitive' } },
          { subtitle: { contains: parsed.stripped, mode: 'insensitive' } },
          { tags: { has: parsed.lowerTerm } },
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
