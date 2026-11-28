import type { PrismaClient } from './generated/prisma/index.js';

export type ResolvedTables = {
  userTbl: string;
  profileTbl: string;
  relTbl: string;
  followReqTbl: string | null;
  privacyTbl: string | null;
  blockTbl: string;
  prefTbl: string;
  mediaTbl: string | null;
  postTbl: string | null;
  storyTbl: string | null;
  storyAudienceTbl: string | null;
  usernameChangeTbl: string | null;
};

export type TargetUserRow = {
  userId: string;
  username: string;
  name: string;
  accountType: string;
  bio: string | null;
  website: string | null;
  avatarObjectKey: string | null;
  avatarSmallObjectKey: string | null;
  avatarVersion: number;
  isPrivate: boolean;
};

export type DirectoryUserItemRecord = {
  userId: string;
  username: string;
  name: string;
  avatarObjectKey: string | null;
  avatarSmallObjectKey: string | null;
  avatarVersion: number;
  followStatus: 'NONE' | 'FOLLOWING' | 'PENDING';
  followsMe: boolean;
  isPrivate?: boolean;
  targetIsPrivate?: boolean;
  relationshipState?: 'NONE' | 'FOLLOWING' | 'REQUESTED' | 'FOLLOWS_YOU' | 'MUTUAL';
  isOwnUser: boolean;
  createdAt: Date;
};

export type DirectoryUsersPageRecord = {
  items: DirectoryUserItemRecord[];
  nextCursor?: string;
};

export class PrivateProfileForbiddenError extends Error {
  constructor() {
    super('This account is private.');
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function resolveProfileTables(prisma: PrismaClient): Promise<ResolvedTables | null> {
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, string | null>>>(
    `SELECT
       COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
                CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS user_tbl,
       COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS profile_tbl,
       COALESCE(CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"' END,
                CASE WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END) AS rel_tbl,
       COALESCE(CASE WHEN to_regclass('users."FollowRequest"') IS NOT NULL THEN 'users."FollowRequest"' END,
                CASE WHEN to_regclass('public."FollowRequest"') IS NOT NULL THEN 'public."FollowRequest"' END) AS fr_tbl,
       COALESCE(CASE WHEN to_regclass('trust."PrivacySettings"') IS NOT NULL THEN 'trust."PrivacySettings"' END,
                CASE WHEN to_regclass('public."PrivacySettings"') IS NOT NULL THEN 'public."PrivacySettings"' END) AS priv_tbl,
       COALESCE(CASE WHEN to_regclass('users."Block"') IS NOT NULL THEN 'users."Block"' END,
                CASE WHEN to_regclass('public."Block"') IS NOT NULL THEN 'public."Block"' END) AS block_tbl,
       COALESCE(CASE WHEN to_regclass('users."RelationshipPreference"') IS NOT NULL THEN 'users."RelationshipPreference"' END,
                CASE WHEN to_regclass('public."RelationshipPreference"') IS NOT NULL THEN 'public."RelationshipPreference"' END) AS pref_tbl,
       COALESCE(CASE WHEN to_regclass('content."MediaAsset"') IS NOT NULL THEN 'content."MediaAsset"' END,
                CASE WHEN to_regclass('public."MediaAsset"') IS NOT NULL THEN 'public."MediaAsset"' END) AS media_tbl,
       COALESCE(CASE WHEN to_regclass('content."Post"') IS NOT NULL THEN 'content."Post"' END,
                CASE WHEN to_regclass('public."Post"') IS NOT NULL THEN 'public."Post"' END) AS post_tbl,
       COALESCE(CASE WHEN to_regclass('content."Story"') IS NOT NULL THEN 'content."Story"' END,
                CASE WHEN to_regclass('public."Story"') IS NOT NULL THEN 'public."Story"' END) AS story_tbl,
       COALESCE(CASE WHEN to_regclass('content."StoryAudienceMember"') IS NOT NULL THEN 'content."StoryAudienceMember"' END,
                CASE WHEN to_regclass('public."StoryAudienceMember"') IS NOT NULL THEN 'public."StoryAudienceMember"' END) AS story_aud_tbl,
       COALESCE(CASE WHEN to_regclass('auth."UsernameChange"') IS NOT NULL THEN 'auth."UsernameChange"' END,
                CASE WHEN to_regclass('public."UsernameChange"') IS NOT NULL THEN 'public."UsernameChange"' END) AS uname_tbl`,
  );
  const t = rows[0];
  if (!t?.user_tbl || !t.profile_tbl || !t.rel_tbl || !t.block_tbl || !t.pref_tbl) return null;
  return {
    userTbl: t.user_tbl,
    profileTbl: t.profile_tbl,
    relTbl: t.rel_tbl,
    followReqTbl: t.fr_tbl ?? null,
    privacyTbl: t.priv_tbl ?? null,
    blockTbl: t.block_tbl,
    prefTbl: t.pref_tbl,
    mediaTbl: t.media_tbl ?? null,
    postTbl: t.post_tbl ?? null,
    storyTbl: t.story_tbl ?? null,
    storyAudienceTbl: t.story_aud_tbl ?? null,
    usernameChangeTbl: t.uname_tbl ?? null,
  };
}

export async function findTargetUser(
  prisma: PrismaClient,
  t: ResolvedTables,
  identifier: string,
): Promise<TargetUserRow | null> {
  const byId = UUID_RE.test(identifier);
  const whereClause = byId ? `u.id = $1::uuid` : `lower(u.username) = lower($1)`;
  const mediaJoin = t.mediaTbl
    ? `LEFT JOIN ${t.mediaTbl} ma ON ma.id = p."avatarMediaId" AND ma.status = 'READY'`
    : '';
  const privJoin = t.privacyTbl ? `LEFT JOIN ${t.privacyTbl} ps ON ps."userId" = u.id` : '';
  const rows = await prisma.$queryRawUnsafe<Array<{
    userId: string;
    username: string;
    name: string | null;
    accountType: string;
    bio: string | null;
    website: string | null;
    avatarObjectKey: string | null;
    avatarSmallObjectKey: string | null;
    avatarVersion: number | null;
    isPrivate: boolean | null;
  }>>(
    `SELECT u.id::text AS "userId",
            u.username,
            COALESCE(NULLIF(TRIM(p."displayName"), ''), NULLIF(TRIM(u.name), ''), u.username) AS name,
            u."accountType"::text AS "accountType",
            p.bio,
            p.website,
            ${t.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
            p."avatarSmallObjectKey",
            COALESCE(p."avatarVersion", 0)::int AS "avatarVersion",
            ${t.privacyTbl ? 'COALESCE(p."isPrivate", ps."privateAccount", false)' : 'COALESCE(p."isPrivate", false)'} AS "isPrivate"
     FROM ${t.userTbl} u
     LEFT JOIN ${t.profileTbl} p ON p."userId" = u.id
     ${privJoin}
     ${mediaJoin}
     WHERE ${whereClause}
     LIMIT 1`,
    identifier.trim(),
  );
  const r = rows[0];
  if (!r || r.accountType === 'ANONYMOUS') return null;
  return {
    userId: r.userId,
    username: r.username,
    name: r.name ?? r.username,
    accountType: r.accountType,
    bio: r.bio ?? null,
    website: r.website ?? null,
    avatarObjectKey: r.avatarObjectKey ?? null,
    avatarSmallObjectKey: r.avatarSmallObjectKey ?? null,
    avatarVersion: Number(r.avatarVersion ?? 0),
    isPrivate: Boolean(r.isPrivate),
  };
}

export async function listDirectoryUsers(
  prisma: PrismaClient,
  viewerId: string,
  identifier: string,
  kind: 'followers' | 'following',
  q: string | undefined,
  cursor: { createdAt: Date; userId: string } | undefined,
  limit: number,
  encodeCursor: (ts: Date, id: string) => string,
): Promise<DirectoryUsersPageRecord | null> {
  const t = await resolveProfileTables(prisma);
  if (!t) return { items: [] };
  const target = await findTargetUser(prisma, t, identifier);
  if (!target) return null;

  const isOwn = viewerId === target.userId;
  if (!isOwn) {
    const blocked = await prisma.block.findFirst({
      where: { OR: [{ sourceUserId: viewerId, targetUserId: target.userId }, { sourceUserId: target.userId, targetUserId: viewerId }] },
      select: { sourceUserId: true },
    });
    if (blocked) return null;
    if (target.isPrivate) {
      const edge = await prisma.relationship.findUnique({
        where: { sourceUserId_targetUserId: { sourceUserId: viewerId, targetUserId: target.userId } },
        select: { status: true },
      });
      if (edge?.status !== 'FOLLOWING') throw new PrivateProfileForbiddenError();
    }
  }

  const peerCol = kind === 'followers' ? 'r."sourceUserId"' : 'r."targetUserId"';
  const anchorCol = kind === 'followers' ? 'r."targetUserId"' : 'r."sourceUserId"';
  const escapedQ = q?.trim().toLowerCase().replace(/[\\%_]/g, '\\$&');
  const searchPattern = escapedQ ? `%${escapedQ}%` : null;
  const params: unknown[] = [target.userId, viewerId, limit + 1];
  let idx = 4;
  let searchSql = '';
  if (searchPattern) {
    searchSql = `AND (lower(u.username) LIKE $${idx} ESCAPE '\\' OR lower(COALESCE(NULLIF(TRIM(p."displayName"), ''), NULLIF(TRIM(u.name), ''), '')) LIKE $${idx} ESCAPE '\\')`;
    params.push(searchPattern);
    idx += 1;
  }
  let cursorSql = '';
  if (cursor) {
    cursorSql = `AND (r."createdAt" < $${idx} OR (r."createdAt" = $${idx} AND ${peerCol}::text < $${idx + 1}))`;
    params.push(cursor.createdAt, cursor.userId);
  }

  const mediaJoin = t.mediaTbl ? `LEFT JOIN ${t.mediaTbl} ma ON ma.id = p."avatarMediaId" AND ma.status = 'READY'` : '';
  const frJoin = t.followReqTbl
    ? `LEFT JOIN ${t.followReqTbl} out_req ON out_req."requesterId" = $2::uuid AND out_req."targetId" = u.id AND out_req.status = 'PENDING'`
    : '';
  const privJoin = t.privacyTbl ? `LEFT JOIN ${t.privacyTbl} ps ON ps."userId" = u.id` : '';
  const followStatusSql = t.followReqTbl
    ? `COALESCE(CASE WHEN out_r.status = 'FOLLOWING' THEN 'FOLLOWING' END, CASE WHEN out_req.id IS NOT NULL THEN 'PENDING' ELSE out_r.status END)`
    : `out_r.status`;
  const rows = await prisma.$queryRawUnsafe<Array<{
    userId: string;
    username: string;
    name: string;
    avatarObjectKey: string | null;
    avatarSmallObjectKey: string | null;
    avatarVersion: number;
    isPrivate: boolean;
    followStatus: string | null;
    followsMeStatus: string | null;
    createdAt: Date;
  }>>(
    `SELECT u.id::text AS "userId",
            u.username,
            COALESCE(NULLIF(TRIM(p."displayName"), ''), NULLIF(TRIM(u.name), ''), u.username) AS name,
            ${t.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
            p."avatarSmallObjectKey",
            COALESCE(p."avatarVersion", 0)::int AS "avatarVersion",
            ${t.privacyTbl ? 'COALESCE(p."isPrivate", ps."privateAccount", false)' : 'COALESCE(p."isPrivate", false)'} AS "isPrivate",
            ${followStatusSql} AS "followStatus",
            in_r.status AS "followsMeStatus",
            r."createdAt" AS "createdAt"
     FROM ${t.relTbl} r
     INNER JOIN ${t.userTbl} u ON u.id = ${peerCol} AND u."accountType" != 'ANONYMOUS'
     LEFT JOIN ${t.profileTbl} p ON p."userId" = u.id
     ${privJoin}
     ${mediaJoin}
     LEFT JOIN ${t.relTbl} out_r ON out_r."sourceUserId" = $2::uuid AND out_r."targetUserId" = u.id
     ${frJoin}
     LEFT JOIN ${t.relTbl} in_r ON in_r."sourceUserId" = u.id AND in_r."targetUserId" = $2::uuid
     WHERE ${anchorCol} = $1::uuid
       AND r.status = 'FOLLOWING'
       AND NOT EXISTS (SELECT 1 FROM ${t.blockTbl} b1 WHERE (b1."sourceUserId" = $1::uuid AND b1."targetUserId" = u.id) OR (b1."sourceUserId" = u.id AND b1."targetUserId" = $1::uuid))
       AND ($2::uuid = $1::uuid OR NOT EXISTS (SELECT 1 FROM ${t.blockTbl} b2 WHERE (b2."sourceUserId" = $2::uuid AND b2."targetUserId" = u.id) OR (b2."sourceUserId" = u.id AND b2."targetUserId" = $2::uuid)))
       ${searchSql}
       ${cursorSql}
     ORDER BY r."createdAt" DESC, ${peerCol} DESC
     LIMIT $3`,
    ...params,
  );

  const page = rows.slice(0, limit);
  const items: DirectoryUserItemRecord[] = page.map((row) => {
    const followStatus = row.followStatus === 'FOLLOWING' || row.followStatus === 'PENDING' ? row.followStatus : 'NONE';
    const followsMe = row.followsMeStatus === 'FOLLOWING';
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
      userId: row.userId,
      username: row.username,
      name: row.name,
      avatarObjectKey: row.avatarObjectKey ?? null,
      avatarSmallObjectKey: row.avatarSmallObjectKey ?? null,
      avatarVersion: Number(row.avatarVersion ?? 0),
      followStatus,
      followsMe,
      isPrivate: targetIsPrivate,
      targetIsPrivate,
      relationshipState,
      isOwnUser: row.userId === viewerId,
      createdAt: new Date(row.createdAt),
    };
  });
  const last = items.at(-1);
  return {
    items,
    ...(rows.length > limit && last ? { nextCursor: encodeCursor(last.createdAt, last.userId) } : {}),
  };
}

export async function removeFollowerTx(prisma: PrismaClient, ownerId: string, followerUserId: string): Promise<void> {
  await prisma.$transaction(async (db) => {
    await db.relationship.deleteMany({
      where: { sourceUserId: followerUserId, targetUserId: ownerId },
    });
    await db.followRequest.deleteMany({
      where: { requesterId: followerUserId, targetId: ownerId, status: 'PENDING' },
    });
  });
}
