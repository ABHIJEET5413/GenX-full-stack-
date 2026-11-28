import type { PrismaClient } from './generated/prisma/index.js';

export type ExploreTrendingType = 'all' | 'photos' | 'videos';
export type ExploreTrendingWindow = 'day' | 'week';
export type MediaUrlSigner = { createDownload(objectKey: string): string };

export type ExploreTrendingMediaItem = {
  url?: string;
  contentType: string;
  altText: string | null;
};

export type ExploreTrendingItem = {
  id: string;
  authorId?: string;
  caption: string | null;
  createdAt: Date;
  mediaType: 'IMAGE' | 'VIDEO' | 'TEXT';
  thumbnailUrl: string | null;
  isMulti: boolean;
  likeCount: number;
  commentCount: number;
  saveCount: number;
  score: number;
  media: ExploreTrendingMediaItem[];
};

export type ExploreTrendingPage = {
  items: ExploreTrendingItem[];
  nextCursor?: string;
};

export type ExploreTrendingQuery = {
  type: ExploreTrendingType;
  window: ExploreTrendingWindow;
  limit: number;
  cursor?: string | undefined;
  isAnonymous?: boolean | undefined;
};

type RawMediaEntry = {
  objectKey: string;
  contentType: string;
  altText: string | null;
};

type CachedTrendingRow = {
  id: string;
  authorId: string;
  caption: string | null;
  createdAt: Date;
  likeCount: number;
  commentCount: number;
  saveCount: number;
  score: number;
  mediaItems: RawMediaEntry[];
};

type TrendingCursor = {
  score: number;
  createdAt: string;
  id: string;
};

type TrendingTableRefs = {
  postTbl: string;
  postMediaTbl: string;
  mediaTbl: string;
  postLikeTbl: string;
  commentTbl: string;
  postSaveTbl: string;
  userTbl: string | null;
  profileTbl: string | null;
  blockTbl: string | null;
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_ROW_LIMIT = 360;

export const encodeTrendingCursor = (score: number, createdAt: Date, id: string): string =>
  Buffer.from(JSON.stringify([score, createdAt.toISOString(), id])).toString('base64url');

export const decodeTrendingCursor = (cursor: string): { score: number; createdAt: Date; id: string } => {
  try {
    const parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[];
    if (!Array.isArray(parsed) || parsed.length !== 3) throw new Error();
    const [score, ts, id] = parsed;
    if (typeof score !== 'number' || !Number.isFinite(score) || typeof ts !== 'string' || typeof id !== 'string') throw new Error();
    const createdAt = new Date(ts);
    if (Number.isNaN(createdAt.valueOf())) throw new Error();
    return { score, createdAt, id };
  } catch {
    throw new Error('INVALID_CURSOR');
  }
};

export const computeTrendingScore = (likes: number, comments: number, saves: number, ageHours: number): number =>
  (likes * 1 + comments * 3 + saves * 3) / Math.pow(Math.max(0, ageHours) + 2, 1.5);

async function resolveTrendingTables(prisma: PrismaClient): Promise<TrendingTableRefs> {
  type RegRow = Record<string, string | null>;
  const rows = await prisma.$queryRawUnsafe<RegRow[]>(
    `SELECT
       COALESCE(CASE WHEN to_regclass('content."Post"') IS NOT NULL THEN 'content."Post"' END,
                CASE WHEN to_regclass('public."Post"') IS NOT NULL THEN 'public."Post"' END) AS post_tbl,
       COALESCE(CASE WHEN to_regclass('content."PostMedia"') IS NOT NULL THEN 'content."PostMedia"' END,
                CASE WHEN to_regclass('public."PostMedia"') IS NOT NULL THEN 'public."PostMedia"' END) AS post_media_tbl,
       COALESCE(CASE WHEN to_regclass('content."MediaAsset"') IS NOT NULL THEN 'content."MediaAsset"' END,
                CASE WHEN to_regclass('public."MediaAsset"') IS NOT NULL THEN 'public."MediaAsset"' END) AS media_tbl,
       COALESCE(CASE WHEN to_regclass('content."PostLike"') IS NOT NULL THEN 'content."PostLike"' END,
                CASE WHEN to_regclass('public."PostLike"') IS NOT NULL THEN 'public."PostLike"' END) AS post_like_tbl,
       COALESCE(CASE WHEN to_regclass('content."Comment"') IS NOT NULL THEN 'content."Comment"' END,
                CASE WHEN to_regclass('public."Comment"') IS NOT NULL THEN 'public."Comment"' END) AS comment_tbl,
       COALESCE(CASE WHEN to_regclass('content."PostSave"') IS NOT NULL THEN 'content."PostSave"' END,
                CASE WHEN to_regclass('public."PostSave"') IS NOT NULL THEN 'public."PostSave"' END) AS post_save_tbl,
       COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
                CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS user_tbl,
       COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS profile_tbl,
       COALESCE(CASE WHEN to_regclass('users."Block"') IS NOT NULL THEN 'users."Block"' END,
                CASE WHEN to_regclass('public."Block"') IS NOT NULL THEN 'public."Block"' END) AS block_tbl`
  );
  const row = rows[0];
  if (!row?.post_tbl || !row.post_media_tbl || !row.media_tbl || !row.post_like_tbl || !row.comment_tbl || !row.post_save_tbl) {
    throw new Error('EXPLORE_TABLES_UNAVAILABLE');
  }
  return {
    postTbl: row.post_tbl,
    postMediaTbl: row.post_media_tbl,
    mediaTbl: row.media_tbl,
    postLikeTbl: row.post_like_tbl,
    commentTbl: row.comment_tbl,
    postSaveTbl: row.post_save_tbl,
    userTbl: row.user_tbl ?? null,
    profileTbl: row.profile_tbl ?? null,
    blockTbl: row.block_tbl ?? null,
  };
}

const parseMediaItems = (raw: unknown): RawMediaEntry[] => {
  if (!Array.isArray(raw)) return [];
  const out: RawMediaEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if (typeof rec.objectKey === 'string' && typeof rec.contentType === 'string') {
      out.push({ objectKey: rec.objectKey, contentType: rec.contentType, altText: typeof rec.altText === 'string' ? rec.altText : null });
    }
  }
  return out;
};

const presentRow = (
  row: CachedTrendingRow,
  type: ExploreTrendingType,
  signer: MediaUrlSigner | undefined,
  isAnonymous: boolean,
): ExploreTrendingItem => {
  const preferred =
    type === 'videos'
      ? (row.mediaItems.find((m) => m.contentType.startsWith('video/')) ?? row.mediaItems[0])
      : type === 'photos'
        ? (row.mediaItems.find((m) => m.contentType.startsWith('image/')) ?? row.mediaItems[0])
        : row.mediaItems[0];
  const mediaType: 'IMAGE' | 'VIDEO' | 'TEXT' = !preferred
    ? 'TEXT'
    : preferred.contentType.startsWith('video/')
      ? 'VIDEO'
      : 'IMAGE';
  const thumbnailUrl = preferred && signer ? signer.createDownload(preferred.objectKey) : null;
  const base: ExploreTrendingItem = {
    id: row.id,
    caption: row.caption,
    createdAt: row.createdAt,
    mediaType,
    thumbnailUrl,
    isMulti: row.mediaItems.length > 1,
    likeCount: row.likeCount,
    commentCount: row.commentCount,
    saveCount: row.saveCount,
    score: row.score,
    media: row.mediaItems.map((m) => ({
      contentType: m.contentType,
      altText: m.altText,
      ...(signer ? { url: signer.createDownload(m.objectKey) } : {}),
    })),
  };
  return isAnonymous ? base : { ...base, authorId: row.authorId };
};

/** Computes viral Explore rankings with 5-minute TTL caching and per-viewer exclusions. */
export class ExploreTrendingService {
  private readonly cache = new Map<string, { expiresAt: number; rows: CachedTrendingRow[] }>();
  private tablesPromise: Promise<TrendingTableRefs> | null = null;

  constructor(
    private readonly prisma: PrismaClient,
    private readonly now: () => number = () => Date.now(),
  ) {}

  invalidateCache(): void {
    this.cache.clear();
  }

  private getTables(): Promise<TrendingTableRefs> {
    if (!this.tablesPromise) {
      this.tablesPromise = resolveTrendingTables(this.prisma).catch((err) => {
        this.tablesPromise = null;
        throw err;
      });
    }
    return this.tablesPromise;
  }

  private async loadBlockedAuthors(tables: TrendingTableRefs, viewerId: string): Promise<Set<string>> {
    if (!tables.blockTbl || !UUID_RE.test(viewerId)) return new Set();
    const rows = await this.prisma.$queryRawUnsafe<Array<{ blockedId: string }>>(
      `SELECT CASE WHEN "sourceUserId"::text = $1 THEN "targetUserId"::text ELSE "sourceUserId"::text END AS "blockedId"
       FROM ${tables.blockTbl}
       WHERE "sourceUserId"::text = $1 OR "targetUserId"::text = $1`,
      viewerId
    );
    return new Set(rows.map((r) => r.blockedId));
  }

  private async fetchTrendingRows(
    type: ExploreTrendingType,
    window: ExploreTrendingWindow,
    cursor: TrendingCursor | undefined,
    rowLimit: number,
  ): Promise<CachedTrendingRow[]> {
    const tables = await this.getTables();
    const windowDays = window === 'day' ? 1 : 7;
    const userJoin = tables.userTbl ? `JOIN ${tables.userTbl} u ON u."id" = p."authorId" AND u."accountType" = 'NORMAL'` : '';
    const profileJoin = tables.profileTbl ? `LEFT JOIN ${tables.profileTbl} prof ON prof."userId" = p."authorId"` : '';
    const publicProfileCond = tables.profileTbl ? `AND COALESCE(prof."isPrivate", false) = false` : '';
    const mediaFilter =
      type === 'photos'
        ? `AND EXISTS (SELECT 1 FROM ${tables.postMediaTbl} pmf JOIN ${tables.mediaTbl} maf ON maf."id" = pmf."mediaId" WHERE pmf."postId" = p."id" AND maf."status" = 'READY' AND maf."contentType" LIKE 'image/%')`
        : type === 'videos'
          ? `AND EXISTS (SELECT 1 FROM ${tables.postMediaTbl} pmf JOIN ${tables.mediaTbl} maf ON maf."id" = pmf."mediaId" WHERE pmf."postId" = p."id" AND maf."status" = 'READY' AND maf."contentType" LIKE 'video/%')`
          : '';
    const params: unknown[] = [windowDays, rowLimit];
    const cursorCond = cursor
      ? `WHERE (score < $3::double precision OR (score = $3::double precision AND ("createdAt" < $4::timestamptz OR ("createdAt" = $4::timestamptz AND id < $5))))`
      : '';
    if (cursor) {
      params.push(cursor.score, new Date(cursor.createdAt), cursor.id);
    }

    type SqlRow = {
      id: string;
      authorId: string;
      caption: string | null;
      createdAt: Date;
      likeCount: number;
      commentCount: number;
      saveCount: number;
      score: number;
      mediaItems: unknown;
    };
    const sql = `
      WITH post_metrics AS (
        SELECT
          p."id"::text AS id,
          p."authorId"::text AS "authorId",
          p."caption",
          p."createdAt",
          COALESCE(lc.cnt, 0)::int AS "likeCount",
          COALESCE(cc.cnt, 0)::int AS "commentCount",
          COALESCE(sc.cnt, 0)::int AS "saveCount",
          ((COALESCE(lc.cnt, 0)::double precision * 1.0 +
            COALESCE(cc.cnt, 0)::double precision * 3.0 +
            COALESCE(sc.cnt, 0)::double precision * 3.0)
            / POWER(GREATEST(0.0, EXTRACT(EPOCH FROM (NOW() - p."createdAt")) / 3600.0) + 2.0, 1.5))::double precision AS score,
          COALESCE((
            SELECT jsonb_agg(
              jsonb_build_object('objectKey', ma."objectKey", 'contentType', ma."contentType", 'altText', pm."altText")
              ORDER BY pm."ordinal" ASC
            )
            FROM ${tables.postMediaTbl} pm
            JOIN ${tables.mediaTbl} ma ON ma."id" = pm."mediaId"
            WHERE pm."postId" = p."id" AND ma."status" = 'READY'
          ), '[]'::jsonb) AS "mediaItems"
        FROM ${tables.postTbl} p
        ${userJoin}
        ${profileJoin}
        LEFT JOIN (SELECT "postId", COUNT(*)::int AS cnt FROM ${tables.postLikeTbl} GROUP BY "postId") lc ON lc."postId" = p."id"
        LEFT JOIN (SELECT "postId", COUNT(*)::int AS cnt FROM ${tables.commentTbl} GROUP BY "postId") cc ON cc."postId" = p."id"
        LEFT JOIN (SELECT "postId", COUNT(*)::int AS cnt FROM ${tables.postSaveTbl} GROUP BY "postId") sc ON sc."postId" = p."id"
        WHERE p."kind" = 'POST'
          AND p."status" = 'PUBLISHED'
          AND (p."scheduledAt" IS NULL OR p."scheduledAt" <= NOW())
          AND p."createdAt" >= NOW() - ($1::int * INTERVAL '1 day')
          ${publicProfileCond}
          ${mediaFilter}
      )
      SELECT id, "authorId", caption, "createdAt", "likeCount", "commentCount", "saveCount", score, "mediaItems"
      FROM post_metrics
      ${cursorCond}
      ORDER BY score DESC, "createdAt" DESC, id DESC
      LIMIT $2
    `;
    const rows = await this.prisma.$queryRawUnsafe<SqlRow[]>(sql, ...params);
    return rows.map((row) => ({
      id: row.id,
      authorId: row.authorId,
      caption: row.caption,
      createdAt: new Date(row.createdAt),
      likeCount: Number(row.likeCount),
      commentCount: Number(row.commentCount),
      saveCount: Number(row.saveCount),
      score: Number(row.score),
      mediaItems: parseMediaItems(row.mediaItems),
    }));
  }

  async listTrending(
    viewerId: string,
    query: ExploreTrendingQuery,
    signer?: MediaUrlSigner,
  ): Promise<ExploreTrendingPage> {
    const decoded = query.cursor ? decodeTrendingCursor(query.cursor) : undefined;
    const cacheKey = `${query.type}:${query.window}`;
    const currentMs = this.now();
    let cached = this.cache.get(cacheKey);
    if (!cached || cached.expiresAt <= currentMs) {
      const freshRows = await this.fetchTrendingRows(query.type, query.window, undefined, CACHE_ROW_LIMIT);
      cached = { expiresAt: currentMs + CACHE_TTL_MS, rows: freshRows };
      this.cache.set(cacheKey, cached);
    }

    const tables = await this.getTables();
    const blocked = await this.loadBlockedAuthors(tables, viewerId);
    const matchesViewer = (row: CachedTrendingRow): boolean => row.authorId !== viewerId && !blocked.has(row.authorId);
    const matchesCursor = (row: CachedTrendingRow): boolean => {
      if (!decoded) return true;
      if (row.score < decoded.score) return true;
      if (row.score > decoded.score) return false;
      const rowMs = row.createdAt.valueOf();
      const curMs = decoded.createdAt.valueOf();
      return rowMs < curMs || (rowMs === curMs && row.id < decoded.id);
    };

    let filtered = cached.rows.filter((row) => matchesViewer(row) && matchesCursor(row));
    let hasMoreFromDb = false;

    if (filtered.length <= query.limit && cached.rows.length >= CACHE_ROW_LIMIT) {
      const deepCursor: TrendingCursor | undefined = decoded
        ? { score: decoded.score, createdAt: decoded.createdAt.toISOString(), id: decoded.id }
        : undefined;
      const direct = await this.fetchTrendingRows(query.type, query.window, deepCursor, query.limit * 2 + 1);
      filtered = direct.filter(matchesViewer);
      hasMoreFromDb = direct.length >= query.limit * 2 + 1;
    }

    const pageRows = filtered.slice(0, query.limit);
    const hasMore = filtered.length > query.limit || hasMoreFromDb;
    const last = pageRows.at(-1);
    return {
      items: pageRows.map((row) => presentRow(row, query.type, signer, query.isAnonymous ?? false)),
      ...(hasMore && last ? { nextCursor: encodeTrendingCursor(last.score, last.createdAt, last.id) } : {}),
    };
  }
}
