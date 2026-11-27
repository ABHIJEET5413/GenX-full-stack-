import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { InvalidReelMediaError, PrismaDiscoveryRepository } from './discovery.js';
import { PrismaContentRepository } from './prisma-repository.js';
import { ScheduledPostPublisher } from './schedule-worker.js';

const databaseUrl = process.env.CONTENT_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);

suite('content persistence', () => {
  const authorId = randomUUID();
  const mediaId = randomUUID();
  const mp4MediaId = randomUUID();
  const key = randomUUID();
  const repository = new PrismaContentRepository(prisma!);
  const discovery = new PrismaDiscoveryRepository(prisma!, null);
  const createdPostIds: string[] = [];
  let postId = '';

  beforeAll(async () => {
    await prisma!.mediaAsset.createMany({
      data: [
        { id: mediaId, ownerId: authorId, objectKey: `integration/${mediaId}`, contentType: 'image/jpeg', status: 'READY' },
        { id: mp4MediaId, ownerId: authorId, objectKey: `integration/${mp4MediaId}.mp4`, contentType: 'video/mp4', status: 'READY' },
      ],
    });
  });

  afterAll(async () => {
    const ids = Array.from(new Set([...(postId ? [postId] : []), ...createdPostIds]));
    for (const id of ids) {
      await prisma!.outboxEvent.deleteMany({ where: { aggregateId: id } });
      await prisma!.postMutation.deleteMany({ where: { postId: id } });
      await prisma!.postLike.deleteMany({ where: { postId: id } });
      await prisma!.postSave.deleteMany({ where: { postId: id } });
      await prisma!.postTag.deleteMany({ where: { postId: id } });
      await prisma!.feedItem.deleteMany({ where: { postId: id } });
      await prisma!.comment.deleteMany({ where: { postId: id } });
      await prisma!.postMedia.deleteMany({ where: { postId: id } });
      await prisma!.post.deleteMany({ where: { id } });
    }
    await prisma!.mediaAsset.deleteMany({ where: { id: { in: [mediaId, mp4MediaId] } } });
    await prisma!.$disconnect();
  });

  it('replays publish and like idempotently with one event each', async () => {
    const input = { idempotencyKey: key, caption: 'Integration post', mediaIds: [mediaId], mediaAltText: [{ mediaId, altText: 'Integration image' }], tags: ['integration'] };
    const first = await repository.publish(authorId, input);
    postId = first.id;
    createdPostIds.push(postId);
    await expect(repository.publish(authorId, input)).resolves.toMatchObject({ id: postId });
    expect(await prisma!.post.count({ where: { id: postId } })).toBe(1);
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: postId, topic: 'content.post.published.v1' } })).toBe(1);

    const likeKey = randomUUID();
    await repository.like(authorId, postId, likeKey);
    await repository.like(authorId, postId, likeKey);
    expect(await prisma!.postLike.count({ where: { postId, userId: authorId } })).toBe(1);
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: postId, topic: 'content.post.liked.v1' } })).toBe(1);
  });

  it('removes archived posts from author listings and feed reads', async () => {
    const archiveKey = randomUUID();
    await repository.archive(authorId, postId, archiveKey);
    await prisma!.feedItem.upsert({
      where: { viewerId_postId: { viewerId: authorId, postId } },
      create: { viewerId: authorId, postId, authorId },
      update: {},
    });
    await expect(repository.listByAuthor(authorId, undefined, 20)).resolves.toEqual({ items: [] });
    await expect(repository.listHomeFeed(authorId, undefined, 20)).resolves.toEqual({ items: [] });
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: postId, topic: 'content.post.archived.v1' } })).toBe(1);
  });

  it('routes Posts to Home/Profile, enforces MP4 Reels to /v1/reels only, and honors scheduled publishing', async () => {
    await expect(
      discovery.createReel(authorId, { idempotencyKey: randomUUID(), mediaId, durationMs: 10_000 }),
    ).rejects.toBeInstanceOf(InvalidReelMediaError);

    const immediatePost = await repository.publish(authorId, {
      idempotencyKey: randomUUID(),
      caption: 'Live feed post',
      mediaIds: [mediaId],
    });
    createdPostIds.push(immediatePost.id);

    const immediateReel = await discovery.createReel(authorId, {
      idempotencyKey: randomUUID(),
      caption: 'Live reel',
      mediaId: mp4MediaId,
      durationMs: 12_000,
    });
    createdPostIds.push(immediateReel.id);

    const scheduledAt = new Date(Date.now() + 120_000);
    const scheduledReel = await discovery.createReel(authorId, {
      idempotencyKey: randomUUID(),
      caption: 'Scheduled reel',
      mediaId: mp4MediaId,
      durationMs: 14_000,
      scheduledAt,
    });
    createdPostIds.push(scheduledReel.id);

    const home = await repository.listHomeFeed(authorId, undefined, 20);
    const byAuthor = await repository.listByAuthor(authorId, undefined, 20);
    const reelsBefore = await discovery.listReels(undefined, 50);

    expect(home.items.some((p) => p.id === immediatePost.id)).toBe(true);
    expect(home.items.some((p) => p.id === immediateReel.id || p.id === scheduledReel.id)).toBe(false);
    expect(byAuthor.items.some((p) => p.id === immediatePost.id)).toBe(true);
    expect(byAuthor.items.some((p) => p.id === immediateReel.id || p.id === scheduledReel.id)).toBe(false);
    expect(reelsBefore.items.some((r) => r.id === immediateReel.id)).toBe(true);
    expect(reelsBefore.items.some((r) => r.id === immediatePost.id || r.id === scheduledReel.id)).toBe(false);

    const publisher = new ScheduledPostPublisher(prisma!, () => new Date(scheduledAt.getTime() + 1_000));
    await publisher.publishDue();

    const reelsAfter = await discovery.listReels(undefined, 50);
    const homeAfter = await repository.listHomeFeed(authorId, undefined, 20);
    expect(reelsAfter.items.some((r) => r.id === scheduledReel.id)).toBe(true);
    expect(homeAfter.items.some((p) => p.id === scheduledReel.id)).toBe(false);
  });
});
