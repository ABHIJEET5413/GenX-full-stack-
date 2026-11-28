import { Prisma, type PrismaClient } from './generated/prisma/index.js';
import {
  FollowRequestCooldownError,
  FollowRequestForbiddenError,
  FollowRequestNotFoundError,
  RelationshipBlockedError,
  type PresenceVisibility,
  type Profile,
} from './repository.js';

export const profileSelect = {
  userId: true,
  displayName: true,
  bio: true,
  avatarMediaId: true,
  verifiedBadge: true,
  verificationStatus: true,
  presenceVisibility: true,
  isPrivate: true,
} as const;

export type ProfileRow = {
  userId: string;
  displayName: string;
  bio: string | null;
  avatarMediaId: string | null;
  verifiedBadge: boolean;
  verificationStatus: string;
  presenceVisibility: string;
  isPrivate: boolean;
};

export const toPublicProfile = (row: ProfileRow): Profile => ({
  userId: row.userId,
  displayName: row.displayName,
  bio: row.bio,
  avatarMediaId: row.avatarMediaId,
  verifiedBadge: row.verifiedBadge,
  verificationStatus: row.verificationStatus,
  presenceVisibility: row.presenceVisibility as PresenceVisibility,
  isPrivate: row.isPrivate,
});

export type FollowRequestRichItem = {
  id: string;
  requesterId: string;
  username: string;
  name: string;
  avatarObjectKey: string | null;
  avatarUrl: string | null;
  mutualFollowersCount: number;
  createdAt: Date;
};

export type FollowRequestsRichPage = {
  items: FollowRequestRichItem[];
  nextCursor?: string;
};

export const FOLLOW_REQUEST_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

export const paginateUserCursor = <T extends { userId: string; createdAt: Date }>(
  items: T[],
  limit: number,
): { items: T[]; nextCursor?: string } => {
  const page = items.slice(0, limit);
  const last = page.at(-1);
  return {
    items: page,
    ...(items.length > limit && last
      ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.userId])).toString('base64url') }
      : {}),
  };
};

export const decodeUserCursor = (cursor: string): { createdAt: Date; userId: string } => {
  try {
    const [timestamp, userId] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[];
    if (typeof timestamp !== 'string' || typeof userId !== 'string') throw new Error();
    const createdAt = new Date(timestamp);
    if (Number.isNaN(createdAt.valueOf())) throw new Error();
    return { createdAt, userId };
  } catch {
    throw new Error('INVALID_CURSOR');
  }
};

export async function listFollowRequestsRich(
  prisma: PrismaClient,
  userId: string,
  cursor: { createdAt: Date; id: string } | undefined,
  limit: number,
  encodeCursor: (ts: Date, id: string) => string,
): Promise<FollowRequestsRichPage> {
  const regRows = await prisma.$queryRawUnsafe<Array<Record<string, string | null>>>(
    `SELECT
       COALESCE(CASE WHEN to_regclass('users."FollowRequest"') IS NOT NULL THEN 'users."FollowRequest"' END,
                CASE WHEN to_regclass('public."FollowRequest"') IS NOT NULL THEN 'public."FollowRequest"' END) AS fr_tbl,
       COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
                CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS user_tbl,
       COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS profile_tbl,
       COALESCE(CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"' END,
                CASE WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END) AS rel_tbl,
       COALESCE(CASE WHEN to_regclass('content."MediaAsset"') IS NOT NULL THEN 'content."MediaAsset"' END,
                CASE WHEN to_regclass('public."MediaAsset"') IS NOT NULL THEN 'public."MediaAsset"' END) AS media_tbl`,
  );
  const t = regRows[0];
  if (!t?.fr_tbl) return { items: [] };

  const userJoin = t.user_tbl ? `LEFT JOIN ${t.user_tbl} u ON u.id = fr."requesterId"` : '';
  const profJoin = t.profile_tbl ? `LEFT JOIN ${t.profile_tbl} prof ON prof."userId" = fr."requesterId"` : '';
  const mediaJoin = t.profile_tbl && t.media_tbl
    ? `LEFT JOIN ${t.media_tbl} ma ON ma.id = prof."avatarMediaId" AND ma.status = 'READY'`
    : '';
  const mutualSql = t.rel_tbl
    ? `(SELECT COUNT(*)::int FROM ${t.rel_tbl} r1 INNER JOIN ${t.rel_tbl} r2 ON r2."sourceUserId" = r1."targetUserId" WHERE r1."sourceUserId" = $1::uuid AND r1.status = 'FOLLOWING' AND r2."targetUserId" = fr."requesterId" AND r2.status = 'FOLLOWING')`
    : '0::int';
  const cursorSql = cursor ? `AND (fr."createdAt" < $3 OR (fr."createdAt" = $3 AND fr.id::text < $4))` : '';
  const params: unknown[] = cursor ? [userId, limit + 1, cursor.createdAt, cursor.id] : [userId, limit + 1];

  type Row = {
    id: string;
    requesterId: string;
    username: string | null;
    name: string | null;
    avatarObjectKey: string | null;
    mutualFollowersCount: number;
    createdAt: Date;
  };
  const rows = await prisma.$queryRawUnsafe<Row[]>(
    `SELECT fr.id::text AS id,
            fr."requesterId"::text AS "requesterId",
            ${t.user_tbl ? 'u.username' : 'NULL::text'} AS username,
            ${t.profile_tbl ? 'COALESCE(NULLIF(prof."displayName", \'\'), ' + (t.user_tbl ? 'COALESCE(u.name, u.username)' : '\'User\'') + ')' : (t.user_tbl ? 'COALESCE(u.name, u.username)' : '\'User\'')} AS name,
            ${t.profile_tbl && t.media_tbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
            ${mutualSql} AS "mutualFollowersCount",
            fr."createdAt" AS "createdAt"
     FROM ${t.fr_tbl} fr
     ${userJoin}
     ${profJoin}
     ${mediaJoin}
     WHERE fr."targetId" = $1::uuid AND fr.status = 'PENDING' ${cursorSql}
     ORDER BY fr."createdAt" DESC, fr.id DESC
     LIMIT $2`,
    ...params,
  );

  const pageRows = rows.slice(0, limit);
  const items: FollowRequestRichItem[] = pageRows.map((row) => ({
    id: row.id,
    requesterId: row.requesterId,
    username: row.username ?? 'user',
    name: row.name ?? row.username ?? 'User',
    avatarObjectKey: row.avatarObjectKey ?? null,
    avatarUrl: null,
    mutualFollowersCount: Number(row.mutualFollowersCount ?? 0),
    createdAt: new Date(row.createdAt),
  }));
  const last = items.at(-1);
  return {
    items,
    ...(rows.length > limit && last ? { nextCursor: encodeCursor(last.createdAt, last.id) } : {}),
  };
}

export async function respondFollowRequestByIdTx(
  prisma: PrismaClient,
  userId: string,
  requestId: string,
  action: 'ACCEPT' | 'DECLINE',
  isBlockedFn: (db: PrismaClient | Prisma.TransactionClient, a: string, b: string) => Promise<boolean>,
): Promise<{ status: 'FOLLOWING' | 'DECLINED'; requesterId: string; requestId: string }> {
  return prisma.$transaction(async (database: Prisma.TransactionClient) => {
    const reqRow = await database.followRequest.findUnique({ where: { id: requestId } });
    if (!reqRow) throw new FollowRequestNotFoundError();
    if (reqRow.targetId !== userId) throw new FollowRequestForbiddenError();
    if (await isBlockedFn(database, userId, reqRow.requesterId)) throw new RelationshipBlockedError();

    if (reqRow.status === 'ACCEPTED' && action === 'ACCEPT') {
      return { status: 'FOLLOWING' as const, requesterId: reqRow.requesterId, requestId: reqRow.id };
    }
    if (reqRow.status === 'DECLINED' && action === 'DECLINE') {
      return { status: 'DECLINED' as const, requesterId: reqRow.requesterId, requestId: reqRow.id };
    }
    if (reqRow.status !== 'PENDING') throw new FollowRequestNotFoundError();

    if (action === 'ACCEPT') {
      await database.followRequest.update({
        where: { id: reqRow.id },
        data: { status: 'ACCEPTED', declinedAt: null },
      });
      await database.relationship.upsert({
        where: { sourceUserId_targetUserId: { sourceUserId: reqRow.requesterId, targetUserId: userId } },
        create: { sourceUserId: reqRow.requesterId, targetId: undefined, targetUserId: userId, status: 'FOLLOWING' } as never,
        update: { status: 'FOLLOWING' },
      });
      return { status: 'FOLLOWING' as const, requesterId: reqRow.requesterId, requestId: reqRow.id };
    }

    await database.followRequest.update({
      where: { id: reqRow.id },
      data: { status: 'DECLINED', declinedAt: new Date() },
    });
    await database.relationship.deleteMany({
      where: { sourceUserId: reqRow.requesterId, targetUserId: userId, status: 'PENDING' },
    });
    return { status: 'DECLINED' as const, requesterId: reqRow.requesterId, requestId: reqRow.id };
  });
}

export async function assertCooldownClear(
  database: Prisma.TransactionClient,
  requesterId: string,
  targetId: string,
): Promise<void> {
  const existingReq = await database.followRequest.findUnique({
    where: { requesterId_targetId: { requesterId, targetId } },
    select: { status: true, declinedAt: true },
  });
  if (
    existingReq?.status === 'DECLINED' &&
    existingReq.declinedAt &&
    Date.now() - existingReq.declinedAt.getTime() < FOLLOW_REQUEST_COOLDOWN_MS
  ) {
    throw new FollowRequestCooldownError();
  }
}

export async function followWithMetaTx(
  prisma: PrismaClient,
  sourceUserId: string,
  targetUserId: string,
  idempotencyKey: string,
  isBlockedFn: (db: PrismaClient | Prisma.TransactionClient, a: string, b: string) => Promise<boolean>,
): Promise<{ status: 'FOLLOWING' | 'PENDING'; followRequestId?: string }> {
  if (sourceUserId === targetUserId) throw new RelationshipBlockedError();
  return prisma.$transaction(async (database: Prisma.TransactionClient): Promise<{ status: 'FOLLOWING' | 'PENDING'; followRequestId?: string }> => {
    if (await isBlockedFn(database, sourceUserId, targetUserId)) throw new RelationshipBlockedError();
    const existingRel = await database.relationship.findUnique({
      where: { sourceUserId_targetUserId: { sourceUserId, targetUserId } },
      select: { status: true },
    });
    if (existingRel?.status === 'FOLLOWING') {
      return { status: 'FOLLOWING' as const };
    }
    const target = await database.profile.findUnique({ where: { userId: targetUserId }, select: { isPrivate: true } });
    const status: 'FOLLOWING' | 'PENDING' = target?.isPrivate ? 'PENDING' : 'FOLLOWING';
    let followRequestId: string | undefined;
    if (status === 'PENDING') {
      await assertCooldownClear(database, sourceUserId, targetUserId);
      const req = await database.followRequest.upsert({
        where: { requesterId_targetId: { requesterId: sourceUserId, targetId: targetUserId } },
        create: { requesterId: sourceUserId, targetId: targetUserId, status: 'PENDING', declinedAt: null },
        update: { status: 'PENDING', declinedAt: null },
        select: { id: true },
      });
      followRequestId = req.id;
    }
    const edge = await database.relationship.upsert({
      where: { sourceUserId_targetUserId: { sourceUserId, targetUserId } },
      create: { sourceUserId, targetUserId, status },
      update: {},
    });
    const resolvedStatus: 'FOLLOWING' | 'PENDING' = edge.status === 'PENDING' ? 'PENDING' : 'FOLLOWING';
    await database.outboxEvent.create({
      data: {
        topic: `social.relationship.${resolvedStatus.toLowerCase()}.v1`,
        aggregateId: sourceUserId,
        payload: { sourceUserId, targetUserId, idempotencyKey },
      },
    });
    return { status: resolvedStatus, ...(followRequestId ? { followRequestId } : {}) };
  });
}

export async function updatePrivacyFlagTx(
  prisma: PrismaClient,
  userId: string,
  isPrivate: boolean,
): Promise<{ autoAccepted: Array<{ followRequestId: string; requesterId: string }> }> {
  return prisma.$transaction(async (database: Prisma.TransactionClient) => {
    await database.profile.updateMany({ where: { userId }, data: { isPrivate } });
    if (isPrivate) return { autoAccepted: [] };
    const pendingReqs = await database.followRequest.findMany({
      where: { targetId: userId, status: 'PENDING' },
      select: { id: true, requesterId: true },
    });
    if (pendingReqs.length > 0) {
      await database.followRequest.updateMany({
        where: { targetId: userId, status: 'PENDING' },
        data: { status: 'ACCEPTED', declinedAt: null },
      });
      for (const req of pendingReqs) {
        await database.relationship.upsert({
          where: { sourceUserId_targetUserId: { sourceUserId: req.requesterId, targetUserId: userId } },
          create: { sourceUserId: req.requesterId, targetUserId: userId, status: 'FOLLOWING' },
          update: { status: 'FOLLOWING' },
        });
      }
    }
    await database.relationship.updateMany({
      where: { targetUserId: userId, status: 'PENDING' },
      data: { status: 'FOLLOWING' },
    });
    return {
      autoAccepted: pendingReqs.map((r) => ({ followRequestId: r.id, requesterId: r.requesterId })),
    };
  });
}
