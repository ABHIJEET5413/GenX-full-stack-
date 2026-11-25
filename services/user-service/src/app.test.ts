import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import {
  FollowRequestConflictError,
  FollowRequestNotFoundError,
  ProfileNotFoundError,
  RelationshipBlockedError,
  UnavailableUserRepository,
  type FollowRequestAction,
  type FollowRequestResult,
  type PreferenceEdge,
  type PreferencePage,
  type PresenceVisibility,
  type PresenceVisibilityResult,
  type Profile,
  type ProfileUpdate,
  type RelationshipEdge,
  type RelationshipPage,
  type RelationshipPreference,
  type RelationshipStatus,
  type UserRepository,
  type VerificationRequestRecord
} from './repository.js';

const USER_A = '123e4567-e89b-12d3-a456-426614174000';
const USER_B = '123e4567-e89b-12d3-a456-426614174001';
const USER_C = '123e4567-e89b-12d3-a456-426614174002';
const USER_D = '123e4567-e89b-12d3-a456-426614174003';
const KEY_1 = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';
const KEY_2 = 'd5edc4a9-d2bd-4d60-8ac5-ddf7866b130d';

class UserFake implements UserRepository {
  followedBy = '';
  teenProfile = false;
  tick = 0;
  profiles = new Map<string, Profile & { isTeen: boolean }>();
  relationships = new Map<string, { sourceUserId: string; targetUserId: string; status: RelationshipStatus; createdAt: Date }>();
  blocks = new Set<string>();
  preferences = new Map<string, { sourceUserId: string; targetUserId: string; preference: RelationshipPreference; createdAt: Date }>();
  followRequestOps = new Map<string, { requesterId: string; action: FollowRequestAction }>();
  verificationRequests = new Map<string, VerificationRequestRecord>();
  outbox: Array<{ topic: string; payload: unknown }> = [];

  private nextDate(): Date { return new Date(1_700_000_000_000 + (++this.tick) * 1_000); }
  private blockedBetween(a: string, b: string): boolean { return a !== b && (this.blocks.has(`${a}:${b}`) || this.blocks.has(`${b}:${a}`)); }
  private paginate<T extends { userId: string; createdAt: Date }>(rows: T[], cursor: string | undefined, limit: number): { items: T[]; nextCursor?: string } {
    const sorted = [...rows].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.userId.localeCompare(a.userId));
    let filtered = sorted;
    if (cursor) {
      let decoded: unknown;
      try { decoded = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')); } catch { throw new Error('INVALID_CURSOR'); }
      if (!Array.isArray(decoded) || typeof decoded[0] !== 'string' || typeof decoded[1] !== 'string') throw new Error('INVALID_CURSOR');
      const [ts, uid] = decoded;
      const cursorMs = new Date(ts).getTime();
      if (Number.isNaN(cursorMs)) throw new Error('INVALID_CURSOR');
      filtered = sorted.filter((r) => r.createdAt.getTime() < cursorMs || (r.createdAt.getTime() === cursorMs && r.userId.localeCompare(uid) < 0));
    }
    const items = filtered.slice(0, limit);
    const last = items.at(-1);
    return { items, ...(filtered.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.userId])).toString('base64url') } : {}) };
  }

  async isReady() { return true; }
  async updateProfile(userId: string, input: ProfileUpdate, isTeen: boolean) {
    this.teenProfile = isTeen;
    const prev = this.profiles.get(userId);
    this.profiles.set(userId, { userId, displayName: input.displayName, bio: input.bio ?? null, avatarMediaId: input.avatarMediaId ?? null, verifiedBadge: prev?.verifiedBadge ?? false, verificationStatus: prev?.verificationStatus ?? 'NONE', presenceVisibility: prev?.presenceVisibility ?? 'EVERYONE', isPrivate: isTeen || input.isPrivate, isTeen });
  }
  async getProfile(userId: string) { const p = this.profiles.get(userId); if (!p) return null; const { isTeen: _t, ...rest } = p; return rest; }
  async getProfileForViewer(viewerUserId: string, targetUserId: string): Promise<Profile | null> {
    const profile = await this.getProfile(targetUserId);
    if (!profile || this.blockedBetween(viewerUserId, targetUserId)) return null;
    if (!profile.isPrivate || viewerUserId === targetUserId) return { ...profile, canViewFullProfile: true };
    const canViewFullProfile = this.relationships.get(`${viewerUserId}:${targetUserId}`)?.status === 'FOLLOWING';
    const { presenceVisibility: _pv, ...pub } = profile;
    return { ...pub, bio: canViewFullProfile ? profile.bio : null, canViewFullProfile };
  }
  async canInteract(sourceUserId: string, targetUserId: string) { return !this.blockedBetween(sourceUserId, targetUserId); }
  async suggestProfiles(userId: string, limit: number) { return [...this.profiles.values()].filter((p) => !p.isPrivate && p.userId !== userId && !this.blockedBetween(userId, p.userId)).slice(0, limit).map(({ isTeen: _t, ...rest }) => rest); }
  async follow(sourceUserId: string, targetUserId: string, idempotencyKey: string): Promise<RelationshipStatus> {
    this.followedBy = sourceUserId;
    if (sourceUserId === targetUserId || this.blockedBetween(sourceUserId, targetUserId)) throw new RelationshipBlockedError();
    const existing = this.relationships.get(`${sourceUserId}:${targetUserId}`);
    if (existing) return existing.status;
    const status: RelationshipStatus = this.profiles.get(targetUserId)?.isPrivate ? 'PENDING' : 'FOLLOWING';
    this.relationships.set(`${sourceUserId}:${targetUserId}`, { sourceUserId, targetUserId, status, createdAt: this.nextDate() });
    this.outbox.push({ topic: `social.relationship.${status.toLowerCase()}.v1`, payload: { sourceUserId, targetUserId, idempotencyKey } });
    return status;
  }
  async unfollow(sourceUserId: string, targetUserId: string, idempotencyKey: string) {
    if (this.relationships.delete(`${sourceUserId}:${targetUserId}`)) this.outbox.push({ topic: 'social.unfollowed.v1', payload: { sourceUserId, targetUserId, idempotencyKey } });
  }
  async block(sourceUserId: string, targetUserId: string, idempotencyKey: string) {
    this.blocks.add(`${sourceUserId}:${targetUserId}`);
    this.relationships.delete(`${sourceUserId}:${targetUserId}`);
    this.relationships.delete(`${targetUserId}:${sourceUserId}`);
    this.outbox.push({ topic: 'social.user.blocked.v1', payload: { sourceUserId, targetUserId, idempotencyKey } });
  }
  async unblock(sourceUserId: string, targetUserId: string, idempotencyKey: string) {
    if (this.blocks.delete(`${sourceUserId}:${targetUserId}`)) this.outbox.push({ topic: 'social.unblocked.v1', payload: { sourceUserId, targetUserId, idempotencyKey } });
  }
  async listFollowers(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage> {
    const rows: RelationshipEdge[] = [...this.relationships.values()].filter((r) => r.targetUserId === userId && r.status === 'FOLLOWING').map((r) => ({ userId: r.sourceUserId, status: r.status, createdAt: r.createdAt }));
    return this.paginate(rows, cursor, limit);
  }
  async listFollowing(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage> {
    const rows: RelationshipEdge[] = [...this.relationships.values()].filter((r) => r.sourceUserId === userId && r.status === 'FOLLOWING').map((r) => ({ userId: r.targetUserId, status: r.status, createdAt: r.createdAt }));
    return this.paginate(rows, cursor, limit);
  }
  async listFollowRequests(userId: string, cursor: string | undefined, limit: number): Promise<RelationshipPage> {
    const rows: RelationshipEdge[] = [...this.relationships.values()].filter((r) => r.targetUserId === userId && r.status === 'PENDING').map((r) => ({ userId: r.sourceUserId, status: r.status, createdAt: r.createdAt }));
    return this.paginate(rows, cursor, limit);
  }
  async respondFollowRequest(userId: string, requesterId: string, action: FollowRequestAction, idempotencyKey: string): Promise<FollowRequestResult> {
    const prior = this.followRequestOps.get(`${userId}:${idempotencyKey}`);
    if (prior) {
      if (prior.requesterId !== requesterId || prior.action !== action) throw new FollowRequestConflictError();
      return { status: prior.action === 'ACCEPT' ? 'FOLLOWING' : 'DECLINED' };
    }
    if (this.blockedBetween(userId, requesterId)) throw new RelationshipBlockedError();
    const edge = this.relationships.get(`${requesterId}:${userId}`);
    if (!edge || edge.status !== 'PENDING') throw new FollowRequestNotFoundError();
    if (action === 'ACCEPT') edge.status = 'FOLLOWING';
    else this.relationships.delete(`${requesterId}:${userId}`);
    this.followRequestOps.set(`${userId}:${idempotencyKey}`, { requesterId, action });
    this.outbox.push({ topic: 'social.follow.responded.v1', payload: { requesterId, targetUserId: userId, action, idempotencyKey } });
    return { status: action === 'ACCEPT' ? 'FOLLOWING' : 'DECLINED' };
  }
  async setPreference(sourceUserId: string, targetUserId: string, preference: RelationshipPreference, idempotencyKey: string) {
    if (sourceUserId === targetUserId || this.blockedBetween(sourceUserId, targetUserId)) throw new RelationshipBlockedError();
    this.preferences.set(`${sourceUserId}:${targetUserId}:${preference}`, { sourceUserId, targetUserId, preference, createdAt: this.nextDate() });
    this.outbox.push({ topic: `social.relationship.preference.${preference.toLowerCase()}.v1`, payload: { sourceUserId, targetUserId, preference, idempotencyKey } });
  }
  async removePreference(sourceUserId: string, targetUserId: string, preference: RelationshipPreference, idempotencyKey: string) {
    if (this.preferences.delete(`${sourceUserId}:${targetUserId}:${preference}`)) {
      this.outbox.push({ topic: `social.relationship.preference.${preference.toLowerCase()}.removed.v1`, payload: { sourceUserId, targetUserId, preference, idempotencyKey } });
    }
  }
  async listPreferences(userId: string, preference: RelationshipPreference, cursor: string | undefined, limit: number): Promise<PreferencePage> {
    const rows: PreferenceEdge[] = [...this.preferences.values()].filter((p) => p.sourceUserId === userId && p.preference === preference).map((p) => ({ userId: p.targetUserId, preference: p.preference, createdAt: p.createdAt }));
    return this.paginate(rows, cursor, limit);
  }
  async requestVerification(userId: string, reason: string, _idempotencyKey: string): Promise<VerificationRequestRecord> {
    const now = new Date();
    const prev = this.verificationRequests.get(userId);
    const rec: VerificationRequestRecord = { id: prev?.id ?? randomUUID(), userId, reason, status: 'PENDING', createdAt: prev?.createdAt ?? now, updatedAt: now };
    this.verificationRequests.set(userId, rec);
    const profile = this.profiles.get(userId);
    if (profile && !profile.verifiedBadge) profile.verificationStatus = 'PENDING';
    return rec;
  }
  async updatePresenceVisibility(userId: string, visibility: PresenceVisibility) {
    const profile = this.profiles.get(userId);
    if (!profile) throw new ProfileNotFoundError();
    profile.presenceVisibility = visibility;
  }
  async getPresenceVisibility(viewerUserId: string, targetUserId: string): Promise<PresenceVisibilityResult | null> {
    const profile = this.profiles.get(targetUserId);
    if (!profile) return null;
    const visibility = profile.presenceVisibility ?? 'EVERYONE';
    if (viewerUserId === targetUserId) return { userId: targetUserId, visibility, canViewPresence: true };
    if (this.blockedBetween(viewerUserId, targetUserId)) return { userId: targetUserId, visibility: 'NOBODY', canViewPresence: false };
    if (visibility === 'EVERYONE') return { userId: targetUserId, visibility, canViewPresence: true };
    if (visibility === 'NOBODY') return { userId: targetUserId, visibility, canViewPresence: false };
    return { userId: targetUserId, visibility, canViewPresence: this.relationships.get(`${viewerUserId}:${targetUserId}`)?.status === 'FOLLOWING' };
  }
}

const h = (userId: string, extra?: Record<string, string>) => ({ 'x-genx-user-id': userId, ...extra });

describe('user service', () => {
  it('reports live and ready probes', async () => {
    const unavailable = buildApp({ repository: new UnavailableUserRepository() });
    expect((await unavailable.inject('/health/live')).statusCode).toBe(200);
    expect((await unavailable.inject('/health/ready')).statusCode).toBe(503);
    expect((await unavailable.inject({ method: 'POST', url: '/v1/relationships/unfollow', headers: h(USER_A), payload: { targetUserId: USER_B, idempotencyKey: KEY_1 } })).statusCode).toBe(503);
    await unavailable.close();
  });

  it('requires gateway identity across social and profile routes', async () => {
    const app = buildApp({ repository: new UserFake() });
    const unauth = [
      { method: 'POST' as const, url: '/v1/relationships/follow', payload: { targetUserId: USER_B, idempotencyKey: KEY_1 } },
      { method: 'POST' as const, url: '/v1/relationships/unfollow', payload: { targetUserId: USER_B, idempotencyKey: KEY_1 } },
      { method: 'POST' as const, url: '/v1/relationships/unblock', payload: { targetUserId: USER_B, idempotencyKey: KEY_1 } },
      { method: 'POST' as const, url: '/v1/relationships/preference/remove', payload: { targetUserId: USER_B, preference: 'MUTE', idempotencyKey: KEY_1 } },
      { method: 'GET' as const, url: '/v1/relationships/requests' },
      { method: 'POST' as const, url: '/v1/relationships/requests/respond', payload: { requesterId: USER_B, action: 'ACCEPT', idempotencyKey: KEY_1 } },
      { method: 'GET' as const, url: '/v1/relationships/preferences?preference=MUTE' },
      { method: 'POST' as const, url: '/v1/profiles/verification-request', payload: { reason: 'Official brand verification request', idempotencyKey: KEY_1 } },
      { method: 'POST' as const, url: '/v1/profiles/presence-visibility', payload: { visibility: 'FOLLOWERS' } },
      { method: 'GET' as const, url: `/v1/profiles/presence-visibility/${USER_B}` }
    ];
    for (const req of unauth) expect((await app.inject(req)).statusCode).toBe(401);
    await app.close();
  });

  it('enforces teen privacy flag and profile viewer visibility rules', async () => {
    const repository = new UserFake();
    const app = buildApp({ repository });
    expect((await app.inject({ method: 'POST', url: '/v1/profiles/me', headers: h(USER_A, { 'x-genx-teen': 'true' }), payload: { displayName: 'Teen user', bio: 'Secret bio', isPrivate: false } })).statusCode).toBe(204);
    expect(repository.teenProfile).toBe(true);
    expect((await app.inject({ method: 'POST', url: '/v1/profiles/me', headers: h(USER_B), payload: { displayName: 'Public user', bio: 'Public bio', isPrivate: false } })).statusCode).toBe(204);

    const limited = await app.inject({ method: 'GET', url: `/v1/profiles/${USER_A}`, headers: h(USER_B) });
    expect(limited.statusCode).toBe(200);
    expect(limited.json()).toMatchObject({ userId: USER_A, isPrivate: true, bio: null, canViewFullProfile: false, verifiedBadge: false, verificationStatus: 'NONE' });

    const pub = await app.inject({ method: 'GET', url: `/v1/profiles/${USER_B}`, headers: h(USER_A) });
    expect(pub.statusCode).toBe(200);
    expect(pub.json()).toMatchObject({ userId: USER_B, bio: 'Public bio', canViewFullProfile: true, verificationStatus: 'NONE' });

    await app.inject({ method: 'POST', url: '/v1/relationships/block', headers: h(USER_A), payload: { targetUserId: USER_B, idempotencyKey: KEY_1 } });
    expect((await app.inject({ method: 'GET', url: `/v1/profiles/${USER_A}`, headers: h(USER_B) })).statusCode).toBe(404);
    await app.close();
  });

  it('handles unfollow, unblock, and follow request listing and idempotent responses', async () => {
    const repository = new UserFake();
    const app = buildApp({ repository });
    await repository.updateProfile(USER_A, { displayName: 'Private A', isPrivate: true }, false);
    expect((await app.inject({ method: 'POST', url: '/v1/relationships/follow', headers: h(USER_B), payload: { targetUserId: USER_A, idempotencyKey: KEY_1 } })).json()).toEqual({ status: 'PENDING' });
    await app.inject({ method: 'POST', url: '/v1/relationships/follow', headers: h(USER_C), payload: { targetUserId: USER_A, idempotencyKey: KEY_2 } });
    expect(repository.followedBy).toBe(USER_C);

    const page1 = (await app.inject({ method: 'GET', url: '/v1/relationships/requests?limit=1', headers: h(USER_A) })).json() as RelationshipPage;
    expect(page1.items).toHaveLength(1);
    expect(page1.items[0]?.userId).toBe(USER_C);
    expect(page1.nextCursor).toBeTruthy();

    const page2 = (await app.inject({ method: 'GET', url: `/v1/relationships/requests?limit=1&cursor=${encodeURIComponent(page1.nextCursor!)}`, headers: h(USER_A) })).json() as RelationshipPage;
    expect(page2.items).toHaveLength(1);
    expect(page2.items[0]?.userId).toBe(USER_B);
    expect(page2.nextCursor).toBeUndefined();

    const acceptKey = randomUUID();
    const accept = await app.inject({ method: 'POST', url: '/v1/relationships/requests/respond', headers: h(USER_A), payload: { requesterId: USER_B, action: 'ACCEPT', idempotencyKey: acceptKey } });
    expect(accept.statusCode).toBe(200);
    expect(accept.json()).toEqual({ status: 'FOLLOWING' });

    const retry = await app.inject({ method: 'POST', url: '/v1/relationships/requests/respond', headers: h(USER_A), payload: { requesterId: USER_B, action: 'ACCEPT', idempotencyKey: acceptKey } });
    expect(retry.statusCode).toBe(200);
    expect(retry.json()).toEqual({ status: 'FOLLOWING' });

    const conflict = await app.inject({ method: 'POST', url: '/v1/relationships/requests/respond', headers: h(USER_A), payload: { requesterId: USER_B, action: 'DECLINE', idempotencyKey: acceptKey } });
    expect(conflict.statusCode).toBe(409);

    const decline = await app.inject({ method: 'POST', url: '/v1/relationships/requests/respond', headers: h(USER_A), payload: { requesterId: USER_C, action: 'DECLINE', idempotencyKey: randomUUID() } });
    expect(decline.statusCode).toBe(200);
    expect(decline.json()).toEqual({ status: 'DECLINED' });

    expect((await app.inject({ method: 'POST', url: '/v1/relationships/requests/respond', headers: h(USER_A), payload: { requesterId: USER_D, action: 'ACCEPT', idempotencyKey: randomUUID() } })).statusCode).toBe(404);
    expect((await app.inject({ method: 'GET', url: '/v1/relationships/requests', headers: h(USER_A) })).json()).toEqual({ items: [] });

    const fullView = await app.inject({ method: 'GET', url: `/v1/profiles/${USER_A}`, headers: h(USER_B) });
    expect(fullView.json()).toMatchObject({ canViewFullProfile: true });

    expect((await app.inject({ method: 'POST', url: '/v1/relationships/unfollow', headers: h(USER_B), payload: { targetUserId: USER_A, idempotencyKey: randomUUID() } })).statusCode).toBe(204);
    expect((await app.inject({ method: 'GET', url: '/v1/relationships/followers', headers: h(USER_A) })).json()).toEqual({ items: [] });

    await app.inject({ method: 'POST', url: '/v1/relationships/block', headers: h(USER_A), payload: { targetUserId: USER_B, idempotencyKey: randomUUID() } });
    expect((await app.inject({ method: 'GET', url: `/v1/relationships/can-interact/${USER_B}`, headers: h(USER_A) })).json()).toEqual({ allowed: false });
    expect((await app.inject({ method: 'POST', url: '/v1/relationships/unblock', headers: h(USER_A), payload: { targetUserId: USER_B, idempotencyKey: randomUUID() } })).statusCode).toBe(204);
    expect((await app.inject({ method: 'GET', url: `/v1/relationships/can-interact/${USER_B}`, headers: h(USER_A) })).json()).toEqual({ allowed: true });
    expect(repository.outbox.map((e) => e.topic)).toEqual(expect.arrayContaining(['social.follow.responded.v1', 'social.unfollowed.v1', 'social.unblocked.v1']));
    await app.close();
  });

  it('lists and removes preferences with cursor pagination', async () => {
    const app = buildApp({ repository: new UserFake() });
    await app.inject({ method: 'POST', url: '/v1/relationships/preference', headers: h(USER_A), payload: { targetUserId: USER_B, preference: 'CLOSE_FRIEND', idempotencyKey: randomUUID() } });
    await app.inject({ method: 'POST', url: '/v1/relationships/preference', headers: h(USER_A), payload: { targetUserId: USER_C, preference: 'CLOSE_FRIEND', idempotencyKey: randomUUID() } });
    await app.inject({ method: 'POST', url: '/v1/relationships/preference', headers: h(USER_A), payload: { targetUserId: USER_D, preference: 'RESTRICT', idempotencyKey: randomUUID() } });

    const p1 = (await app.inject({ method: 'GET', url: '/v1/relationships/preferences?preference=CLOSE_FRIEND&limit=1', headers: h(USER_A) })).json() as PreferencePage;
    expect(p1.items).toHaveLength(1);
    expect(p1.items[0]?.userId).toBe(USER_C);
    expect(p1.nextCursor).toBeTruthy();

    const p2 = (await app.inject({ method: 'GET', url: `/v1/relationships/preferences?preference=CLOSE_FRIEND&limit=1&cursor=${encodeURIComponent(p1.nextCursor!)}`, headers: h(USER_A) })).json() as PreferencePage;
    expect(p2.items).toHaveLength(1);
    expect(p2.items[0]?.userId).toBe(USER_B);

    expect((await app.inject({ method: 'POST', url: '/v1/relationships/preference/remove', headers: h(USER_A), payload: { targetUserId: USER_C, preference: 'CLOSE_FRIEND', idempotencyKey: randomUUID() } })).statusCode).toBe(204);
    const after = (await app.inject({ method: 'GET', url: '/v1/relationships/preferences?preference=CLOSE_FRIEND', headers: h(USER_A) })).json() as PreferencePage;
    expect(after.items.map((i) => i.userId)).toEqual([USER_B]);
    expect((await app.inject({ method: 'GET', url: '/v1/relationships/preferences?preference=CLOSE_FRIEND&cursor=bad!', headers: h(USER_A) })).statusCode).toBe(400);
    await app.close();
  });

  it('handles verification requests and presence visibility policies', async () => {
    const repository = new UserFake();
    const app = buildApp({ repository });
    expect((await app.inject({ method: 'POST', url: '/v1/profiles/verification-request', headers: h(USER_A), payload: { reason: 'short', idempotencyKey: KEY_1 } })).statusCode).toBe(400);
    expect((await app.inject({ method: 'POST', url: '/v1/profiles/presence-visibility', headers: h(USER_A), payload: { visibility: 'FOLLOWERS' } })).statusCode).toBe(404);

    await repository.updateProfile(USER_A, { displayName: 'Creator', isPrivate: false }, false);
    const verify = await app.inject({ method: 'POST', url: '/v1/profiles/verification-request', headers: h(USER_A), payload: { reason: 'Official public creator account verification', idempotencyKey: KEY_1 } });
    expect(verify.statusCode).toBe(201);
    expect(verify.json()).toMatchObject({ userId: USER_A, status: 'PENDING' });
    expect((await app.inject({ method: 'GET', url: '/v1/profiles/me', headers: h(USER_A) })).json()).toMatchObject({ verificationStatus: 'PENDING' });

    expect((await app.inject({ method: 'POST', url: '/v1/profiles/presence-visibility', headers: h(USER_A), payload: { visibility: 'FOLLOWERS' } })).statusCode).toBe(204);
    expect((await app.inject({ method: 'GET', url: `/v1/profiles/presence-visibility/${USER_A}`, headers: h(USER_B) })).json()).toEqual({ userId: USER_A, visibility: 'FOLLOWERS', canViewPresence: false });

    await app.inject({ method: 'POST', url: '/v1/relationships/follow', headers: h(USER_B), payload: { targetUserId: USER_A, idempotencyKey: randomUUID() } });
    expect((await app.inject({ method: 'GET', url: `/v1/profiles/presence-visibility/${USER_A}`, headers: h(USER_B) })).json()).toEqual({ userId: USER_A, visibility: 'FOLLOWERS', canViewPresence: true });

    expect((await app.inject({ method: 'POST', url: '/v1/profiles/presence-visibility', headers: h(USER_A), payload: { visibility: 'NOBODY' } })).statusCode).toBe(204);
    expect((await app.inject({ method: 'GET', url: `/v1/profiles/presence-visibility/${USER_A}`, headers: h(USER_B) })).json()).toEqual({ userId: USER_A, visibility: 'NOBODY', canViewPresence: false });
    expect((await app.inject({ method: 'GET', url: `/v1/profiles/presence-visibility/${USER_A}`, headers: h(USER_A) })).json()).toEqual({ userId: USER_A, visibility: 'NOBODY', canViewPresence: true });
    await app.close();
  });

  it('stays compatible with minimal UserRepository implementations without optional methods', async () => {
    const minimal: UserRepository = {
      isReady: async () => true, updateProfile: async () => {}, getProfileForViewer: async () => null, canInteract: async () => true,
      suggestProfiles: async () => [], follow: async () => 'FOLLOWING', block: async () => {}, listFollowers: async () => ({ items: [] }),
      listFollowing: async () => ({ items: [] }), setPreference: async () => {},
      getProfile: async (userId) => ({ userId, displayName: 'Minimal', bio: null, avatarMediaId: null, verifiedBadge: false, isPrivate: false })
    };
    const app = buildApp({ repository: minimal });
    expect((await app.inject({ method: 'GET', url: `/v1/profiles/presence-visibility/${USER_A}`, headers: h(USER_B) })).json()).toEqual({ userId: USER_A, visibility: 'EVERYONE', canViewPresence: true });
    expect((await app.inject({ method: 'POST', url: '/v1/relationships/unfollow', headers: h(USER_A), payload: { targetUserId: USER_B, idempotencyKey: KEY_1 } })).statusCode).toBe(503);
    await app.close();
  });
});
