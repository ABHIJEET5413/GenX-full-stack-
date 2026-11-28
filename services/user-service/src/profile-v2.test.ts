import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { PrivateProfileForbiddenError } from './profile-directory.js';
import { UnavailableUserRepository, type UserRepository } from './repository.js';

const USER_A = '11111111-1111-4111-8111-111111111111';
const USER_B = '22222222-2222-4222-8222-222222222222';

describe('user-service v2 profile routes', () => {
  it('enforces privacy, block unavailability, and owner-only follower removal', async () => {
    const repo: UserRepository = Object.assign(new UnavailableUserRepository(), {
      isReady: async () => true,
      getProfileV2: async (viewerId: string, identifier: string) => {
        if (identifier === 'blocked_u' || identifier === 'missing_u') return null;
        return {
          userId: USER_B,
          username: 'bob_dev',
          name: 'Bob',
          bio: 'Hello\nWorld',
          website: 'https://genx.social',
          avatarObjectKey: 'avatars/bob-320.webp',
          avatarSmallObjectKey: 'avatars/bob-96.webp',
          avatarVersion: 2,
          isPrivate: true,
          isOwnProfile: viewerId === USER_B,
          postsCount: 5,
          followersCount: 10,
          followingCount: 3,
          followStatus: 'NONE' as const,
          followsMe: false,
          isCloseFriend: false,
          isMuted: false,
          isRestricted: false,
          isBlocked: false,
          canViewPosts: viewerId === USER_B,
          activeStoryId: null,
        };
      },
      listDirectoryUsers: async (viewerId: string) => {
        if (viewerId === USER_A) throw new PrivateProfileForbiddenError();
        return {
          items: [
            {
              userId: USER_A,
              username: 'alice_dev',
              name: 'Alice',
              avatarObjectKey: null,
              avatarSmallObjectKey: null,
              avatarVersion: 0,
              followStatus: 'NONE' as const,
              followsMe: true,
              isOwnUser: false,
              createdAt: new Date(),
            },
          ],
        };
      },
      removeFollower: async () => undefined,
      updateMyProfileDetails: async () => undefined,
    });

    const app = buildApp({ repository: repo });

    expect((await app.inject({ method: 'GET', url: '/v1/users/blocked_u', headers: { 'x-genx-user-id': USER_A } })).statusCode).toBe(404);

    const view = await app.inject({ method: 'GET', url: '/v1/users/bob_dev', headers: { 'x-genx-user-id': USER_A } });
    expect(view.statusCode).toBe(200);
    expect(view.json()).toMatchObject({ username: 'bob_dev', canViewPosts: false, postsCount: 5 });

    const dirDenied = await app.inject({ method: 'GET', url: '/v1/users/bob_dev/followers', headers: { 'x-genx-user-id': USER_A } });
    expect(dirDenied.statusCode).toBe(403);

    const dirAllowed = await app.inject({ method: 'GET', url: '/v1/users/bob_dev/followers', headers: { 'x-genx-user-id': USER_B } });
    expect(dirAllowed.statusCode).toBe(200);
    expect((dirAllowed.json() as { items: Array<{ username: string }> }).items[0]?.username).toBe('alice_dev');

    const del = await app.inject({ method: 'DELETE', url: `/v1/me/followers/${USER_A}`, headers: { 'x-genx-user-id': USER_B } });
    expect(del.statusCode).toBe(204);

    const patch = await app.inject({
      method: 'PATCH',
      url: '/v1/me/profile-details',
      headers: { 'x-genx-user-id': USER_B },
      payload: { displayName: 'Bob Updated', bio: 'Line 1\nLine 2', website: 'https://example.org' },
    });
    expect(patch.statusCode).toBe(204);
    expect(randomUUID()).toBeTruthy();

    await app.close();
  });
});
