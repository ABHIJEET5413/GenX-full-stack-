import type { z } from 'zod';
import type { profileUpdateSchema } from '@genx/shared-types';
import type { DirectoryUsersPageRecord } from './profile-directory.js';
import type { AvatarRecordUpdateResult, MyProfileEditMetaRecord, ProfileV2Record } from './profile-v2.js';

export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
export type RelationshipStatus = 'FOLLOWING' | 'PENDING';
export type ViewerRelationshipState = 'NONE' | 'FOLLOWING' | 'REQUESTED' | 'FOLLOWS_YOU' | 'MUTUAL';
export type FollowRequestAction = 'ACCEPT' | 'DECLINE';
export type FollowRequestResult = { status: 'FOLLOWING' | 'DECLINED' };
export type FollowDetailedResult = {
  status: RelationshipStatus;
  followRequestId?: string;
  state?: 'FOLLOWING' | 'REQUESTED';
  targetIsPrivate?: boolean;
  followsMe?: boolean;
  viewerRelationship?: 'FOLLOWING' | 'REQUESTED' | 'MUTUAL';
};
export type UnfollowDetailedResult = {
  state: 'NONE' | 'FOLLOWS_YOU';
  status: 'NONE';
  targetIsPrivate: boolean;
  followsMe: boolean;
  viewerRelationship: 'NONE' | 'FOLLOWS_YOU';
  unfollowed: boolean;
  canceledRequest: boolean;
  canceledFollowRequestId?: string;
};
export type FollowRequestByIdResult = { status: 'FOLLOWING' | 'DECLINED'; requesterId: string; requestId: string };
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
export type FollowRequestsRichPage = { items: FollowRequestRichItem[]; nextCursor?: string };
export type RelationshipEdge = { userId: string; status: RelationshipStatus; createdAt: Date };
export type RelationshipPage = { items: RelationshipEdge[]; nextCursor?: string };
export type BlockedUserItem = {
  userId: string;
  username: string;
  name: string;
  avatarObjectKey: string | null;
  avatarUrl: string | null;
  blockedAt: Date;
};
export type BlockedUsersPage = { items: BlockedUserItem[]; nextCursor?: string };
export type RelationshipPreference = 'MUTE' | 'RESTRICT' | 'CLOSE_FRIEND';
export type PreferenceEdge = { userId: string; preference: RelationshipPreference; createdAt: Date };
export type PreferencePage = { items: PreferenceEdge[]; nextCursor?: string };
export type PresenceVisibility = 'EVERYONE' | 'FOLLOWERS' | 'NOBODY';
export type PresenceVisibilityResult = { userId: string; visibility: PresenceVisibility; canViewPresence: boolean };
export type VerificationRequestRecord = { id: string; userId: string; reason: string; status: string; createdAt: Date; updatedAt: Date };
export type Profile = {
  userId: string;
  displayName: string;
  bio: string | null;
  avatarMediaId: string | null;
  verifiedBadge: boolean;
  verificationStatus?: string;
  presenceVisibility?: PresenceVisibility;
  isPrivate: boolean;
  canViewFullProfile?: boolean;
};

export interface UserRepository {
  updateProfile(userId: string, input: ProfileUpdate, isTeen: boolean): Promise<void>;
  getProfile(userId: string): Promise<Profile | null>;
  getProfileForViewer(viewerUserId: string, targetUserId: string): Promise<Profile | null>;
  canInteract(sourceUserId: string, targetUserId: string): Promise<boolean>;
  suggestProfiles(userId: string, limit: number): Promise<Profile[]>;
  follow(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<RelationshipStatus>;
  block(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<void>;
  listFollowers(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage>;
  listFollowing(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage>;
  setPreference(sourceUserId: string, targetUserId: string, preference: RelationshipPreference, idempotencyKey: string): Promise<void>;
  isReady(): Promise<boolean>;
  unfollow?(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<void>;
  unblock?(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<void>;
  listBlocked?(userId: string, cursor: string | undefined, limit: number): Promise<BlockedUsersPage>;
  removePreference?(sourceUserId: string, targetUserId: string, preference: RelationshipPreference, idempotencyKey: string): Promise<void>;
  listFollowRequests?(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage>;
  listFollowRequestsRich?(userId: string, cursor: string | undefined, limit: number): Promise<FollowRequestsRichPage>;
  followDetailed?(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<FollowDetailedResult>;
  unfollowOrCancel?(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<UnfollowDetailedResult>;
  getFollowRequestsCount?(userId: string): Promise<{ count: number; isPrivate: boolean }>;
  respondFollowRequest?(userId: string, requesterId: string, action: FollowRequestAction, idempotencyKey: string): Promise<FollowRequestResult>;
  respondFollowRequestById?(userId: string, requestId: string, action: FollowRequestAction): Promise<FollowRequestByIdResult>;
  updatePrivacyFlag?(userId: string, isPrivate: boolean): Promise<{ autoAccepted: Array<{ followRequestId: string; requesterId: string }> }>;
  listPreferences?(userId: string, preference: RelationshipPreference, cursor: string | undefined, limit: number): Promise<PreferencePage>;
  requestVerification?(userId: string, reason: string, idempotencyKey: string): Promise<VerificationRequestRecord>;
  updatePresenceVisibility?(userId: string, visibility: PresenceVisibility): Promise<void>;
  getPresenceVisibility?(viewerUserId: string, targetUserId: string): Promise<PresenceVisibilityResult | null>;
  getProfileV2?(viewerId: string, identifier: string): Promise<ProfileV2Record | null>;
  listDirectoryUsers?(
    viewerId: string,
    identifier: string,
    kind: 'followers' | 'following',
    q: string | undefined,
    cursor: string | undefined,
    limit: number,
  ): Promise<DirectoryUsersPageRecord | null>;
  removeFollower?(ownerId: string, followerUserId: string): Promise<void>;
  getMyProfileEditMeta?(ownerId: string): Promise<MyProfileEditMetaRecord | null>;
  updateMyProfileDetails?(
    ownerId: string,
    input: { displayName: string; bio: string | null; website: string | null; isTeen: boolean },
  ): Promise<void>;
  setMyAvatarRecord?(
    ownerId: string,
    next: { mediaId: string; smallObjectKey: string } | null,
  ): Promise<AvatarRecordUpdateResult>;
  getAvatarKeys?(
    userId: string,
  ): Promise<{ avatarObjectKey: string | null; avatarSmallObjectKey: string | null; avatarVersion: number }>;
  getWatchContext?(
    userId: string,
  ): Promise<{ followerIds: string[]; followingIds: string[]; blockedUserIds: string[] }>;
}

export class RelationshipBlockedError extends Error { constructor() { super('Blocked users cannot interact'); } }
export class SelfFollowError extends Error { constructor() { super('You cannot follow yourself'); } }
export class AnonymousFollowForbiddenError extends Error { constructor() { super('Complete your account to follow users'); } }
export class FollowRateLimitError extends Error { constructor() { super('Follow rate limit exceeded. Please try again later.'); } }
export class FollowRequestLimitError extends Error { constructor() { super('Maximum follow requests to this account reached.'); } }
export class FollowRequestNotFoundError extends Error { constructor() { super('Follow request not found'); } }
export class FollowRequestConflictError extends Error { constructor() { super('Follow request idempotency conflict'); } }
export class FollowRequestCooldownError extends Error { constructor() { super('Please wait before requesting to follow again'); } }
export class FollowRequestForbiddenError extends Error { constructor() { super('Not allowed to respond to this follow request'); } }
export class ProfileNotFoundError extends Error { constructor() { super('Profile not found'); } }

export class UnavailableUserRepository implements UserRepository {
  async updateProfile(): Promise<void> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async getProfile(): Promise<Profile | null> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async getProfileForViewer(): Promise<Profile | null> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async canInteract(): Promise<boolean> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async suggestProfiles(): Promise<Profile[]> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async follow(): Promise<RelationshipStatus> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async block(): Promise<void> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async listFollowers(): Promise<RelationshipPage> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async listFollowing(): Promise<RelationshipPage> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async setPreference(): Promise<void> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async unfollow(): Promise<void> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async unblock(): Promise<void> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async listBlocked(): Promise<BlockedUsersPage> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async removePreference(): Promise<void> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async listFollowRequests(): Promise<RelationshipPage> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async listFollowRequestsRich(): Promise<FollowRequestsRichPage> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async followDetailed(): Promise<FollowDetailedResult> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async respondFollowRequest(): Promise<FollowRequestResult> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async respondFollowRequestById(): Promise<FollowRequestByIdResult> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async updatePrivacyFlag(): Promise<{ autoAccepted: Array<{ followRequestId: string; requesterId: string }> }> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async listPreferences(): Promise<PreferencePage> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async requestVerification(): Promise<VerificationRequestRecord> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async updatePresenceVisibility(): Promise<void> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async getPresenceVisibility(): Promise<PresenceVisibilityResult | null> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async isReady(): Promise<boolean> { return false; }
}
