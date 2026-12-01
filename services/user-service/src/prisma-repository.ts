import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import { listBlockedWithProfiles } from './blocked-users.js';
import {
  listDirectoryUsers as listDirectoryUsersQuery,
  removeFollowerTx,
  type DirectoryUsersPageRecord,
} from './profile-directory.js';
import {
  getMyProfileEditMetaTx,
  getProfileByUsernameOrId,
  getUserAvatarKeysTx,
  setMyAvatarRecordTx,
  updateMyProfileDetailsTx,
  type AvatarRecordUpdateResult,
  type MyProfileEditMetaRecord,
  type ProfileV2Record,
} from './profile-v2.js';
import {
  followUser,
  getFollowRequestsCountAndPrivacy,
  unfollowOrCancelUser,
} from './follow-user.js';
import {
  decodeUserCursor,
  followWithMetaTx,
  listFollowRequestsRich,
  paginateUserCursor,
  profileSelect,
  respondFollowRequestByIdTx,
  toPublicProfile,
  updatePrivacyFlagTx,
  type ProfileRow,
} from './follow-requests.js';
import type {
  BlockedUsersPage,
  FollowDetailedResult,
  FollowRequestAction,
  FollowRequestByIdResult,
  FollowRequestResult,
  FollowRequestsRichPage,
  PreferencePage,
  PresenceVisibility,
  PresenceVisibilityResult,
  Profile,
  ProfileUpdate,
  RelationshipPage,
  RelationshipPreference,
  RelationshipStatus,
  UnfollowDetailedResult,
  UserRepository,
  VerificationRequestRecord
} from './repository.js';
import {
  FollowRequestConflictError,
  FollowRequestNotFoundError,
  ProfileNotFoundError,
  RelationshipBlockedError
} from './repository.js';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async isReady(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  async updateProfile(userId: string, input: ProfileUpdate, isTeen: boolean): Promise<void> {
    const profile = {
      displayName: input.displayName,
      bio: input.bio ?? null,
      avatarMediaId: input.avatarMediaId ?? null,
      isPrivate: isTeen || input.isPrivate,
      isTeen
    };
    await this.prisma.profile.upsert({ where: { userId }, create: { userId, ...profile }, update: profile });
  }

  async getProfile(userId: string): Promise<Profile | null> {
    const row = await this.prisma.profile.findUnique({ where: { userId }, select: profileSelect });
    return row ? this.toProfile(row) : null;
  }

  async getProfileForViewer(viewerUserId: string, targetUserId: string): Promise<Profile | null> {
    const profile = await this.getProfile(targetUserId);
    if (!profile) return null;
    if (await this.isBlocked(this.prisma, viewerUserId, targetUserId)) return null;
    if (!profile.isPrivate || viewerUserId === targetUserId) return { ...profile, canViewFullProfile: true };
    const follows = await this.prisma.relationship.findUnique({
      where: { sourceUserId_targetUserId: { sourceUserId: viewerUserId, targetUserId } },
      select: { status: true }
    });
    const canViewFullProfile = follows?.status === 'FOLLOWING';
    const { presenceVisibility: _presenceVisibility, ...publicFields } = profile;
    return { ...publicFields, bio: canViewFullProfile ? profile.bio : null, canViewFullProfile };
  }

  async canInteract(sourceUserId: string, targetUserId: string): Promise<boolean> {
    return !(await this.isBlocked(this.prisma, sourceUserId, targetUserId));
  }

  async suggestProfiles(userId: string, limit: number): Promise<Profile[]> {
    const [relationships, blocks] = await Promise.all([
      this.prisma.relationship.findMany({ where: { sourceUserId: userId }, select: { targetUserId: true } }),
      this.prisma.block.findMany({
        where: { OR: [{ sourceUserId: userId }, { targetUserId: userId }] },
        select: { sourceUserId: true, targetUserId: true }
      })
    ]);
    const excluded = new Set([userId, ...relationships.map((relationship) => relationship.targetUserId)]);
    for (const block of blocks) excluded.add(block.sourceUserId === userId ? block.targetUserId : block.sourceUserId);
    const profiles = await this.prisma.profile.findMany({
      where: { isPrivate: false },
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit * 4, 200),
      select: profileSelect
    });
    return profiles.filter((profile) => !excluded.has(profile.userId)).slice(0, limit).map((row) => this.toProfile(row));
  }

  async follow(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<RelationshipStatus> {
    const res = await this.followDetailed(sourceUserId, targetUserId, idempotencyKey);
    return res.status;
  }

  async followDetailed(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<FollowDetailedResult> {
    return followUser(this.prisma, sourceUserId, targetUserId, idempotencyKey, this.isBlocked.bind(this));
  }

  async unfollow(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<void> {
    await unfollowOrCancelUser(this.prisma, sourceUserId, targetUserId, idempotencyKey);
  }

  async unfollowOrCancel(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<UnfollowDetailedResult> {
    return unfollowOrCancelUser(this.prisma, sourceUserId, targetUserId, idempotencyKey);
  }

  async getFollowRequestsCount(userId: string): Promise<{ count: number; isPrivate: boolean }> {
    return getFollowRequestsCountAndPrivacy(this.prisma, userId);
  }

  async block(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      await database.block.upsert({
        where: { sourceUserId_targetUserId: { sourceUserId, targetUserId } },
        create: { sourceUserId, targetUserId },
        update: {}
      });
      await database.relationship.deleteMany({
        where: { OR: [{ sourceUserId, targetUserId }, { sourceUserId: targetUserId, targetUserId: sourceUserId }] }
      });
      await database.followRequest.deleteMany({
        where: { OR: [{ requesterId: sourceUserId, targetId: targetUserId }, { requesterId: targetUserId, targetId: sourceUserId }] }
      });
      await database.outboxEvent.create({ data: { topic: 'social.user.blocked.v1', aggregateId: sourceUserId, payload: { sourceUserId, targetUserId, idempotencyKey } } });
    });
  }

  async unblock(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const deleted = await database.block.deleteMany({ where: { sourceUserId, targetUserId } });
      if (deleted.count > 0) {
        await database.outboxEvent.create({ data: { topic: 'social.unblocked.v1', aggregateId: sourceUserId, payload: { sourceUserId, targetUserId, idempotencyKey } } });
      }
    });
  }

  async listFollowers(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage> {
    return this.listIncoming(userId, 'FOLLOWING', cursor, limit);
  }

  async listFollowRequests(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.followRequest.findMany({
      where: {
        targetId: userId,
        status: 'PENDING',
        ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, requesterId: { lt: key.userId } }] } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { requesterId: 'desc' }],
      take: limit + 1,
    });
    return this.paginate(
      rows.map((row) => ({ userId: row.requesterId, status: 'PENDING' as RelationshipStatus, createdAt: row.createdAt })),
      limit,
    );
  }

  async listFollowing(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.relationship.findMany({
      where: {
        sourceUserId: userId,
        status: 'FOLLOWING',
        ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, targetUserId: { lt: key.userId } }] } : {})
      },
      orderBy: [{ createdAt: 'desc' }, { targetUserId: 'desc' }],
      take: limit + 1
    });
    return this.paginate(rows.map((row) => ({ userId: row.targetUserId, status: row.status as RelationshipStatus, createdAt: row.createdAt })), limit);
  }

  async respondFollowRequest(
    userId: string,
    requesterId: string,
    action: FollowRequestAction,
    idempotencyKey: string
  ): Promise<FollowRequestResult> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient): Promise<FollowRequestResult> => {
      const prior = await database.followRequestOperation.findUnique({
        where: { userId_idempotencyKey: { userId, idempotencyKey } },
        select: { requesterId: true, action: true }
      });
      if (prior) {
        if (prior.requesterId !== requesterId || prior.action !== action) throw new FollowRequestConflictError();
        return { status: prior.action === 'ACCEPT' ? ('FOLLOWING' as const) : ('DECLINED' as const) };
      }
      if (await this.isBlocked(database, userId, requesterId)) throw new RelationshipBlockedError();
      const [existingRel, existingReq] = await Promise.all([
        database.relationship.findUnique({
          where: { sourceUserId_targetUserId: { sourceUserId: requesterId, targetUserId: userId } },
          select: { status: true },
        }),
        database.followRequest.findUnique({
          where: { requesterId_targetId: { requesterId, targetId: userId } },
          select: { status: true },
        }),
      ]);
      const isPending = existingReq?.status === 'PENDING' || existingRel?.status === 'PENDING';
      if (!isPending) throw new FollowRequestNotFoundError();
      if (action === 'ACCEPT') {
        await database.relationship.upsert({
          where: { sourceUserId_targetUserId: { sourceUserId: requesterId, targetUserId: userId } },
          create: { sourceUserId: requesterId, targetUserId: userId, status: 'FOLLOWING' },
          update: { status: 'FOLLOWING' },
        });
        await database.followRequest.upsert({
          where: { requesterId_targetId: { requesterId, targetId: userId } },
          create: { requesterId, targetId: userId, status: 'ACCEPTED', declinedAt: null },
          update: { status: 'ACCEPTED', declinedAt: null },
        });
      } else {
        await database.relationship.deleteMany({
          where: { sourceUserId: requesterId, targetUserId: userId, status: 'PENDING' },
        });
        await database.followRequest.deleteMany({
          where: { requesterId, targetId: userId, status: 'PENDING' },
        });
      }
      await database.followRequestOperation.create({ data: { userId, idempotencyKey, requesterId, action } });
      await database.outboxEvent.create({ data: { topic: 'social.follow.responded.v1', aggregateId: userId, payload: { requesterId, targetUserId: userId, action, idempotencyKey } } });
      return { status: action === 'ACCEPT' ? 'FOLLOWING' : 'DECLINED' };
    });
  }

  async listFollowRequestsRich(userId: string, cursor: string | undefined, limit: number): Promise<FollowRequestsRichPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    return listFollowRequestsRich(this.prisma, userId, key ? { createdAt: key.createdAt, id: key.userId } : undefined, limit, (ts, id) => Buffer.from(JSON.stringify([ts.toISOString(), id])).toString('base64url'));
  }

  respondFollowRequestById(userId: string, requestId: string, action: FollowRequestAction): Promise<FollowRequestByIdResult> {
    return respondFollowRequestByIdTx(this.prisma, userId, requestId, action, this.isBlocked.bind(this));
  }

  updatePrivacyFlag(userId: string, isPrivate: boolean): Promise<{ autoAccepted: Array<{ followRequestId: string; requesterId: string }> }> {
    return updatePrivacyFlagTx(this.prisma, userId, isPrivate);
  }

  async setPreference(sourceUserId: string, targetUserId: string, preference: RelationshipPreference, idempotencyKey: string): Promise<void> {
    if (sourceUserId === targetUserId) throw new RelationshipBlockedError();
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      if (await this.isBlocked(database, sourceUserId, targetUserId)) throw new RelationshipBlockedError();
      await database.relationshipPreference.upsert({
        where: { sourceUserId_targetUserId_preference: { sourceUserId, targetUserId, preference } },
        create: { sourceUserId, targetUserId, preference },
        update: {}
      });
      await database.outboxEvent.create({ data: { topic: `social.relationship.preference.${preference.toLowerCase()}.v1`, aggregateId: sourceUserId, payload: { sourceUserId, targetUserId, preference, idempotencyKey } } });
    });
  }

  async removePreference(sourceUserId: string, targetUserId: string, preference: RelationshipPreference, idempotencyKey: string): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const deleted = await database.relationshipPreference.deleteMany({ where: { sourceUserId, targetUserId, preference } });
      if (deleted.count > 0) {
        await database.outboxEvent.create({ data: { topic: `social.relationship.preference.${preference.toLowerCase()}.removed.v1`, aggregateId: sourceUserId, payload: { sourceUserId, targetUserId, preference, idempotencyKey } } });
      }
    });
  }

  async listPreferences(userId: string, preference: RelationshipPreference, cursor: string | undefined, limit: number): Promise<PreferencePage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.relationshipPreference.findMany({
      where: { sourceUserId: userId, preference, ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, targetUserId: { lt: key.userId } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { targetUserId: 'desc' }],
      take: limit + 1
    });
    return this.paginate(rows.map((row) => ({ userId: row.targetUserId, preference: row.preference as RelationshipPreference, createdAt: row.createdAt })), limit);
  }

  async requestVerification(userId: string, reason: string, idempotencyKey: string): Promise<VerificationRequestRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient): Promise<VerificationRequestRecord> => {
      const record = await database.verificationRequest.upsert({
        where: { userId },
        create: { userId, reason, status: 'PENDING' },
        update: { reason, status: 'PENDING' }
      });
      await database.profile.updateMany({ where: { userId, verifiedBadge: false }, data: { verificationStatus: 'PENDING' } });
      await database.outboxEvent.create({ data: { topic: 'social.verification.requested.v1', aggregateId: userId, payload: { requestId: record.id, userId, status: record.status, idempotencyKey } } });
      return record;
    });
  }

  async updatePresenceVisibility(userId: string, visibility: PresenceVisibility): Promise<void> {
    const updated = await this.prisma.profile.updateMany({ where: { userId }, data: { presenceVisibility: visibility } });
    if (updated.count === 0) throw new ProfileNotFoundError();
  }

  async getPresenceVisibility(viewerUserId: string, targetUserId: string): Promise<PresenceVisibilityResult | null> {
    const profile = await this.prisma.profile.findUnique({ where: { userId: targetUserId }, select: { presenceVisibility: true } });
    if (!profile) return null;
    const visibility = profile.presenceVisibility as PresenceVisibility;
    if (viewerUserId === targetUserId) return { userId: targetUserId, visibility, canViewPresence: true };
    if (await this.isBlocked(this.prisma, viewerUserId, targetUserId)) return { userId: targetUserId, visibility: 'NOBODY', canViewPresence: false };
    if (visibility === 'EVERYONE') return { userId: targetUserId, visibility, canViewPresence: true };
    if (visibility === 'NOBODY') return { userId: targetUserId, visibility, canViewPresence: false };
    const follows = await this.prisma.relationship.findUnique({
      where: { sourceUserId_targetUserId: { sourceUserId: viewerUserId, targetUserId } },
      select: { status: true }
    });
    return { userId: targetUserId, visibility, canViewPresence: follows?.status === 'FOLLOWING' };
  }

  private async listIncoming(
    userId: string,
    status: RelationshipStatus,
    cursor: string | undefined,
    limit: number
  ): Promise<RelationshipPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.relationship.findMany({
      where: {
        targetUserId: userId,
        status,
        ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, sourceUserId: { lt: key.userId } }] } : {})
      },
      orderBy: [{ createdAt: 'desc' }, { sourceUserId: 'desc' }],
      take: limit + 1
    });
    return this.paginate(rows.map((row) => ({ userId: row.sourceUserId, status: row.status as RelationshipStatus, createdAt: row.createdAt })), limit);
  }

  private async isBlocked(db: PrismaClient | Prisma.TransactionClient, userA: string, userB: string): Promise<boolean> {
    if (userA === userB) return false;
    const block = await db.block.findFirst({
      where: { OR: [{ sourceUserId: userA, targetUserId: userB }, { sourceUserId: userB, targetUserId: userA }] },
      select: { sourceUserId: true }
    });
    return Boolean(block);
  }

  private toProfile(row: ProfileRow): Profile { return toPublicProfile(row); }
  private paginate<T extends { userId: string; createdAt: Date }>(items: T[], limit: number) { return paginateUserCursor(items, limit); }
  private decodeCursor(cursor: string) { return decodeUserCursor(cursor); }

  listBlocked(userId: string, cursor: string | undefined, limit: number): Promise<BlockedUsersPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    return listBlockedWithProfiles(this.prisma, userId, key ? { createdAt: key.createdAt, id: key.userId } : undefined, limit, (ts, id) => Buffer.from(JSON.stringify([ts.toISOString(), id])).toString('base64url'));
  }

  getProfileV2(viewerId: string, identifier: string): Promise<ProfileV2Record | null> { return getProfileByUsernameOrId(this.prisma, viewerId, identifier); }
  listDirectoryUsers(viewerId: string, identifier: string, kind: 'followers' | 'following', q: string | undefined, cursor: string | undefined, limit: number): Promise<DirectoryUsersPageRecord | null> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    return listDirectoryUsersQuery(this.prisma, viewerId, identifier, kind, q, key, limit, (ts, id) => Buffer.from(JSON.stringify([ts.toISOString(), id])).toString('base64url'));
  }
  removeFollower(ownerId: string, followerUserId: string): Promise<void> { return removeFollowerTx(this.prisma, ownerId, followerUserId); }
  getMyProfileEditMeta(ownerId: string): Promise<MyProfileEditMetaRecord | null> { return getMyProfileEditMetaTx(this.prisma, ownerId); }
  updateMyProfileDetails(ownerId: string, input: { displayName: string; bio: string | null; website: string | null; isTeen: boolean }): Promise<void> {
    return updateMyProfileDetailsTx(this.prisma, ownerId, input);
  }
  setMyAvatarRecord(ownerId: string, next: { mediaId: string; smallObjectKey: string } | null): Promise<AvatarRecordUpdateResult> {
    return setMyAvatarRecordTx(this.prisma, ownerId, next);
  }
  getAvatarKeys(userId: string) { return getUserAvatarKeysTx(this.prisma, userId); }

  async getWatchContext(userId: string): Promise<{ followerIds: string[]; followingIds: string[]; blockedUserIds: string[] }> {
    const [followers, following, blocks] = await Promise.all([
      this.prisma.relationship.findMany({ where: { targetUserId: userId, status: 'FOLLOWING' }, select: { sourceUserId: true }, take: 500 }),
      this.prisma.relationship.findMany({ where: { sourceUserId: userId, status: 'FOLLOWING' }, select: { targetUserId: true }, take: 500 }),
      this.prisma.block.findMany({ where: { OR: [{ sourceUserId: userId }, { targetUserId: userId }] }, select: { sourceUserId: true, targetUserId: true }, take: 500 }),
    ]);
    const blocked = new Set<string>();
    for (const b of blocks) blocked.add(b.sourceUserId === userId ? b.targetUserId : b.sourceUserId);
    return {
      followerIds: followers.map((r) => r.sourceUserId),
      followingIds: following.map((r) => r.targetUserId),
      blockedUserIds: [...blocked],
    };
  }
}
