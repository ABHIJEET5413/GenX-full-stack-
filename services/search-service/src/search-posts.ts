import type { PrismaClient } from './generated/prisma/index.js';
import type { SearchPostResult, SearchViewerContext } from './repository.js';
import {
  decodeSectionCursor,
  encodeSectionCursor,
  postVisibilityPredicate,
  signMediaIfPresent,
  toViewerUuid,
  type DomainTableRefs,
  type MediaUrlResolver,
  type ParsedSearchTerm,
} from './search-helpers.js';

type PostCursor = { rank: number; createdAt: string; id: string };

const isPostCursor = (v: unknown): v is PostCursor =>
  Boolean(
    v &&
    typeof v === 'object' &&
    typeof (v as PostCursor).rank === 'number' &&
    typeof (v as PostCursor).createdAt === 'string' &&
    typeof (v as PostCursor).id === 'string',
  );

type PostRow = {
  id: string;
  kind: string;
  caption: string | null;
  createdAt: Date;
  authorId: string;
  authorUsername: string | null;
  authorName: string | null;
  tags: string[] | null;
  thumbnailObjectKey: string | null;
  thumbnailType: string | null;
  matchRank: number;
};

export async function searchDomainPosts(
  prisma: PrismaClient,
  refs: DomainTableRefs,
  term: ParsedSearchTerm,
  viewer: SearchViewerContext,
  cursor: string | undefined,
  limit: number,
  signer: MediaUrlResolver | undefined,
): Promise<{ items: SearchPostResult[]; nextCursor: string | null }> {
  if (term.tooShort) return { items: [], nextCursor: null };
  const viewerUuid = toViewerUuid(viewer.viewerId);
  const isAnon = Boolean(viewer.isAnonymous);
  const decoded = cursor ? decodeSectionCursor(cursor, isPostCursor) : undefined;

  const mapPostRow = (row: PostRow, fuzzyMatch = false): SearchPostResult => ({
    id: row.id,
    kind: row.kind === 'REEL' ? 'REEL' : 'POST',
    caption: row.caption,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    tags: Array.isArray(row.tags) ? row.tags : [],
    thumbnailUrl: signMediaIfPresent(signer, row.thumbnailObjectKey),
    thumbnailType: row.thumbnailType ?? null,
    author: isAnon
      ? { name: 'GenX user' }
      : {
          id: row.authorId,
          ...(row.authorUsername ? { username: row.authorUsername } : {}),
          name: row.authorName || row.authorUsername || 'GenX user',
        },
    ...(fuzzyMatch ? { fuzzyMatch: true } : {}),
  });

  const baseSelect = `
    WITH candidate_posts AS (
      SELECT
        p."id"::text AS id,
        p."kind",
        p."caption",
        p."createdAt",
        p."authorId"::text AS "authorId",
        u."username" AS "authorUsername",
        COALESCE(NULLIF(BTRIM(u."name"), ''), pr."displayName", u."username") AS "authorName",
        ARRAY(SELECT pt."tag" FROM ${refs.postTagTbl} pt WHERE pt."postId" = p."id" ORDER BY pt."tag" ASC) AS tags,
        thumb."objectKey" AS "thumbnailObjectKey",
        thumb."contentType" AS "thumbnailType",
        CASE
          WHEN EXISTS (SELECT 1 FROM ${refs.postTagTbl} pt WHERE pt."postId" = p."id" AND lower(pt."tag") = $1) THEN 0
          WHEN lower(coalesce(p."caption", '')) LIKE $2 ESCAPE '\\'
            OR EXISTS (SELECT 1 FROM ${refs.postTagTbl} pt WHERE pt."postId" = p."id" AND lower(pt."tag") LIKE $2 ESCAPE '\\') THEN 1
          ELSE 2
        END AS "matchRank"
      FROM ${refs.postTbl} p
      LEFT JOIN ${refs.userTbl} u ON u."id" = p."authorId"
      LEFT JOIN ${refs.profileTbl} pr ON pr."userId" = p."authorId"
      LEFT JOIN LATERAL (
        SELECT ma."objectKey", ma."contentType"
        FROM ${refs.postMediaTbl} pm
        INNER JOIN ${refs.mediaTbl} ma ON ma."id" = pm."mediaId"
        WHERE pm."postId" = p."id"
        ORDER BY pm."ordinal" ASC
        LIMIT 1
      ) thumb ON true
      WHERE (u."accountType" IS NULL OR u."accountType"::text = 'NORMAL')
        AND ${postVisibilityPredicate(refs, 5, 6)}
        AND (
          lower(coalesce(p."caption", '')) LIKE $4 ESCAPE '\\'
          OR lower(coalesce(p."caption", '')) LIKE $3 ESCAPE '\\'
          OR EXISTS (
            SELECT 1 FROM ${refs.postTagTbl} pt WHERE pt."postId" = p."id" AND lower(pt."tag") LIKE $3 ESCAPE '\\'
          )
        )
    )
  `;

  const rows = decoded
    ? await prisma.$queryRawUnsafe<PostRow[]>(
        `${baseSelect}
         SELECT * FROM candidate_posts
         WHERE "matchRank" > $7
            OR ("matchRank" = $7 AND ("createdAt" < $8::timestamptz OR ("createdAt" = $8::timestamptz AND id < $9)))
         ORDER BY "matchRank" ASC, "createdAt" DESC, id DESC
         LIMIT $10`,
        term.lowerTerm,
        term.prefixEsc,
        term.containsEsc,
        term.rawContainsEsc,
        viewerUuid,
        isAnon,
        decoded.rank,
        decoded.createdAt,
        decoded.id,
        limit + 1,
      )
    : await prisma.$queryRawUnsafe<PostRow[]>(
        `${baseSelect}
         SELECT * FROM candidate_posts
         ORDER BY "matchRank" ASC, "createdAt" DESC, id DESC
         LIMIT $7`,
        term.lowerTerm,
        term.prefixEsc,
        term.containsEsc,
        term.rawContainsEsc,
        viewerUuid,
        isAnon,
        limit + 1,
      );

  if (!decoded && rows.length === 0 && refs.trgmNs) {
    const trgm = refs.trgmNs;
    type FuzzyPostRow = Omit<PostRow, 'matchRank'>;
    const fuzzyRows = await prisma.$queryRawUnsafe<FuzzyPostRow[]>(
      `SELECT
         p."id"::text AS id,
         p."kind",
         p."caption",
         p."createdAt",
         p."authorId"::text AS "authorId",
         u."username" AS "authorUsername",
         COALESCE(NULLIF(BTRIM(u."name"), ''), pr."displayName", u."username") AS "authorName",
         ARRAY(SELECT pt."tag" FROM ${refs.postTagTbl} pt WHERE pt."postId" = p."id" ORDER BY pt."tag" ASC) AS tags,
         thumb."objectKey" AS "thumbnailObjectKey",
         thumb."contentType" AS "thumbnailType"
       FROM ${refs.postTbl} p
       LEFT JOIN ${refs.userTbl} u ON u."id" = p."authorId"
       LEFT JOIN ${refs.profileTbl} pr ON pr."userId" = p."authorId"
       LEFT JOIN LATERAL (
         SELECT ma."objectKey", ma."contentType"
         FROM ${refs.postMediaTbl} pm
         INNER JOIN ${refs.mediaTbl} ma ON ma."id" = pm."mediaId"
         WHERE pm."postId" = p."id"
         ORDER BY pm."ordinal" ASC
         LIMIT 1
       ) thumb ON true
       WHERE (u."accountType" IS NULL OR u."accountType"::text = 'NORMAL')
         AND ${postVisibilityPredicate(refs, 2, 3)}
         AND (
           ${trgm}.word_similarity($1, lower(coalesce(p."caption", ''))) >= 0.35
           OR EXISTS (
             SELECT 1 FROM ${refs.postTagTbl} pt WHERE pt."postId" = p."id" AND ${trgm}.similarity(lower(pt."tag"), $1) >= 0.35
           )
         )
       ORDER BY GREATEST(
         ${trgm}.word_similarity($1, lower(coalesce(p."caption", ''))),
         COALESCE((SELECT MAX(${trgm}.similarity(lower(pt."tag"), $1)) FROM ${refs.postTagTbl} pt WHERE pt."postId" = p."id"), 0)
       ) DESC, p."createdAt" DESC, p."id" DESC
       LIMIT $4`,
      term.lowerTerm,
      viewerUuid,
      isAnon,
      limit,
    );
    return {
      items: fuzzyRows.map((row) => mapPostRow(row as PostRow, true)),
      nextCursor: null,
    };
  }

  const sliced = rows.slice(0, limit);
  const last = sliced.at(-1);
  return {
    items: sliced.map((row) => mapPostRow(row)),
    nextCursor: rows.length > limit && last
      ? encodeSectionCursor<PostCursor>({
          rank: Number(last.matchRank),
          createdAt: last.createdAt instanceof Date ? last.createdAt.toISOString() : String(last.createdAt),
          id: last.id,
        })
      : null,
  };
}
