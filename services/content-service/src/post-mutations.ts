import type { Prisma, PrismaClient } from './generated/prisma/index.js';
import { extractHashtagsAndMentions } from './discovery.js';
import { PostForbiddenError } from './profile-content.js';
import { PostNotFoundError, type UpdatePost } from './repository.js';

export type UpdatedPostResult = {
  id: string;
  authorId: string;
  caption: string | null;
  location: string | null;
  hideLikeCount: boolean;
  commentsDisabled: boolean;
  updatedAt: Date;
};

export async function updateOwnPostTx(
  prisma: PrismaClient,
  authorId: string,
  postId: string,
  input: UpdatePost,
): Promise<UpdatedPostResult> {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const existing = await tx.post.findUnique({
      where: { id: postId },
      select: { id: true, authorId: true, status: true },
    });
    if (!existing || existing.status === 'DELETED') throw new PostNotFoundError();
    if (existing.authorId !== authorId) throw new PostForbiddenError();

    const data: Prisma.PostUpdateInput = {};
    if (input.caption !== undefined) data.caption = input.caption;
    if (input.location !== undefined) data.location = input.location;
    if (input.hideLikeCount !== undefined) data.hideLikeCount = input.hideLikeCount;
    if (input.commentsDisabled !== undefined) data.commentsDisabled = input.commentsDisabled;

    const updated = await tx.post.update({
      where: { id: postId },
      data,
      select: {
        id: true,
        authorId: true,
        caption: true,
        location: true,
        hideLikeCount: true,
        commentsDisabled: true,
        updatedAt: true,
      },
    });

    if (input.caption !== undefined) {
      await tx.postTag.deleteMany({ where: { postId } });
      await tx.postMention.deleteMany({ where: { postId } });
      const extracted = extractHashtagsAndMentions(input.caption ?? undefined);
      if (extracted.tags.length > 0) {
        await tx.postTag.createMany({
          data: extracted.tags.map((tag) => ({ postId, tag })),
          skipDuplicates: true,
        });
      }
      if (extracted.mentions.length > 0) {
        await tx.postMention.createMany({
          data: extracted.mentions.map((username) => ({ postId, username })),
          skipDuplicates: true,
        });
      }
    }

    await tx.outboxEvent.create({
      data: {
        topic: 'content.post.updated.v1',
        aggregateId: postId,
        payload: {
          postId,
          authorId,
          hideLikeCount: updated.hideLikeCount,
          commentsDisabled: updated.commentsDisabled,
        },
      },
    });

    return updated;
  });
}
