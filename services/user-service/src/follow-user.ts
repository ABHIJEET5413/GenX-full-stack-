import { Prisma, type PrismaClient } from './generated/prisma/index.js';
import {
  AnonymousFollowForbiddenError,
  FollowRateLimitError,
  FollowRequestLimitError,
  ProfileNotFoundError,
  RelationshipBlockedError,
  SelfFollowError,
} from './repository.js';

export const FOLLOW_ACTIONS_PER_HOUR_LIMIT = 60;
export const FOLLOW_REQUESTS_PER_30D_LIMIT = 3;
const ONE_HOUR_MS = 60 * 60 * 1_000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1_000;

export type FollowUserResult = {
  state: 'FOLLOWING' | 'REQUESTED';
  status: 'FOLLOWING' | 'PENDING';
  targetIsPrivate: boolean;
  followsMe: boolean;
  followRequestId?: string;
  viewerRelationship: 'FOLLOWING' | 'REQUESTED' | 'MUTUAL';
  changed: boolean;
};

export type UnfollowOrCancelResult = {
  state: 'NONE' | 'FOLLOWS_YOU';
  status: 'NONE';
  targetIsPrivate: boolean;
  followsMe: boolean;
  viewerRelationship: 'NONE' | 'FOLLOWS_YOU';
  unfollowed: boolean;
  canceledRequest: boolean;
  canceledFollowRequestId?: string;
};

type AuthUserRow = { id: string; accountType: string; status: string; name: string | null; username: string };

async function resolveOptionalCrossTables(
  db: Prisma.TransactionClient | PrismaClient,
): Promise<{ userTbl: string | null; privacyTbl: string | null }> {
  const rows = await db.$queryRawUnsafe<Array<{ userTbl: string | null; privacyTbl: string | null }>>(
    `SELECT
       COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
                CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS "userTbl",
       COALESCE(CASE WHEN to_regclass('trust."PrivacySettings"') IS NOT NULL THEN 'trust."PrivacySettings"' END,
                CASE WHEN to_regclass('public."PrivacySettings"') IS NOT NULL THEN 'public."PrivacySettings"' END) AS "privacyTbl"`,
  );
  return { userTbl: rows[0]?.userTbl ?? null, privacyTbl: rows[0]?.privacyTbl ?? null };
}

async function fetchPrivacySettingFallback(
  db: Prisma.TransactionClient | PrismaClient,
  privacyTbl: string | null,
  userId: string,
): Promise<boolean> {
  if (!privacyTbl) return false;
  const rows = await db.$queryRawUnsafe<Array<{ privateAccount: boolean }>>(
    `SELECT "privateAccount" FROM ${privacyTbl} WHERE "userId" = $1::uuid LIMIT 1`,
    userId,
  );
  return Boolean(rows[0]?.privateAccount);
}

export async function resolveAuthDisplayName(
  db: Prisma.TransactionClient | PrismaClient,
  userId: string,
): Promise<string> {
  const { userTbl } = await resolveOptionalCrossTables(db);
  if (!userTbl) return 'GenX User';
  const rows = await db.$queryRawUnsafe<Array<{ displayName: string }>>(
    `SELECT COALESCE(NULLIF(BTRIM(u.name), ''), NULLIF(BTRIM(u.username), ''), 'GenX User') AS "displayName"
     FROM ${userTbl} u
     WHERE u.id = $1::uuid
     LIMIT 1`,
    userId,
  );
  return rows[0]?.displayName ?? 'GenX User';
}

export async function followUser(
  prisma: PrismaClient,
  viewerId: string,
  targetId: string,
  idempotencyKey: string,
  isBlockedFn: (db: PrismaClient | Prisma.TransactionClient, a: string, b: string) => Promise<boolean>,
): Promise<FollowUserResult> {
  if (viewerId === targetId) throw new SelfFollowError();

  return prisma.$transaction(async (database: Prisma.TransactionClient): Promise<FollowUserResult> => {
    await database.$executeRawUnsafe(
      'SELECT pg_advisory_xact_lock(hashtext($1))',
      `follow:${viewerId}:${targetId}`,
    );
    const { userTbl, privacyTbl } = await resolveOptionalCrossTables(database);
    let viewerRow: AuthUserRow | undefined;
    let targetAuthRow: AuthUserRow | undefined;

    if (userTbl) {
      const authRows = await database.$queryRawUnsafe<AuthUserRow[]>(
        `SELECT id::text AS id, "accountType"::text AS "accountType", status::text AS status, name, username
         FROM ${userTbl}
         WHERE id IN ($1::uuid, $2::uuid)`,
        viewerId,
        targetId,
      );
      viewerRow = authRows.find((r) => r.id === viewerId);
      targetAuthRow = authRows.find((r) => r.id === targetId);
    }

    if (viewerRow && (viewerRow.accountType === 'ANONYMOUS' || viewerRow.status !== 'ACTIVE')) {
      throw new AnonymousFollowForbiddenError();
    }
    if (targetAuthRow && (targetAuthRow.accountType === 'ANONYMOUS' || targetAuthRow.status !== 'ACTIVE')) {
      throw new ProfileNotFoundError();
    }

    if (await isBlockedFn(database, viewerId, targetId)) {
      throw new RelationshipBlockedError();
    }

    const [profileRow, privacyFallback, relIn, existingRel, existingReq] = await Promise.all([
      database.profile.findUnique({ where: { userId: targetId }, select: { isPrivate: true } }),
      fetchPrivacySettingFallback(database, privacyTbl, targetId),
      database.relationship.findUnique({
        where: { sourceUserId_targetUserId: { sourceUserId: targetId, targetUserId: viewerId } },
        select: { status: true },
      }),
      database.relationship.findUnique({
        where: { sourceUserId_targetUserId: { sourceUserId: viewerId, targetUserId: targetId } },
        select: { status: true },
      }),
      database.followRequest.findUnique({
        where: { requesterId_targetId: { requesterId: viewerId, targetId: targetId } },
        select: { id: true, status: true },
      }),
    ]);

    if (!targetAuthRow && !profileRow) {
      throw new ProfileNotFoundError();
    }

    const targetIsPrivate = Boolean(profileRow ? profileRow.isPrivate : privacyFallback);
    const followsMe = relIn?.status === 'FOLLOWING';

    if (existingRel?.status === 'FOLLOWING') {
      return {
        state: 'FOLLOWING',
        status: 'FOLLOWING',
        targetIsPrivate,
        followsMe,
        viewerRelationship: followsMe ? 'MUTUAL' : 'FOLLOWING',
        changed: false,
      };
    }

    if (existingReq?.status === 'PENDING' || existingRel?.status === 'PENDING') {
      let reqId = existingReq?.id;
      if (!reqId) {
        const createdReq = await database.followRequest.upsert({
          where: { requesterId_targetId: { requesterId: viewerId, targetId } },
          create: { requesterId: viewerId, targetId, status: 'PENDING', declinedAt: null },
          update: { status: 'PENDING', declinedAt: null },
          select: { id: true },
        });
        reqId = createdReq.id;
      }
      if (existingRel?.status === 'PENDING') {
        await database.relationship.deleteMany({
          where: { sourceUserId: viewerId, targetUserId: targetId, status: 'PENDING' },
        });
      }
      return {
        state: 'REQUESTED',
        status: 'PENDING',
        targetIsPrivate: true,
        followsMe,
        followRequestId: reqId,
        viewerRelationship: 'REQUESTED',
        changed: false,
      };
    }

    const now = Date.now();
    const hourlyAttempts = await database.followRequestAttempt.count({
      where: { requesterId: viewerId, createdAt: { gte: new Date(now - ONE_HOUR_MS) } },
    });
    if (hourlyAttempts >= FOLLOW_ACTIONS_PER_HOUR_LIMIT) {
      throw new FollowRateLimitError();
    }

    if (targetIsPrivate) {
      const thirtyDayReqAttempts = await database.followRequestAttempt.count({
        where: {
          requesterId: viewerId,
          targetId,
          action: 'REQUEST',
          createdAt: { gte: new Date(now - THIRTY_DAYS_MS) },
        },
      });
      if (thirtyDayReqAttempts >= FOLLOW_REQUESTS_PER_30D_LIMIT) {
        throw new FollowRequestLimitError();
      }

      const req = await database.followRequest.upsert({
        where: { requesterId_targetId: { requesterId: viewerId, targetId } },
        create: { requesterId: viewerId, targetId, status: 'PENDING', declinedAt: null },
        update: { status: 'PENDING', declinedAt: null },
        select: { id: true },
      });

      await database.followRequestAttempt.create({
        data: { requesterId: viewerId, targetId, action: 'REQUEST' },
      });

      await database.outboxEvent.create({
        data: {
          topic: 'social.relationship.pending.v1',
          aggregateId: viewerId,
          payload: { sourceUserId: viewerId, targetUserId: targetId, followRequestId: req.id, idempotencyKey },
        },
      });

      return {
        state: 'REQUESTED',
        status: 'PENDING',
        targetIsPrivate: true,
        followsMe,
        followRequestId: req.id,
        viewerRelationship: 'REQUESTED',
        changed: true,
      };
    }

    await database.relationship.upsert({
      where: { sourceUserId_targetUserId: { sourceUserId: viewerId, targetUserId: targetId } },
      create: { sourceUserId: viewerId, targetUserId: targetId, status: 'FOLLOWING' },
      update: { status: 'FOLLOWING' },
    });

    await database.followRequestAttempt.create({
      data: { requesterId: viewerId, targetId, action: 'FOLLOW' },
    });

    await database.outboxEvent.create({
      data: {
        topic: 'social.relationship.following.v1',
        aggregateId: viewerId,
        payload: { sourceUserId: viewerId, targetUserId: targetId, idempotencyKey },
      },
    });

    return {
      state: 'FOLLOWING',
      status: 'FOLLOWING',
      targetIsPrivate: false,
      followsMe,
      viewerRelationship: followsMe ? 'MUTUAL' : 'FOLLOWING',
      changed: true,
    };
  });
}

export async function unfollowOrCancelUser(
  prisma: PrismaClient,
  viewerId: string,
  targetId: string,
  idempotencyKey: string,
): Promise<UnfollowOrCancelResult> {
  return prisma.$transaction(async (database: Prisma.TransactionClient): Promise<UnfollowOrCancelResult> => {
    await database.$executeRawUnsafe(
      'SELECT pg_advisory_xact_lock(hashtext($1))',
      `follow:${viewerId}:${targetId}`,
    );
    const [pendingReq, existingRel, targetProfile, relIn] = await Promise.all([
      database.followRequest.findFirst({
        where: { requesterId: viewerId, targetId, status: 'PENDING' },
        select: { id: true },
      }),
      database.relationship.findUnique({
        where: { sourceUserId_targetUserId: { sourceUserId: viewerId, targetUserId: targetId } },
        select: { status: true },
      }),
      database.profile.findUnique({ where: { userId: targetId }, select: { isPrivate: true } }),
      database.relationship.findUnique({
        where: { sourceUserId_targetUserId: { sourceUserId: targetId, targetUserId: viewerId } },
        select: { status: true },
      }),
    ]);

    const deletedRel = await database.relationship.deleteMany({
      where: { sourceUserId: viewerId, targetUserId: targetId },
    });
    const deletedReq = await database.followRequest.deleteMany({
      where: { requesterId: viewerId, targetId, status: 'PENDING' },
    });

    const unfollowed = existingRel?.status === 'FOLLOWING' && deletedRel.count > 0;
    const canceledRequest = Boolean(deletedReq.count > 0 || (existingRel?.status === 'PENDING' && deletedRel.count > 0));

    if (unfollowed) {
      await database.outboxEvent.create({
        data: {
          topic: 'social.unfollowed.v1',
          aggregateId: viewerId,
          payload: { sourceUserId: viewerId, targetUserId: targetId, idempotencyKey },
        },
      });
    } else if (canceledRequest) {
      await database.outboxEvent.create({
        data: {
          topic: 'social.follow-request.canceled.v1',
          aggregateId: viewerId,
          payload: { sourceUserId: viewerId, targetUserId: targetId, followRequestId: pendingReq?.id ?? null, idempotencyKey },
        },
      });
    }

    const followsMe = relIn?.status === 'FOLLOWING';
    const nextState: 'NONE' | 'FOLLOWS_YOU' = followsMe ? 'FOLLOWS_YOU' : 'NONE';
    return {
      state: nextState,
      status: 'NONE',
      targetIsPrivate: Boolean(targetProfile?.isPrivate),
      followsMe,
      viewerRelationship: nextState,
      unfollowed,
      canceledRequest,
      ...(pendingReq?.id && canceledRequest ? { canceledFollowRequestId: pendingReq.id } : {}),
    };
  });
}

export async function getFollowRequestsCountAndPrivacy(
  prisma: PrismaClient,
  userId: string,
): Promise<{ count: number; isPrivate: boolean }> {
  const { privacyTbl } = await resolveOptionalCrossTables(prisma);
  const [count, profile, privacyFallback] = await Promise.all([
    prisma.followRequest.count({ where: { targetId: userId, status: 'PENDING' } }),
    prisma.profile.findUnique({ where: { userId }, select: { isPrivate: true } }),
    fetchPrivacySettingFallback(prisma, privacyTbl, userId),
  ]);
  return {
    count,
    isPrivate: Boolean(profile ? profile.isPrivate : privacyFallback),
  };
}
