import type { PrismaClient } from './generated/prisma/index.js';

export type MediaUrlResolver = { createDownload(objectKey: string): string };

export interface DomainTableRefs {
  userTbl: string;
  profileTbl: string;
  relTbl: string;
  followReqTbl?: string | null;
  blockTbl: string;
  postTbl: string;
  postTagTbl: string;
  postMediaTbl: string;
  mediaTbl: string;
  trgmNs: string | null;
}

export interface ParsedSearchTerm {
  raw: string;
  stripped: string;
  lowerTerm: string;
  rawLower: string;
  prefixEsc: string;
  containsEsc: string;
  rawContainsEsc: string;
  prefixKind: 'USER' | 'HASHTAG' | 'NONE';
  tooShort: boolean;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_IDENT = /^[a-z_][a-z0-9_]*$/i;

export async function resolveDomainTables(prisma: PrismaClient): Promise<DomainTableRefs | null> {
  type CapRow = {
    user_tbl: string | null;
    profile_tbl: string | null;
    rel_tbl: string | null;
    fr_tbl: string | null;
    block_tbl: string | null;
    post_tbl: string | null;
    post_tag_tbl: string | null;
    post_media_tbl: string | null;
    media_tbl: string | null;
    trgm_ns: string | null;
  };
  try {
    const rows = await prisma.$queryRawUnsafe<CapRow[]>(
      `SELECT
         COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
                  CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS user_tbl,
         COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                  CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS profile_tbl,
         COALESCE(CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"' END,
                  CASE WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END) AS rel_tbl,
         COALESCE(CASE WHEN to_regclass('users."FollowRequest"') IS NOT NULL THEN 'users."FollowRequest"' END,
                  CASE WHEN to_regclass('public."FollowRequest"') IS NOT NULL THEN 'public."FollowRequest"' END) AS fr_tbl,
         COALESCE(CASE WHEN to_regclass('users."Block"') IS NOT NULL THEN 'users."Block"' END,
                  CASE WHEN to_regclass('public."Block"') IS NOT NULL THEN 'public."Block"' END) AS block_tbl,
         COALESCE(CASE WHEN to_regclass('content."Post"') IS NOT NULL THEN 'content."Post"' END,
                  CASE WHEN to_regclass('public."Post"') IS NOT NULL THEN 'public."Post"' END) AS post_tbl,
         COALESCE(CASE WHEN to_regclass('content."PostTag"') IS NOT NULL THEN 'content."PostTag"' END,
                  CASE WHEN to_regclass('public."PostTag"') IS NOT NULL THEN 'public."PostTag"' END) AS post_tag_tbl,
         COALESCE(CASE WHEN to_regclass('content."PostMedia"') IS NOT NULL THEN 'content."PostMedia"' END,
                  CASE WHEN to_regclass('public."PostMedia"') IS NOT NULL THEN 'public."PostMedia"' END) AS post_media_tbl,
         COALESCE(CASE WHEN to_regclass('content."MediaAsset"') IS NOT NULL THEN 'content."MediaAsset"' END,
                  CASE WHEN to_regclass('public."MediaAsset"') IS NOT NULL THEN 'public."MediaAsset"' END) AS media_tbl,
         (SELECT extnamespace::regnamespace::text FROM pg_extension WHERE extname = 'pg_trgm') AS trgm_ns`,
    );
    const row = rows[0];
    if (!row?.user_tbl || !row.profile_tbl || !row.rel_tbl || !row.block_tbl || !row.post_tbl || !row.post_tag_tbl || !row.post_media_tbl || !row.media_tbl) {
      return null;
    }
    const rawNs = row.trgm_ns?.replace(/^"|"$/g, '') ?? null;
    return {
      userTbl: row.user_tbl,
      profileTbl: row.profile_tbl,
      relTbl: row.rel_tbl,
      followReqTbl: row.fr_tbl ?? null,
      blockTbl: row.block_tbl,
      postTbl: row.post_tbl,
      postTagTbl: row.post_tag_tbl,
      postMediaTbl: row.post_media_tbl,
      mediaTbl: row.media_tbl,
      trgmNs: rawNs && SAFE_IDENT.test(rawNs) ? rawNs : null,
    };
  } catch {
    return null;
  }
}

export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function parseSearchTerm(input: string): ParsedSearchTerm {
  const raw = input.trim();
  const prefixKind = raw.startsWith('@') ? 'USER' : raw.startsWith('#') ? 'HASHTAG' : 'NONE';
  const stripped = (prefixKind === 'NONE' ? raw : raw.slice(1)).trim();
  const lowerTerm = stripped.toLowerCase();
  const rawLower = raw.toLowerCase();
  const escaped = escapeLikePattern(lowerTerm);
  const rawEscaped = escapeLikePattern(rawLower);
  return {
    raw,
    stripped,
    lowerTerm,
    rawLower,
    prefixEsc: `${escaped}%`,
    containsEsc: `%${escaped}%`,
    rawContainsEsc: `%${rawEscaped}%`,
    prefixKind,
    tooShort: stripped.length < 2,
  };
}

export function encodeSectionCursor<T extends object>(payload: T): string {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

export function decodeSectionCursor<T extends object>(cursor: string, validate: (v: unknown) => v is T): T {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (!validate(parsed)) throw new Error('Invalid cursor');
    return parsed;
  } catch {
    throw new Error('Invalid search cursor');
  }
}

export const toViewerUuid = (viewerId?: string): string | null =>
  viewerId && UUID_REGEX.test(viewerId) ? viewerId : null;

export const signMediaIfPresent = (
  signer: MediaUrlResolver | undefined,
  key: string | null | undefined,
): string | null => {
  if (!key || !signer) return null;
  try { return signer.createDownload(key); } catch { return null; }
};

export const postVisibilityPredicate = (refs: DomainTableRefs, viewerParamIndex: number, anonParamIndex: number): string => `
  p."status" = 'PUBLISHED'
  AND (p."scheduledAt" IS NULL OR p."scheduledAt" <= NOW())
  AND (
    CASE
      WHEN $${anonParamIndex}::boolean THEN COALESCE(pr."isPrivate", false) = false
      WHEN $${viewerParamIndex}::uuid IS NULL THEN COALESCE(pr."isPrivate", false) = false
      ELSE NOT EXISTS (
        SELECT 1 FROM ${refs.blockTbl} b
        WHERE (b."sourceUserId" = $${viewerParamIndex}::uuid AND b."targetUserId" = p."authorId")
           OR (b."sourceUserId" = p."authorId" AND b."targetUserId" = $${viewerParamIndex}::uuid)
      ) AND (
        p."authorId" = $${viewerParamIndex}::uuid
        OR COALESCE(pr."isPrivate", false) = false
        OR EXISTS (
          SELECT 1 FROM ${refs.relTbl} r
          WHERE r."sourceUserId" = $${viewerParamIndex}::uuid AND r."targetUserId" = p."authorId" AND r."status" = 'FOLLOWING'
        )
      )
    END
  )
`;
