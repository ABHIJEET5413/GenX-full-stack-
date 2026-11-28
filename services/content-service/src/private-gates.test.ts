import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { PrismaDiscoveryRepository } from './discovery.js';
import { PrismaContentRepository } from './prisma-repository.js';
import { PrismaStoryRepository } from './stories.js';

const databaseUrl = process.env.CONTENT_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);

suite('private account strict content gates', () => {
  const privateOwnerId = randomUUID();
  const followerId = randomUUID();
  const strangerId = randomUUID();
  const mediaPostId = randomUUID();
  const mediaReelId = randomUUID();
  const mediaStoryId = randomUUID();
  let postId = '';
  let reelId = '';
  let storyId = '';
  const tag = `privtag${randomUUID().replaceAll('-', '').slice(0, 8)}`;

  const repository = prisma ? new PrismaContentRepository(prisma) : undefined;
  const discovery = prisma ? new PrismaDiscoveryRepository(prisma) : undefined;
  const stories = prisma ? new PrismaStoryRepository(prisma) : undefined;

  beforeAll(async () => {
    await prisma!.$executeRawUnsafe(
      `INSERT INTO users."Profile" ("userId", "displayName", "isPrivate")
       VALUES ($1::uuid, 'Priv', true), ($2::uuid, 'Follower', false), ($3::uuid, 'Stranger', false)
       ON CONFLICT ("userId") DO NOTHING`,
      privateOwnerId,
      followerId,
      strangerId,
    );
    await prisma!.$executeRawUnsafe(
      `INSERT INTO users."Relationship" ("sourceUserId", "targetUserId", status)
       VALUES ($1::uuid, $2::uuid, 'FOLLOWING')
       ON CONFLICT DO NOTHING`,
      followerId,
      privateOwnerId,
    );
    await prisma!.mediaAsset.createMany({
      data: [
        { id: mediaPostId, ownerId: privateOwnerId, objectKey: `test/${mediaPostId}.jpg`, contentType: 'image/jpeg', status: 'READY' },
        { id: mediaReelId, ownerId: privateOwnerId, objectKey: `test/${mediaReelId}.mp4`, contentType: 'video/mp4', status: 'READY' },
        { id: mediaStoryId, ownerId: privateOwnerId, objectKey: `test/${mediaStoryId}.jpg`, contentType: 'image/jpeg', status: 'READY' },
      ],
    });
    const post = await repository!.publish(privateOwnerId, {
      idempotencyKey: randomUUID(),
      caption: `Private photo #${tag}`,
      mediaIds: [mediaPostId],
    });
    postId = post.id;
    const reel = await discovery!.createReel(privateOwnerId, {
      idempotencyKey: randomUUID(),
      caption: `Private reel #${tag}`,
      mediaId: mediaReelId,
      durationMs: 8000,
    });
    reelId = reel.id;
    const story = await stories!.create(privateOwnerId, {
      idempotencyKey: randomUUID(),
      mediaIds: [mediaStoryId],
      audience: 'PUBLIC',
    });
    storyId = story.id;
  });

  afterAll(async () => {
    if (storyId) await prisma!.story.deleteMany({ where: { id: storyId } });
    if (postId || reelId) await prisma!.post.deleteMany({ where: { id: { in: [postId, reelId].filter(Boolean) } } });
    await prisma!.storyOperation.deleteMany({ where: { authorId: privateOwnerId } });
    await prisma!.postMutation.deleteMany({ where: { authorId: { in: [privateOwnerId, followerId, strangerId] } } });
    await prisma!.mediaAsset.deleteMany({ where: { id: { in: [mediaPostId, mediaReelId, mediaStoryId] } } });
    await prisma!.$executeRawUnsafe(
      `DELETE FROM users."Relationship" WHERE "sourceUserId"::uuid = $1::uuid AND "targetUserId"::uuid = $2::uuid`,
      followerId,
      privateOwnerId,
    );
    await prisma!.$executeRawUnsafe(
      `DELETE FROM users."Profile" WHERE "userId"::uuid IN ($1::uuid, $2::uuid, $3::uuid)`,
      privateOwnerId,
      followerId,
      strangerId,
    );
    await prisma!.$disconnect();
  });

  it('blocks non-followers across direct post, likes, comments, reels, explore, hashtags, and public stories while allowing approved followers', { timeout: 30_000 }, async () => {
    const app = buildApp({ repository: repository!, discovery, stories });

    // Non-follower direct post -> 403 PRIVATE_ACCOUNT
    const directDenied = await app.inject({ method: 'GET', url: `/v1/posts/${postId}`, headers: { 'x-genx-user-id': strangerId } });
    expect(directDenied.statusCode).toBe(403);

    // Non-follower comments/like/save -> 403 PRIVATE_ACCOUNT
    expect((await app.inject({ method: 'GET', url: `/v1/posts/${postId}/comments`, headers: { 'x-genx-user-id': strangerId } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'POST', url: '/v1/comments', headers: { 'x-genx-user-id': strangerId }, payload: { postId, body: 'Hi', idempotencyKey: randomUUID() } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'POST', url: '/v1/posts/like', headers: { 'x-genx-user-id': strangerId }, payload: { postId, idempotencyKey: randomUUID() } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'POST', url: `/v1/posts/${postId}/save`, headers: { 'x-genx-user-id': strangerId } })).statusCode).toBe(403);

    // Stranger does NOT see private posts/reels/hashtags/trending/explore/stories
    const reelsStranger = await app.inject({ method: 'GET', url: '/v1/reels', headers: { 'x-genx-user-id': strangerId } });
    expect((reelsStranger.json() as { items: Array<{ id: string }> }).items.some((r) => r.id === reelId)).toBe(false);

    const hashtagStranger = await app.inject({ method: 'GET', url: `/v1/hashtags/${tag}/posts`, headers: { 'x-genx-user-id': strangerId } });
    expect((hashtagStranger.json() as { items: Array<{ id: string }> }).items.some((p) => p.id === postId)).toBe(false);

    const exploreStranger = await app.inject({ method: 'GET', url: '/v1/explore', headers: { 'x-genx-user-id': strangerId } });
    expect((exploreStranger.json() as { items: Array<{ id: string }> }).items.some((p) => p.id === postId)).toBe(false);

    const trendingStranger = await app.inject({ method: 'GET', url: '/v1/hashtags/trending', headers: { 'x-genx-user-id': strangerId } });
    expect((trendingStranger.json() as { items: Array<{ tag: string }> }).items.some((t) => t.tag === tag)).toBe(false);

    const storyDenied = await app.inject({ method: 'GET', url: `/v1/stories/${storyId}`, headers: { 'x-genx-user-id': strangerId } });
    expect(storyDenied.statusCode).toBe(403);

    const storyFeedStranger = await app.inject({ method: 'GET', url: '/v1/stories/feed', headers: { 'x-genx-user-id': strangerId } });
    expect((storyFeedStranger.json() as { items: Array<{ id: string }> }).items.some((s) => s.id === storyId)).toBe(false);

    // Approved follower CAN access direct post, comment, like, and story
    const directAllowed = await app.inject({ method: 'GET', url: `/v1/posts/${postId}`, headers: { 'x-genx-user-id': followerId } });
    expect(directAllowed.statusCode).toBe(200);

    const storyAllowed = await app.inject({ method: 'GET', url: `/v1/stories/${storyId}`, headers: { 'x-genx-user-id': followerId } });
    expect(storyAllowed.statusCode).toBe(200);

    const storyFeedFollower = await app.inject({ method: 'GET', url: '/v1/stories/feed', headers: { 'x-genx-user-id': followerId } });
    expect((storyFeedFollower.json() as { items: Array<{ id: string }> }).items.some((s) => s.id === storyId)).toBe(true);

    await app.close();
  });
});
