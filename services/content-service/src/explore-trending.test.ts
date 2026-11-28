import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaClient } from './generated/prisma/index.js';
import {
  computeTrendingScore,
  decodeTrendingCursor,
  encodeTrendingCursor,
  ExploreTrendingService,
} from './explore-trending.js';

describe('ExploreTrendingService unit behavior', () => {
  it('computes gravity-decayed viral score and round-trips cursors', () => {
    const recent = computeTrendingScore(10, 3, 2, 1);
    const old = computeTrendingScore(10, 3, 2, 72);
    expect(recent).toBeGreaterThan(old);
    expect(recent).toBeCloseTo((10 + 9 + 6) / Math.pow(3, 1.5), 6);

    const now = new Date('2026-11-28T10:00:00.000Z');
    const id = '123e4567-e89b-12d3-a456-426614174000';
    const encoded = encodeTrendingCursor(recent, now, id);
    const decoded = decodeTrendingCursor(encoded);
    expect(decoded.score).toBe(recent);
    expect(decoded.createdAt.toISOString()).toBe(now.toISOString());
    expect(decoded.id).toBe(id);
    expect(() => decodeTrendingCursor('not-valid-base64-json')).toThrow('INVALID_CURSOR');
  });

  it('caches trending rows for 5 minutes and isolates viewer own/blocked/anonymous filtering', async () => {
    let queryCalls = 0;
    const authorA = randomUUID();
    const authorB = randomUUID();
    const viewerId = randomUUID();
    const tNow = new Date('2026-11-28T11:00:00.000Z');
    const mockPrisma = {
      $queryRawUnsafe: async (sql: string) => {
        if (sql.includes('to_regclass')) {
          return [{
            post_tbl: 'content."Post"',
            post_media_tbl: 'content."PostMedia"',
            media_tbl: 'content."MediaAsset"',
            post_like_tbl: 'content."PostLike"',
            comment_tbl: 'content."Comment"',
            post_save_tbl: 'content."PostSave"',
            user_tbl: 'auth."User"',
            profile_tbl: 'users."Profile"',
            block_tbl: 'users."Block"',
          }];
        }
        if (sql.includes('blockedId')) {
          return [{ blockedId: authorB }];
        }
        queryCalls += 1;
        return [
          {
            id: '11111111-1111-4111-8111-111111111111',
            authorId: viewerId,
            caption: 'Viewer own post',
            createdAt: tNow,
            likeCount: 50,
            commentCount: 5,
            saveCount: 1,
            score: 20,
            mediaItems: [{ objectKey: 'own.jpg', contentType: 'image/jpeg', altText: null }],
          },
          {
            id: '22222222-2222-4222-8222-222222222222',
            authorId: authorB,
            caption: 'Blocked author post',
            createdAt: tNow,
            likeCount: 40,
            commentCount: 5,
            saveCount: 1,
            score: 15,
            mediaItems: [{ objectKey: 'blocked.jpg', contentType: 'image/jpeg', altText: null }],
          },
          {
            id: '33333333-3333-4333-8333-333333333333',
            authorId: authorA,
            caption: 'Visible trending video',
            createdAt: tNow,
            likeCount: 12,
            commentCount: 2,
            saveCount: 1,
            score: 7.5,
            mediaItems: [
              { objectKey: 'vid.mp4', contentType: 'video/mp4', altText: 'clip' },
              { objectKey: 'pic.jpg', contentType: 'image/jpeg', altText: 'cover' },
            ],
          },
        ];
      },
    } as unknown as PrismaClient;

    let clock = 1_000_000;
    const service = new ExploreTrendingService(mockPrisma, () => clock);
    const signer = { createDownload: (key: string) => `https://cdn.example/${key}` };

    const res1 = await service.listTrending(viewerId, { type: 'videos', window: 'week', limit: 18 }, signer);
    expect(queryCalls).toBe(1);
    expect(res1.items).toHaveLength(1);
    expect(res1.items[0]?.id).toBe('33333333-3333-4333-8333-333333333333');
    expect(res1.items[0]?.mediaType).toBe('VIDEO');
    expect(res1.items[0]?.isMulti).toBe(true);
    expect(res1.items[0]?.thumbnailUrl).toBe('https://cdn.example/vid.mp4');
    expect(res1.items[0]?.authorId).toBe(authorA);

    clock += 60_000;
    const res2 = await service.listTrending(viewerId, { type: 'videos', window: 'week', limit: 18, isAnonymous: true }, signer);
    expect(queryCalls).toBe(1);
    expect(res2.items[0]?.authorId).toBeUndefined();

    clock += 5 * 60_000;
    await service.listTrending(viewerId, { type: 'videos', window: 'week', limit: 18 }, signer);
    expect(queryCalls).toBe(2);
  });
});

const databaseUrl = process.env.CONTENT_DATABASE_URL ?? process.env.DATABASE_URL;

describe.skipIf(!databaseUrl)('ExploreTrendingService Neon integration', () => {
  const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
  const tag = `tr-${Date.now()}`;
  const viewerId = randomUUID();
  const normalAuthor = randomUUID();
  const privateAuthor = randomUUID();
  const blockedAuthor = randomUUID();
  const anonAuthor = randomUUID();
  const userIds = [viewerId, normalAuthor, privateAuthor, blockedAuthor, anonAuthor];
  const createdPostIds: string[] = [];
  const createdMediaIds: string[] = [];

  beforeAll(async () => {
    if (!prisma) return;
    await prisma.$executeRawUnsafe(`DELETE FROM content."Post" WHERE caption LIKE 'tr-%'`);
    await prisma.$executeRawUnsafe(`DELETE FROM content."MediaAsset" WHERE "objectKey" LIKE 'test/tr-%'`);
    await prisma.$executeRawUnsafe(`DELETE FROM auth."User" WHERE username LIKE 'tr-%'`);

    for (const [idx, uid] of userIds.entries()) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO auth."User" (id, username, "accountType", status, dob)
         VALUES ($1::uuid, $2, $3::auth."AccountType", 'ACTIVE', '1998-01-01'::timestamptz)`,
        uid,
        `${tag}_u${idx}`,
        uid === anonAuthor ? 'ANONYMOUS' : 'NORMAL',
      );
      if (uid !== anonAuthor) {
        await prisma.$executeRawUnsafe(
          `INSERT INTO users."Profile" ("userId", "displayName", "isPrivate")
           VALUES ($1::uuid, $2, $3)`,
          uid,
          `User ${idx}`,
          uid === privateAuthor,
        );
      }
    }
    await prisma.$executeRawUnsafe(
      `INSERT INTO users."Block" ("sourceUserId", "targetUserId") VALUES ($1::uuid, $2::uuid)`,
      viewerId,
      blockedAuthor,
    );

    const addPost = async (opts: {
      authorId: string;
      kind?: 'POST' | 'REEL';
      status?: 'PUBLISHED' | 'SCHEDULED';
      scheduledAt?: Date | null;
      createdAt: Date;
      contentType: string;
      likes?: number;
      comments?: number;
      saves?: number;
      caption: string;
    }) => {
      const postId = randomUUID();
      const mediaId = randomUUID();
      createdPostIds.push(postId);
      createdMediaIds.push(mediaId);
      await prisma.$executeRawUnsafe(
        `INSERT INTO content."MediaAsset" (id, "ownerId", "objectKey", "contentType", status)
         VALUES ($1::uuid, $2::uuid, $3, $4, 'READY')`,
        mediaId,
        opts.authorId,
        `test/${tag}/${mediaId}`,
        opts.contentType,
      );
      await prisma.$executeRawUnsafe(
        `INSERT INTO content."Post" (id, "authorId", kind, status, "scheduledAt", caption, "createdAt")
         VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7)`,
        postId,
        opts.authorId,
        opts.kind ?? 'POST',
        opts.status ?? 'PUBLISHED',
        opts.scheduledAt ?? null,
        opts.caption,
        opts.createdAt,
      );
      await prisma.$executeRawUnsafe(
        `INSERT INTO content."PostMedia" ("postId", "mediaId", ordinal) VALUES ($1::uuid, $2::uuid, 0)`,
        postId,
        mediaId,
      );
      if (opts.likes) {
        const likers = Array.from({ length: opts.likes }, () => randomUUID());
        await prisma.$executeRawUnsafe(
          `INSERT INTO content."PostLike" ("postId", "userId") SELECT $1::uuid, u FROM unnest($2::uuid[]) AS u`,
          postId,
          likers,
        );
      }
      if (opts.comments) {
        const commentIds = Array.from({ length: opts.comments }, () => randomUUID());
        const idemKeys = Array.from({ length: opts.comments }, () => randomUUID());
        await prisma.$executeRawUnsafe(
          `INSERT INTO content."Comment" (id, "postId", "authorId", body, "idempotencyKey")
           SELECT c, $1::uuid, $2::uuid, 'nice', k FROM unnest($3::uuid[], $4::uuid[]) AS t(c, k)`,
          postId,
          normalAuthor,
          commentIds,
          idemKeys,
        );
      }
      if (opts.saves) {
        const savers = Array.from({ length: opts.saves }, () => randomUUID());
        await prisma.$executeRawUnsafe(
          `INSERT INTO content."PostSave" ("postId", "userId") SELECT $1::uuid, u FROM unnest($2::uuid[]) AS u`,
          postId,
          savers,
        );
      }
      return postId;
    };

    const nowMs = Date.now();
    await addPost({ authorId: normalAuthor, createdAt: new Date(nowMs - 1 * 3600_000), contentType: 'image/jpeg', likes: 8, comments: 4, saves: 2, caption: `${tag} hot-photo` });
    await addPost({ authorId: normalAuthor, createdAt: new Date(nowMs - 48 * 3600_000), contentType: 'video/mp4', likes: 6, comments: 1, saves: 1, caption: `${tag} week-video` });
    await addPost({ authorId: normalAuthor, createdAt: new Date(nowMs - 2 * 3600_000), contentType: 'image/png', likes: 2, caption: `${tag} mild-photo` });
    await addPost({ authorId: normalAuthor, kind: 'REEL', createdAt: new Date(nowMs - 1800_000), contentType: 'video/mp4', likes: 99, caption: `${tag} excluded-reel` });
    await addPost({ authorId: privateAuthor, createdAt: new Date(nowMs - 1800_000), contentType: 'image/jpeg', likes: 99, caption: `${tag} excluded-private` });
    await addPost({ authorId: blockedAuthor, createdAt: new Date(nowMs - 1800_000), contentType: 'image/jpeg', likes: 99, caption: `${tag} excluded-blocked` });
    await addPost({ authorId: viewerId, createdAt: new Date(nowMs - 1800_000), contentType: 'image/jpeg', likes: 99, caption: `${tag} excluded-own` });
    await addPost({ authorId: anonAuthor, createdAt: new Date(nowMs - 1800_000), contentType: 'image/jpeg', likes: 99, caption: `${tag} excluded-anon` });
    await addPost({ authorId: normalAuthor, status: 'SCHEDULED', scheduledAt: new Date(nowMs + 86_400_000), createdAt: new Date(nowMs - 1800_000), contentType: 'image/jpeg', likes: 99, caption: `${tag} excluded-future` });
  }, 30_000);

  afterAll(async () => {
    if (!prisma) return;
    if (createdPostIds.length) {
      await prisma.$executeRawUnsafe(`DELETE FROM content."PostMedia" WHERE "postId"::text = ANY($1::text[])`, createdPostIds);
      await prisma.$executeRawUnsafe(`DELETE FROM content."Post" WHERE id::text = ANY($1::text[])`, createdPostIds);
    }
    if (createdMediaIds.length) {
      await prisma.$executeRawUnsafe(`DELETE FROM content."MediaAsset" WHERE id::text = ANY($1::text[])`, createdMediaIds);
    }
    await prisma.$executeRawUnsafe(`DELETE FROM users."Block" WHERE "sourceUserId"::text = $1 OR "targetUserId"::text = $1`, viewerId);
    await prisma.$executeRawUnsafe(`DELETE FROM users."Profile" WHERE "userId"::text = ANY($1::text[])`, [viewerId, normalAuthor, privateAuthor, blockedAuthor]);
    await prisma.$executeRawUnsafe(`DELETE FROM auth."User" WHERE id::text = ANY($1::text[])`, [viewerId, normalAuthor, privateAuthor, blockedAuthor, anonAuthor]);
    await prisma.$disconnect();
  }, 30_000);

  it('ranks viral eligible posts while excluding reel, private, blocked, own, anon, and scheduled posts', async () => {
    if (!prisma) return;
    const svc = new ExploreTrendingService(prisma);
    const signer = { createDownload: (key: string) => `https://cdn.local/${key}` };

    const allWeek = await svc.listTrending(viewerId, { type: 'all', window: 'week', limit: 30 }, signer);
    const mine = allWeek.items.filter((i) => i.caption?.startsWith(tag));
    expect(mine.map((i) => i.caption)).toEqual([`${tag} hot-photo`, `${tag} mild-photo`, `${tag} week-video`]);

    const videosOnly = await svc.listTrending(viewerId, { type: 'videos', window: 'week', limit: 30 }, signer);
    expect(videosOnly.items.filter((i) => i.caption?.startsWith(tag)).map((i) => i.caption)).toEqual([`${tag} week-video`]);

    const dayPhotos = await svc.listTrending(viewerId, { type: 'photos', window: 'day', limit: 30 }, signer);
    expect(dayPhotos.items.filter((i) => i.caption?.startsWith(tag)).map((i) => i.caption)).toEqual([`${tag} hot-photo`, `${tag} mild-photo`]);

    const page1 = await svc.listTrending(viewerId, { type: 'all', window: 'week', limit: 2 }, signer);
    expect(page1.items).toHaveLength(2);
    expect(page1.nextCursor).toBeTruthy();
    const page2 = await svc.listTrending(viewerId, { type: 'all', window: 'week', limit: 2, cursor: page1.nextCursor }, signer);
    const overlap = new Set(page1.items.map((x) => x.id));
    for (const item of page2.items) expect(overlap.has(item.id)).toBe(false);
  });
});
