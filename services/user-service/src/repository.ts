import type { z } from 'zod';
import type { profileUpdateSchema } from '@genx/shared-types';

export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
export type RelationshipStatus = 'FOLLOWING' | 'PENDING';
export type RelationshipEdge = { userId: string; status: RelationshipStatus; createdAt: Date };
export type RelationshipPage = { items: RelationshipEdge[]; nextCursor?: string };
export type RelationshipPreference = 'MUTE' | 'RESTRICT' | 'CLOSE_FRIEND';
export type Profile = { userId: string; displayName: string; bio: string | null; isPrivate: boolean };

export interface UserRepository {
  updateProfile(userId: string, input: ProfileUpdate): Promise<void>;
  getProfile(userId: string): Promise<Profile | null>;
  getProfileForViewer(viewerUserId: string, targetUserId: string): Promise<Profile | null>;
  follow(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<RelationshipStatus>;
  block(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<void>;
  listFollowers(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage>;
  listFollowing(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage>;
  setPreference(sourceUserId: string, targetUserId: string, preference: RelationshipPreference, idempotencyKey: string): Promise<void>;
  isReady(): Promise<boolean>;
}

export class RelationshipBlockedError extends Error { constructor() { super('Blocked users cannot interact'); } }
export class UnavailableUserRepository implements UserRepository {
  async updateProfile(): Promise<void> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async getProfile(): Promise<Profile | null> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async getProfileForViewer(): Promise<Profile | null> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async follow(): Promise<RelationshipStatus> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async block(): Promise<void> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async listFollowers(): Promise<RelationshipPage> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async listFollowing(): Promise<RelationshipPage> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async setPreference(): Promise<void> { throw new Error('USER_PERSISTENCE_UNAVAILABLE'); }
  async isReady(): Promise<boolean> { return false; }
}
