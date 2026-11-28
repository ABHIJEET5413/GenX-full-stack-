import type { PresenceVisibility } from './repository.js';
import { Prisma, type PrismaClient } from './generated/prisma/index.js';
import { findTargetUser, resolveProfileTables } from './profile-directory.js';

export type ProfileV2Record = {
  userId: string;
  username: string;
  name: string;
  bio: string | null;
  website: string | null;
  avatarObjectKey: string | null;
  avatarSmallObjectKey: string | null;
  avatarVersion: number;
  isPrivate: boolean;
  targetIsPrivate?: boolean;
  isOwnProfile: boolean;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  followStatus: 'NONE' | 'FOLLOWING' | 'PENDING';
  relationshipState?: 'NONE' | 'FOLLOWING' | 'REQUESTED' | 'FOLLOWS_YOU' | 'MUTUAL';
  followsMe: boolean;
  isCloseFriend: boolean;
  isMuted: boolean;
  isRestricted: boolean;
  isBlocked: boolean;
  canViewPosts: boolean;
  activeStoryId: string | null;
};

export type AvatarRecordUpdateResult = {
  oldAvatarMediaId: string | null;
  oldLargeObjectKey: string | null;
  oldSmallObjectKey: string | null;
  avatarVersion: number;
};

export type MyProfileEditMetaRecord = {
  userId: string;
  username: string;
  name: string;
  bio: string | null;
  website: string | null;
  avatarMediaId: string | null;
  avatarObjectKey: string | null;
  avatarSmallObjectKey: string | null;
  avatarVersion: number;
  email: string | null;
  dob: string | null;
  isPrivate: boolean;
  presenceVisibility: PresenceVisibility;
  usernameChangesRemaining: number;
  nextUsernameChangeAt: string | null;
};

export async function getProfileByUsernameOrId(
  prisma: PrismaClient,
  viewerId: string,
  identifier: string,
): Promise<ProfileV2Record | null> {
  const t = await resolveProfileTables(prisma);
  if (!t) return null;
  const target = await findTargetUser(prisma, t, identifier);
  if (!target) return null;

  if (viewerId !== target.userId) {
    const blocked = await prisma.block.findFirst({
      where: { OR: [{ sourceUserId: viewerId, targetUserId: target.userId }, { sourceUserId: target.userId, targetUserId: viewerId }] },
      select: { sourceUserId: true },
    });
    if (blocked) return null;
  }

  const isOwnProfile = viewerId === target.userId;
  const [relOut, reqOut, relIn, prefs, countsRows, storyRows] = await Promise.all([
    isOwnProfile
      ? Promise.resolve(null)
      : prisma.relationship.findUnique({ where: { sourceUserId_targetUserId: { sourceUserId: viewerId, targetUserId: target.userId } }, select: { status: true } }),
    isOwnProfile
      ? Promise.resolve(null)
      : prisma.followRequest.findUnique({ where: { requesterId_targetId: { requesterId: viewerId, targetId: target.userId } }, select: { status: true } }),
    isOwnProfile
      ? Promise.resolve(null)
      : prisma.relationship.findUnique({ where: { sourceUserId_targetUserId: { sourceUserId: target.userId, targetUserId: viewerId } }, select: { status: true } }),
    isOwnProfile
      ? Promise.resolve([])
      : prisma.relationshipPreference.findMany({ where: { sourceUserId: viewerId, targetUserId: target.userId }, select: { preference: true } }),
    prisma.$queryRawUnsafe<Array<{ followers: number; following: number; posts: number }>>(
      `SELECT
         (SELECT COUNT(*)::int FROM ${t.relTbl} r
          WHERE r."targetUserId" = $1::uuid AND r.status = 'FOLLOWING'
            AND NOT EXISTS (SELECT 1 FROM ${t.blockTbl} b WHERE (b."sourceUserId" = $1::uuid AND b."targetUserId" = r."sourceUserId") OR (b."sourceUserId" = r."sourceUserId" AND b."targetUserId" = $1::uuid))
            AND ($2::uuid = $1::uuid OR NOT EXISTS (SELECT 1 FROM ${t.blockTbl} b2 WHERE (b2."sourceUserId" = $2::uuid AND b2."targetUserId" = r."sourceUserId") OR (b2."sourceUserId" = r."sourceUserId" AND b2."targetUserId" = $2::uuid)))
         ) AS followers,
         (SELECT COUNT(*)::int FROM ${t.relTbl} r
          WHERE r."sourceUserId" = $1::uuid AND r.status = 'FOLLOWING'
            AND NOT EXISTS (SELECT 1 FROM ${t.blockTbl} b WHERE (b."sourceUserId" = $1::uuid AND b."targetUserId" = r."targetUserId") OR (b."sourceUserId" = r."targetUserId" AND b."targetUserId" = $1::uuid))
            AND ($2::uuid = $1::uuid OR NOT EXISTS (SELECT 1 FROM ${t.blockTbl} b2 WHERE (b2."sourceUserId" = $2::uuid AND b2."targetUserId" = r."targetUserId") OR (b2."sourceUserId" = r."targetUserId" AND b2."targetUserId" = $2::uuid)))
         ) AS following,
         ${t.postTbl ? `(SELECT COUNT(*)::int FROM ${t.postTbl} po WHERE po."authorId" = $1::uuid AND po.status = 'PUBLISHED')` : '0::int'} AS posts`,
      target.userId,
      viewerId,
    ),
    t.storyTbl
      ? prisma.$queryRawUnsafe<Array<{ id: string }>>(
          `SELECT s.id::text AS id
           FROM ${t.storyTbl} s
           WHERE s."authorId" = $1::uuid AND s."deletedAt" IS NULL AND s."expiresAt" > NOW()
             AND (
               $1::uuid = $2::uuid
               OR ((s.audience = 'PUBLIC' AND NOT $3::boolean) OR ((s.audience IN ('PUBLIC', 'FOLLOWERS')) AND EXISTS (SELECT 1 FROM ${t.relTbl} r WHERE r."sourceUserId" = $2::uuid AND r."targetUserId" = $1::uuid AND r.status = 'FOLLOWING')))
               OR (s.audience = 'CLOSE_FRIENDS' AND EXISTS (SELECT 1 FROM ${t.prefTbl} pr WHERE pr."sourceUserId" = $1::uuid AND pr."targetUserId" = $2::uuid AND pr.preference = 'CLOSE_FRIEND'))
               ${t.storyAudienceTbl ? `OR (s.audience = 'CUSTOM' AND EXISTS (SELECT 1 FROM ${t.storyAudienceTbl} sa WHERE sa."storyId" = s.id AND sa."userId" = $2::uuid))` : ''}
             )
           ORDER BY s."createdAt" DESC
           LIMIT 1`,
          target.userId,
          viewerId,
          target.isPrivate,
        )
      : Promise.resolve([]),
  ]);

  const followStatus: 'NONE' | 'FOLLOWING' | 'PENDING' =
    relOut?.status === 'FOLLOWING'
      ? 'FOLLOWING'
      : reqOut?.status === 'PENDING' || relOut?.status === 'PENDING'
        ? 'PENDING'
        : 'NONE';
  const followsMe = relIn?.status === 'FOLLOWING';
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
  const canViewPosts = isOwnProfile || !target.isPrivate || followStatus === 'FOLLOWING';
  const prefSet = new Set(prefs.map((p) => p.preference));
  const counts = countsRows[0] ?? { followers: 0, following: 0, posts: 0 };

  return {
    userId: target.userId,
    username: target.username,
    name: target.name,
    bio: target.bio,
    website: target.website,
    avatarObjectKey: target.avatarObjectKey,
    avatarSmallObjectKey: target.avatarSmallObjectKey,
    avatarVersion: target.avatarVersion,
    isPrivate: target.isPrivate,
    targetIsPrivate: target.isPrivate,
    isOwnProfile,
    postsCount: Number(counts.posts ?? 0),
    followersCount: Number(counts.followers ?? 0),
    followingCount: Number(counts.following ?? 0),
    followStatus,
    relationshipState,
    followsMe,
    isCloseFriend: prefSet.has('CLOSE_FRIEND'),
    isMuted: prefSet.has('MUTE'),
    isRestricted: prefSet.has('RESTRICT'),
    isBlocked: false,
    canViewPosts,
    activeStoryId: storyRows[0]?.id ?? null,
  };
}

export async function getMyProfileEditMetaTx(prisma: PrismaClient, ownerId: string): Promise<MyProfileEditMetaRecord | null> {
  const t = await resolveProfileTables(prisma);
  if (!t) return null;
  const mediaJoin = t.mediaTbl ? `LEFT JOIN ${t.mediaTbl} ma ON ma.id = p."avatarMediaId" AND ma.status = 'READY'` : '';
  const privJoin = t.privacyTbl ? `LEFT JOIN ${t.privacyTbl} ps ON ps."userId" = u.id` : '';
  const rows = await prisma.$queryRawUnsafe<Array<{
    userId: string;
    username: string;
    name: string;
    bio: string | null;
    website: string | null;
    avatarMediaId: string | null;
    avatarObjectKey: string | null;
    avatarSmallObjectKey: string | null;
    avatarVersion: number;
    email: string | null;
    dob: Date | null;
    birthDate: Date | null;
    isPrivate: boolean;
    presenceVisibility: string | null;
  }>>(
    `SELECT u.id::text AS "userId",
            u.username,
            COALESCE(NULLIF(TRIM(p."displayName"), ''), NULLIF(TRIM(u.name), ''), u.username) AS name,
            p.bio,
            p.website,
            p."avatarMediaId"::text AS "avatarMediaId",
            ${t.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
            p."avatarSmallObjectKey",
            COALESCE(p."avatarVersion", 0)::int AS "avatarVersion",
            u.email,
            u.dob,
            u."birthDate",
            ${t.privacyTbl ? 'COALESCE(p."isPrivate", ps."privateAccount", false)' : 'COALESCE(p."isPrivate", false)'} AS "isPrivate",
            p."presenceVisibility"
     FROM ${t.userTbl} u
     LEFT JOIN ${t.profileTbl} p ON p."userId" = u.id
     ${privJoin}
     ${mediaJoin}
     WHERE u.id = $1::uuid
     LIMIT 1`,
    ownerId,
  );
  const row = rows[0];
  if (!row) return null;

  let remaining = 2;
  let nextAllowedAt: string | null = null;
  if (t.usernameChangeTbl) {
    const cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1_000);
    const changes = await prisma.$queryRawUnsafe<Array<{ changedAt: Date }>>(
      `SELECT "changedAt" FROM ${t.usernameChangeTbl} WHERE "userId" = $1::uuid AND "changedAt" > $2 ORDER BY "changedAt" ASC`,
      ownerId,
      cutoff,
    );
    remaining = Math.max(0, 2 - changes.length);
    if (remaining === 0 && changes[0]) {
      nextAllowedAt = new Date(new Date(changes[0].changedAt).getTime() + 14 * 24 * 60 * 60 * 1_000).toISOString();
    }
  }

  const effectiveDob = row.dob ?? row.birthDate;
  return {
    userId: row.userId,
    username: row.username,
    name: row.name,
    bio: row.bio ?? null,
    website: row.website ?? null,
    avatarMediaId: row.avatarMediaId ?? null,
    avatarObjectKey: row.avatarObjectKey ?? null,
    avatarSmallObjectKey: row.avatarSmallObjectKey ?? null,
    avatarVersion: Number(row.avatarVersion ?? 0),
    email: row.email ?? null,
    dob: effectiveDob ? new Date(effectiveDob).toISOString().slice(0, 10) : null,
    isPrivate: Boolean(row.isPrivate),
    presenceVisibility: (row.presenceVisibility as PresenceVisibility | null) ?? 'EVERYONE',
    usernameChangesRemaining: remaining,
    nextUsernameChangeAt: nextAllowedAt,
  };
}

export async function getUserAvatarKeysTx(
  prisma: PrismaClient,
  userId: string,
): Promise<{ avatarObjectKey: string | null; avatarSmallObjectKey: string | null; avatarVersion: number }> {
  const t = await resolveProfileTables(prisma);
  if (!t) return { avatarObjectKey: null, avatarSmallObjectKey: null, avatarVersion: 0 };
  const mediaJoin = t.mediaTbl ? `LEFT JOIN ${t.mediaTbl} ma ON ma.id = p."avatarMediaId" AND ma.status = 'READY'` : '';
  const rows = await prisma.$queryRawUnsafe<Array<{ avatarObjectKey: string | null; avatarSmallObjectKey: string | null; avatarVersion: number }>>(
    `SELECT ${t.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
            p."avatarSmallObjectKey",
            COALESCE(p."avatarVersion", 0)::int AS "avatarVersion"
     FROM ${t.profileTbl} p
     ${mediaJoin}
     WHERE p."userId" = $1::uuid
     LIMIT 1`,
    userId,
  );
  const r = rows[0];
  return {
    avatarObjectKey: r?.avatarObjectKey ?? null,
    avatarSmallObjectKey: r?.avatarSmallObjectKey ?? null,
    avatarVersion: Number(r?.avatarVersion ?? 0),
  };
}

export async function updateMyProfileDetailsTx(
  prisma: PrismaClient,
  ownerId: string,
  input: { displayName: string; bio: string | null; website: string | null; isTeen: boolean },
): Promise<void> {
  await prisma.profile.upsert({
    where: { userId: ownerId },
    create: {
      userId: ownerId,
      displayName: input.displayName,
      bio: input.bio,
      website: input.website,
      isPrivate: input.isTeen,
      isTeen: input.isTeen,
    },
    update: {
      displayName: input.displayName,
      bio: input.bio,
      website: input.website,
      isTeen: input.isTeen,
    },
  });
}

export async function setMyAvatarRecordTx(
  prisma: PrismaClient,
  ownerId: string,
  next: { mediaId: string; smallObjectKey: string } | null,
): Promise<AvatarRecordUpdateResult> {
  const t = await resolveProfileTables(prisma);
  return prisma.$transaction(async (db: Prisma.TransactionClient) => {
    const existing = await db.profile.findUnique({
      where: { userId: ownerId },
      select: { avatarMediaId: true, avatarSmallObjectKey: true, avatarVersion: true },
    });
    let oldLargeObjectKey: string | null = null;
    if (existing?.avatarMediaId && t?.mediaTbl) {
      const mediaRows = await db.$queryRawUnsafe<Array<{ objectKey: string }>>(
        `SELECT "objectKey" FROM ${t.mediaTbl} WHERE id = $1::uuid LIMIT 1`,
        existing.avatarMediaId,
      );
      oldLargeObjectKey = mediaRows[0]?.objectKey ?? null;
    }

    const nextVersion = (existing?.avatarVersion ?? 0) + 1;
    let displayName = 'User';
    if (!existing && t?.userTbl) {
      const uRows = await db.$queryRawUnsafe<Array<{ name: string | null; username: string }>>(
        `SELECT name, username FROM ${t.userTbl} WHERE id = $1::uuid LIMIT 1`,
        ownerId,
      );
      displayName = uRows[0]?.name?.trim() || uRows[0]?.username || 'User';
    }

    await db.profile.upsert({
      where: { userId: ownerId },
      create: {
        userId: ownerId,
        displayName,
        avatarMediaId: next?.mediaId ?? null,
        avatarSmallObjectKey: next?.smallObjectKey ?? null,
        avatarVersion: nextVersion,
      },
      update: {
        avatarMediaId: next?.mediaId ?? null,
        avatarSmallObjectKey: next?.smallObjectKey ?? null,
        avatarVersion: nextVersion,
      },
    });

    return {
      oldAvatarMediaId: existing?.avatarMediaId ?? null,
      oldLargeObjectKey,
      oldSmallObjectKey: existing?.avatarSmallObjectKey ?? null,
      avatarVersion: nextVersion,
    };
  });
}
