import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resolveDomainTables, type DomainTableRefs } from './postgres-search.js';
import { PrismaSearchRepository } from './prisma-repository.js';

const databaseUrl = process.env.SEARCH_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);

suite('search-service Postgres live domain search', () => {
  const repo = prisma ? new PrismaSearchRepository(prisma) : undefined;
  let refs: DomainTableRefs | null = null;
  const suffix = randomUUID().slice(0, 8);
  const viewerId = randomUUID();
  const publicUserId = randomUUID();
  const privateUserId = randomUUID();
  const guestUserId = randomUUID();
  const blockedUserId = randomUUID();
  const publicPostId = randomUUID();
  const privatePostId = randomUUID();
  const scheduledPostId = randomUUID();
  const reelPostId = randomUUID();

  beforeAll(async () => {
    if (!prisma) return;
    refs = await resolveDomainTables(prisma);
    if (!refs) throw new Error('Expected domain tables on SEARCH_DATABASE_URL');

    await prisma.$executeRawUnsafe(
      `INSERT INTO ${refs.userTbl} (id, username, name, email, "accountType", status, "updatedAt")
       VALUES
         ($1::uuid, $5, 'Viewer Person', $9, 'NORMAL', 'ACTIVE', NOW()),
         ($2::uuid, $6, 'Devil Creator', $10, 'NORMAL', 'ACTIVE', NOW()),
         ($3::uuid, $7, 'Private Account', $11, 'NORMAL', 'ACTIVE', NOW()),
         ($4::uuid, $8, 'Guest Person', NULL, 'ANONYMOUS', 'ACTIVE', NOW())`,
      viewerId,
      publicUserId,
      privateUserId,
      guestUserId,
      `viewer_${suffix}`,
      `devil_${suffix}`,
      `priv_${suffix}`,
      `guest_${suffix}`,
      `viewer_${suffix}@example.test`,
      `devil_${suffix}@example.test`,
      `priv_${suffix}@example.test`,
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO ${refs.userTbl} (id, username, name, email, "accountType", status, "updatedAt")
       VALUES ($1::uuid, $2, 'Blocked Person', $3, 'NORMAL', 'ACTIVE', NOW())`,
      blockedUserId,
      `blocked_${suffix}`,
      `blocked_${suffix}@example.test`,
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO ${refs.profileTbl} ("userId", "displayName", "isPrivate", "updatedAt")
       VALUES
         ($1::uuid, 'Devil Creator', false, NOW()),
         ($2::uuid, 'Secret Devil', true, NOW())`,
      publicUserId,
      privateUserId,
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO ${refs.blockTbl} ("sourceUserId", "targetUserId") VALUES ($1::uuid, $2::uuid)`,
      viewerId,
      blockedUserId,
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO ${refs.postTbl} (id, "authorId", kind, caption, status, "scheduledAt", "updatedAt")
       VALUES
         ($1::uuid, $5::uuid, 'POST', $7, 'PUBLISHED', NULL, NOW()),
         ($2::uuid, $6::uuid, 'POST', $8, 'PUBLISHED', NULL, NOW()),
         ($3::uuid, $5::uuid, 'POST', $9, 'SCHEDULED', NOW() + interval '1 hour', NOW()),
         ($4::uuid, $5::uuid, 'REEL', $10, 'PUBLISHED', NULL, NOW())`,
      publicPostId,
      privatePostId,
      scheduledPostId,
      reelPostId,
      publicUserId,
      privateUserId,
      `Searchable caption #neon_${suffix}`,
      `Private secret #neon_${suffix}`,
      `Future scheduled #neon_${suffix}`,
      `Drift reel #neon_${suffix}`,
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO ${refs.postTagTbl} ("postId", tag)
       VALUES
         ($1::uuid, $5),
         ($2::uuid, $5),
         ($3::uuid, $5),
         ($4::uuid, $5)`,
      publicPostId,
      privatePostId,
      scheduledPostId,
      reelPostId,
      `neon_${suffix}`,
    );
  });

  afterAll(async () => {
    if (!prisma) return;
    if (refs) {
      await prisma.$executeRawUnsafe(
        `DELETE FROM ${refs.postTagTbl} WHERE "postId" IN ($1::uuid, $2::uuid, $3::uuid, $4::uuid)`,
        publicPostId,
        privatePostId,
        scheduledPostId,
        reelPostId,
      );
      await prisma.$executeRawUnsafe(
        `DELETE FROM ${refs.postTbl} WHERE id IN ($1::uuid, $2::uuid, $3::uuid, $4::uuid)`,
        publicPostId,
        privatePostId,
        scheduledPostId,
        reelPostId,
      );
      await prisma.$executeRawUnsafe(
        `DELETE FROM ${refs.blockTbl} WHERE "sourceUserId" = $1::uuid`,
        viewerId,
      );
      await prisma.$executeRawUnsafe(
        `DELETE FROM ${refs.profileTbl} WHERE "userId" IN ($1::uuid, $2::uuid)`,
        publicUserId,
        privateUserId,
      );
      await prisma.$executeRawUnsafe(
        `DELETE FROM ${refs.userTbl} WHERE id IN ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5::uuid)`,
        viewerId,
        publicUserId,
        privateUserId,
        guestUserId,
        blockedUserId,
      );
    }
    await prisma.$disconnect();
  });

  it('finds users case-insensitively with @ prefix, excludes guests & blocked users, and protects private fields', async () => {
    const res = await repo!.search(`@DEVIL_${suffix.toUpperCase()}`, 'USERS', undefined, 20, { viewerId, isAnonymous: false });
    expect(res.users).toHaveLength(1);
    const match = res.users![0]!;
    expect(match.id).toBe(publicUserId);
    expect(match.username).toBe(`devil_${suffix}`);
    expect(match).not.toHaveProperty('email');
    expect(match).not.toHaveProperty('passwordHash');
    expect(match).not.toHaveProperty('dob');

    const guestSearch = await repo!.search(`guest_${suffix}`, 'USERS', undefined, 20, { viewerId, isAnonymous: false });
    expect(guestSearch.users?.some((u) => u.id === guestUserId)).toBe(false);

    const blockedSearch = await repo!.search(`blocked_${suffix}`, 'USERS', undefined, 20, { viewerId, isAnonymous: false });
    expect(blockedSearch.users?.some((u) => u.id === blockedUserId)).toBe(false);
  });

  it('supports existing Neon user "devill" and typo tolerance ("devil"), hashtag counts, caption search, scheduled hiding, and guest rules', async () => {
    const existingExact = await repo!.search('devill', 'USERS', undefined, 20, { viewerId, isAnonymous: false });
    expect(existingExact.users?.some((u) => u.username === 'devill')).toBe(true);

    const existingTypo = await repo!.search('devilll', 'USERS', undefined, 20, { viewerId, isAnonymous: false });
    expect(existingTypo.users?.some((u) => u.username === 'devill')).toBe(true);

    const typoRes = await repo!.search(`devill_${suffix}`, 'USERS', undefined, 20, { viewerId, isAnonymous: false });
    expect(typoRes.users?.some((u) => u.id === publicUserId)).toBe(true);

    const tagRes = await repo!.search(`#NEON_${suffix}`, 'HASHTAGS', undefined, 20, { viewerId, isAnonymous: false });
    expect(tagRes.hashtags).toEqual([{ tag: `neon_${suffix}`, postCount: 2 }]);

    const postRes = await repo!.search(`#neon_${suffix}`, 'POSTS', undefined, 20, { viewerId, isAnonymous: false });
    const ids = postRes.posts?.map((p) => p.id) ?? [];
    expect(ids).toContain(publicPostId);
    expect(ids).toContain(reelPostId);
    expect(ids).not.toContain(privatePostId);
    expect(ids).not.toContain(scheduledPostId);
    expect(postRes.posts?.find((p) => p.id === reelPostId)?.kind).toBe('REEL');

    const captionRes = await repo!.search('Searchable caption', 'POSTS', undefined, 20, { viewerId, isAnonymous: false });
    expect(captionRes.posts?.some((p) => p.id === publicPostId)).toBe(true);

    const noMatchRes = await repo!.search('zzzz_no_match_99999', 'ALL', undefined, 20, { viewerId, isAnonymous: false });
    expect(noMatchRes.users).toEqual([]);
    expect(noMatchRes.hashtags).toEqual([]);
    expect(noMatchRes.posts).toEqual([]);

    const anonUsers = await repo!.search(`devil_${suffix}`, 'USERS', undefined, 20, { viewerId, isAnonymous: true });
    expect(anonUsers.users).toEqual([]);
    expect(anonUsers.message).toBe('Complete your account to search people');

    const anonAll = await repo!.search(`neon_${suffix}`, 'ALL', undefined, 20, { viewerId, isAnonymous: true });
    expect(anonAll.users).toEqual([]);
    expect(anonAll.hashtags).toEqual([{ tag: `neon_${suffix}`, postCount: 2 }]);
    expect(anonAll.posts?.length).toBeGreaterThanOrEqual(2);
    for (const p of anonAll.posts ?? []) {
      expect(p.author).toEqual({ name: 'GenX user' });
    }
  });
});
