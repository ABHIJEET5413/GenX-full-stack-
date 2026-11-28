import type { PrismaClient } from './generated/prisma/index.js';

export type BlockedUserItem = {
  id: string;
  userId: string;
  username: string;
  name: string;
  avatarObjectKey: string | null;
  avatarUrl: string | null;
  blockedAt: Date;
};

export type BlockedUsersPage = {
  items: BlockedUserItem[];
  nextCursor?: string;
};

type BlockTables = {
  blockTbl: string;
  userTbl: string | null;
  profileTbl: string | null;
  mediaTbl: string | null;
};

export async function listBlockedWithProfiles(
  prisma: PrismaClient,
  viewerId: string,
  cursor: { createdAt: Date; id: string } | undefined,
  limit: number,
  encodeCursor: (ts: Date, id: string) => string,
): Promise<BlockedUsersPage> {
  const regRows = await prisma.$queryRawUnsafe<Array<Record<string, string | null>>>(
    `SELECT
       COALESCE(CASE WHEN to_regclass('users."Block"') IS NOT NULL THEN 'users."Block"' END,
                CASE WHEN to_regclass('public."Block"') IS NOT NULL THEN 'public."Block"' END) AS block_tbl,
       COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
                CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS user_tbl,
       COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS profile_tbl,
       COALESCE(CASE WHEN to_regclass('content."MediaAsset"') IS NOT NULL THEN 'content."MediaAsset"' END,
                CASE WHEN to_regclass('public."MediaAsset"') IS NOT NULL THEN 'public."MediaAsset"' END) AS media_tbl`,
  );
  const r = regRows[0];
  if (!r?.block_tbl) return { items: [] };

  const t: BlockTables = {
    blockTbl: r.block_tbl,
    userTbl: r.user_tbl ?? null,
    profileTbl: r.profile_tbl ?? null,
    mediaTbl: r.media_tbl ?? null,
  };
  const userJoin = t.userTbl ? `LEFT JOIN ${t.userTbl} u ON u.id = b."targetUserId"` : '';
  const profJoin = t.profileTbl ? `LEFT JOIN ${t.profileTbl} prof ON prof."userId" = b."targetUserId"` : '';
  const mediaJoin =
    t.profileTbl && t.mediaTbl
      ? `LEFT JOIN ${t.mediaTbl} ma ON ma.id = prof."avatarMediaId" AND ma.status = 'READY'`
      : '';
  const cursorSql = cursor
    ? `AND (b."createdAt" < $3 OR (b."createdAt" = $3 AND b."targetUserId"::text < $4))`
    : '';
  const params: unknown[] = cursor
    ? [viewerId, limit + 1, cursor.createdAt, cursor.id]
    : [viewerId, limit + 1];

  type SqlRow = {
    userId: string;
    username: string | null;
    name: string | null;
    avatarObjectKey: string | null;
    blockedAt: Date;
  };
  const rows = await prisma.$queryRawUnsafe<SqlRow[]>(
    `SELECT
       b."targetUserId"::text AS "userId",
       ${t.userTbl ? 'u.username' : 'NULL::text'} AS username,
       COALESCE(${t.profileTbl ? "NULLIF(TRIM(prof.\"displayName\"), '')," : ''} ${t.userTbl ? "NULLIF(TRIM(u.name), ''), u.username," : ''} 'Member') AS name,
       ${t.profileTbl && t.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
       b."createdAt" AS "blockedAt"
     FROM ${t.blockTbl} b
     ${userJoin}
     ${profJoin}
     ${mediaJoin}
     WHERE b."sourceUserId"::text = $1
       ${cursorSql}
     ORDER BY b."createdAt" DESC, b."targetUserId" DESC
     LIMIT $2`,
    ...params,
  );

  const items: BlockedUserItem[] = rows.slice(0, limit).map((row) => ({
    id: row.userId,
    userId: row.userId,
    username: row.username ?? 'user',
    name: row.name ?? row.username ?? 'Member',
    avatarObjectKey: row.avatarObjectKey ?? null,
    avatarUrl: null,
    blockedAt: new Date(row.blockedAt),
  }));
  const last = items.at(-1);
  return {
    items,
    ...(rows.length > limit && last ? { nextCursor: encodeCursor(last.blockedAt, last.userId) } : {}),
  };
}
