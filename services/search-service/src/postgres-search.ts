import type { PrismaClient } from './generated/prisma/index.js';
import type { SearchHashtagResult, SearchUserResult, SearchViewerContext } from './repository.js';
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

export {
  escapeLikePattern,
  parseSearchTerm,
  resolveDomainTables,
  type DomainTableRefs,
  type MediaUrlResolver,
  type ParsedSearchTerm,
} from './search-helpers.js';
export { searchDomainPosts } from './search-posts.js';

type UserCursor = { rank: number; sortKey: string; id: string };
type HashtagCursor = { rank: number; postCount: number; tag: string };

const isUserCursor = (v: unknown): v is UserCursor =>
  Boolean(v && typeof v === 'object' && typeof (v as UserCursor).rank === 'number' && typeof (v as UserCursor).sortKey === 'string' && typeof (v as UserCursor).id === 'string');

const isHashtagCursor = (v: unknown): v is HashtagCursor =>
  Boolean(v && typeof v === 'object' && typeof (v as HashtagCursor).rank === 'number' && typeof (v as HashtagCursor).postCount === 'number' && typeof (v as HashtagCursor).tag === 'string');

export async function searchDomainUsers(
  prisma: PrismaClient,
  refs: DomainTableRefs,
  term: ParsedSearchTerm,
  viewer: SearchViewerContext,
  cursor: string | undefined,
  limit: number,
  signer: MediaUrlResolver | undefined,
): Promise<{ items: SearchUserResult[]; nextCursor: string | null }> {
  if (term.tooShort || viewer.isAnonymous) return { items: [], nextCursor: null };
  const viewerUuid = toViewerUuid(viewer.viewerId);
  const decoded = cursor ? decodeSectionCursor(cursor, isUserCursor) : undefined;

  type UserRow = {
    id: string;
    username: string;
    name: string | null;
    avatarObjectKey: string | null;
    isPrivate: boolean;
    verifiedBadge: boolean;
    isFollowing: boolean;
    hasPendingReq: boolean;
    followsMe: boolean;
    matchRank: number;
  };

  const mapSearchUser = (row: Omit<UserRow, 'matchRank'>, fuzzyMatch?: boolean): SearchUserResult => {
    const followStatus: 'NONE' | 'PENDING' | 'FOLLOWING' = row.isFollowing
      ? 'FOLLOWING'
      : row.hasPendingReq
        ? 'PENDING'
        : 'NONE';
    const followsMe = Boolean(row.followsMe);
    const targetIsPrivate = Boolean(row.isPrivate);
    const relationshipState =
      followStatus === 'FOLLOWING'
        ? followsMe
          ? 'MUTUAL'
          : 'FOLLOWING'
        : followStatus === 'PENDING'
          ? 'REQUESTED'
          : followsMe
            ? 'FOLLOWS_YOU'
            : 'NONE';
    return {
      id: row.id,
      username: row.username,
      name: row.name,
      avatarUrl: signMediaIfPresent(signer, row.avatarObjectKey),
      isFollowing: followStatus === 'FOLLOWING',
      followStatus,
      followsMe,
      targetIsPrivate,
      relationshipState,
      isPrivate: targetIsPrivate,
      verifiedBadge: Boolean(row.verifiedBadge),
      ...(fuzzyMatch ? { fuzzyMatch: true } : {}),
    };
  };

  const pendingSqlExpr = (viewerParam: string) =>
    refs.followReqTbl
      ? `OR EXISTS (SELECT 1 FROM ${refs.followReqTbl} fr WHERE fr."requesterId" = ${viewerParam}::uuid AND fr."targetId" = u."id" AND fr.status = 'PENDING')`
      : '';
  const pendingCase = (viewerParam: string) => `
        CASE
          WHEN ${viewerParam}::uuid IS NULL THEN false
          ELSE EXISTS (
            SELECT 1 FROM ${refs.relTbl} r
            WHERE r."sourceUserId" = ${viewerParam}::uuid AND r."targetUserId" = u."id" AND r."status" = 'PENDING'
          ) ${pendingSqlExpr(viewerParam)}
        END AS "hasPendingReq",
        CASE
          WHEN ${viewerParam}::uuid IS NULL THEN false
          ELSE EXISTS (
            SELECT 1 FROM ${refs.relTbl} r
            WHERE r."sourceUserId" = u."id" AND r."targetUserId" = ${viewerParam}::uuid AND r."status" = 'FOLLOWING'
          )
        END AS "followsMe"`;

  const baseSelect = `
    WITH candidate_users AS (
      SELECT
        u."id"::text AS id,
        u."username",
        COALESCE(NULLIF(BTRIM(u."name"), ''), pr."displayName") AS name,
        av."objectKey" AS "avatarObjectKey",
        COALESCE(pr."isPrivate", false) AS "isPrivate",
        COALESCE(pr."verifiedBadge", false) AS "verifiedBadge",
        CASE
          WHEN $4::uuid IS NULL THEN false
          ELSE EXISTS (
            SELECT 1 FROM ${refs.relTbl} r
            WHERE r."sourceUserId" = $4::uuid AND r."targetUserId" = u."id" AND r."status" = 'FOLLOWING'
          )
        END AS "isFollowing",
        ${pendingCase('$4')},
        CASE
          WHEN lower(u."username") = $1
            OR lower(coalesce(NULLIF(BTRIM(u."name"), ''), pr."displayName", '')) = $1 THEN 0
          WHEN lower(u."username") LIKE $2 ESCAPE '\\'
            OR lower(coalesce(u."name", '')) LIKE $2 ESCAPE '\\'
            OR lower(coalesce(pr."displayName", '')) LIKE $2 ESCAPE '\\' THEN 1
          ELSE 2
        END AS "matchRank"
      FROM ${refs.userTbl} u
      LEFT JOIN ${refs.profileTbl} pr ON pr."userId" = u."id"
      LEFT JOIN ${refs.mediaTbl} av ON av."id" = pr."avatarMediaId"
      WHERE u."accountType"::text = 'NORMAL'
        AND u."status"::text = 'ACTIVE'
        AND (
          lower(u."username") LIKE $3 ESCAPE '\\'
          OR lower(coalesce(u."name", '')) LIKE $3 ESCAPE '\\'
          OR lower(coalesce(pr."displayName", '')) LIKE $3 ESCAPE '\\'
        )
        AND (
          $4::uuid IS NULL
          OR NOT EXISTS (
            SELECT 1 FROM ${refs.blockTbl} b
            WHERE (b."sourceUserId" = $4::uuid AND b."targetUserId" = u."id")
               OR (b."sourceUserId" = u."id" AND b."targetUserId" = $4::uuid)
          )
        )
    )
  `;

  const rows = decoded
    ? await prisma.$queryRawUnsafe<UserRow[]>(
        `${baseSelect}
         SELECT * FROM candidate_users
         WHERE "matchRank" > $5
            OR ("matchRank" = $5 AND (lower("username") > $6 OR (lower("username") = $6 AND id > $7)))
         ORDER BY "matchRank" ASC, lower("username") ASC, id ASC
         LIMIT $8`,
        term.lowerTerm,
        term.prefixEsc,
        term.containsEsc,
        viewerUuid,
        decoded.rank,
        decoded.sortKey,
        decoded.id,
        limit + 1,
      )
    : await prisma.$queryRawUnsafe<UserRow[]>(
        `${baseSelect}
         SELECT * FROM candidate_users
         ORDER BY "matchRank" ASC, lower("username") ASC, id ASC
         LIMIT $5`,
        term.lowerTerm,
        term.prefixEsc,
        term.containsEsc,
        viewerUuid,
        limit + 1,
      );

  if (!decoded && rows.length === 0 && refs.trgmNs) {
    const trgm = refs.trgmNs;
    type FuzzyUserRow = Omit<UserRow, 'matchRank'>;
    const fuzzyRows = await prisma.$queryRawUnsafe<FuzzyUserRow[]>(
      `SELECT
         u."id"::text AS id,
         u."username",
         COALESCE(NULLIF(BTRIM(u."name"), ''), pr."displayName") AS name,
         av."objectKey" AS "avatarObjectKey",
         COALESCE(pr."isPrivate", false) AS "isPrivate",
         COALESCE(pr."verifiedBadge", false) AS "verifiedBadge",
         CASE
           WHEN $2::uuid IS NULL THEN false
           ELSE EXISTS (
             SELECT 1 FROM ${refs.relTbl} r
             WHERE r."sourceUserId" = $2::uuid AND r."targetUserId" = u."id" AND r."status" = 'FOLLOWING'
           )
         END AS "isFollowing",
         ${pendingCase('$2')}
       FROM ${refs.userTbl} u
       LEFT JOIN ${refs.profileTbl} pr ON pr."userId" = u."id"
       LEFT JOIN ${refs.mediaTbl} av ON av."id" = pr."avatarMediaId"
       WHERE u."accountType"::text = 'NORMAL'
         AND u."status"::text = 'ACTIVE'
         AND GREATEST(
           ${trgm}.similarity(lower(u."username"), $1),
           ${trgm}.similarity(lower(coalesce(u."name", '')), $1),
           ${trgm}.similarity(lower(coalesce(pr."displayName", '')), $1)
         ) >= 0.35
         AND (
           $2::uuid IS NULL
           OR NOT EXISTS (
             SELECT 1 FROM ${refs.blockTbl} b
             WHERE (b."sourceUserId" = $2::uuid AND b."targetUserId" = u."id")
                OR (b."sourceUserId" = u."id" AND b."targetUserId" = $2::uuid)
           )
         )
       ORDER BY GREATEST(
         ${trgm}.similarity(lower(u."username"), $1),
         ${trgm}.similarity(lower(coalesce(u."name", '')), $1),
         ${trgm}.similarity(lower(coalesce(pr."displayName", '')), $1)
       ) DESC, lower(u."username") ASC, u."id" ASC
       LIMIT $3`,
      term.lowerTerm,
      viewerUuid,
      limit,
    );
    return {
      items: fuzzyRows.map((row) => mapSearchUser(row, true)),
      nextCursor: null,
    };
  }

  const sliced = rows.slice(0, limit);
  const last = sliced.at(-1);
  return {
    items: sliced.map((row) => mapSearchUser(row)),
    nextCursor: rows.length > limit && last
      ? encodeSectionCursor<UserCursor>({ rank: Number(last.matchRank), sortKey: last.username.toLowerCase(), id: last.id })
      : null,
  };
}

export async function searchDomainHashtags(
  prisma: PrismaClient,
  refs: DomainTableRefs,
  term: ParsedSearchTerm,
  viewer: SearchViewerContext,
  cursor: string | undefined,
  limit: number,
): Promise<{ items: SearchHashtagResult[]; nextCursor: string | null }> {
  if (term.tooShort) return { items: [], nextCursor: null };
  const viewerUuid = toViewerUuid(viewer.viewerId);
  const isAnon = Boolean(viewer.isAnonymous);
  const decoded = cursor ? decodeSectionCursor(cursor, isHashtagCursor) : undefined;

  type HashtagRow = { tag: string; postCount: number; matchRank: number };

  const baseSelect = `
    WITH candidate_tags AS (
      SELECT
        lower(pt."tag") AS tag,
        COUNT(DISTINCT p."id")::int AS "postCount",
        MIN(CASE WHEN lower(pt."tag") = $1 THEN 0 WHEN lower(pt."tag") LIKE $2 ESCAPE '\\' THEN 1 ELSE 2 END) AS "matchRank"
      FROM ${refs.postTagTbl} pt
      INNER JOIN ${refs.postTbl} p ON p."id" = pt."postId"
      LEFT JOIN ${refs.profileTbl} pr ON pr."userId" = p."authorId"
      WHERE lower(pt."tag") LIKE $3 ESCAPE '\\'
        AND ${postVisibilityPredicate(refs, 4, 5)}
      GROUP BY lower(pt."tag")
    )
  `;

  const rows = decoded
    ? await prisma.$queryRawUnsafe<HashtagRow[]>(
        `${baseSelect}
         SELECT * FROM candidate_tags
         WHERE "matchRank" > $6
            OR ("matchRank" = $6 AND ("postCount" < $7 OR ("postCount" = $7 AND tag > $8)))
         ORDER BY "matchRank" ASC, "postCount" DESC, tag ASC
         LIMIT $9`,
        term.lowerTerm,
        term.prefixEsc,
        term.containsEsc,
        viewerUuid,
        isAnon,
        decoded.rank,
        decoded.postCount,
        decoded.tag,
        limit + 1,
      )
    : await prisma.$queryRawUnsafe<HashtagRow[]>(
        `${baseSelect}
         SELECT * FROM candidate_tags
         ORDER BY "matchRank" ASC, "postCount" DESC, tag ASC
         LIMIT $6`,
        term.lowerTerm,
        term.prefixEsc,
        term.containsEsc,
        viewerUuid,
        isAnon,
        limit + 1,
      );

  if (!decoded && rows.length === 0 && refs.trgmNs) {
    const trgm = refs.trgmNs;
    type FuzzyTagRow = { tag: string; postCount: number };
    const fuzzyRows = await prisma.$queryRawUnsafe<FuzzyTagRow[]>(
      `SELECT
         lower(pt."tag") AS tag,
         COUNT(DISTINCT p."id")::int AS "postCount"
       FROM ${refs.postTagTbl} pt
       INNER JOIN ${refs.postTbl} p ON p."id" = pt."postId"
       LEFT JOIN ${refs.profileTbl} pr ON pr."userId" = p."authorId"
       WHERE ${trgm}.similarity(lower(pt."tag"), $1) >= 0.35
         AND ${postVisibilityPredicate(refs, 2, 3)}
       GROUP BY lower(pt."tag")
       ORDER BY MAX(${trgm}.similarity(lower(pt."tag"), $1)) DESC, COUNT(DISTINCT p."id") DESC, lower(pt."tag") ASC
       LIMIT $4`,
      term.lowerTerm,
      viewerUuid,
      isAnon,
      limit,
    );
    return {
      items: fuzzyRows.map((row) => ({ tag: row.tag, postCount: Number(row.postCount), fuzzyMatch: true })),
      nextCursor: null,
    };
  }

  const sliced = rows.slice(0, limit);
  const last = sliced.at(-1);
  return {
    items: sliced.map((row) => ({ tag: row.tag, postCount: Number(row.postCount) })),
    nextCursor: rows.length > limit && last
      ? encodeSectionCursor<HashtagCursor>({ rank: Number(last.matchRank), postCount: Number(last.postCount), tag: last.tag })
      : null,
  };
}
