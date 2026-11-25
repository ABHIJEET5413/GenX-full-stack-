import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaContentRepository } from './prisma-repository.js';

const databaseUrl = process.env.CONTENT_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);

suite('content persistence', () => {
  const authorId = randomUUID();
  const mediaId = randomUUID();
  const key = randomUUID();
  const repository = new PrismaContentRepository(prisma!);
  let postId = '';

  beforeAll(async () => {
    await prisma!.mediaAsset.create({ data: { id: mediaId, ownerId: authorId, objectKey: `integration/${mediaId}`, contentType: 'image/jpeg', status: 'READY' } });
  });

  afterAll(async () => {
    if (postId) {
      await prisma!.outboxEvent.deleteMany({ where: { aggregateId: postId } });
      await prisma!.postMutation.deleteMany({ where: { postId } });
      await prisma!.postLike.deleteMany({ where: { postId } });
      await prisma!.postSave.deleteMany({ where: { postId } });
      await prisma!.postTag.deleteMany({ where: { postId } });
      await prisma!.feedItem.deleteMany({ where: { postId } });
      await prisma!.comment.deleteMany({ where: { postId } });
      await prisma!.postMedia.deleteMany({ where: { postId } });
      await prisma!.post.deleteMany({ where: { id: postId } });
    }
    await prisma!.mediaAsset.deleteMany({ where: { id: mediaId } });
    await prisma!.$disconnect();
  });

  it('replays publish and like idempotently with one event each', async () => {
    const input = { idempotencyKey: key, caption: 'Integration post', mediaIds: [mediaId], mediaAltText: [{ mediaId, altText: 'Integration image' }], tags: ['integration'] };
    const first = await repository.publish(authorId, input);
    postId = first.id;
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
    await prisma!.feedItem.create({ data: { viewerId: authorId, postId, authorId } });
    await expect(repository.listByAuthor(authorId, undefined, 20)).resolves.toEqual({ items: [] });
    await expect(repository.listHomeFeed(authorId, undefined, 20)).resolves.toEqual({ items: [] });
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: postId, topic: 'content.post.archived.v1' } })).toBe(1);
  });
});
