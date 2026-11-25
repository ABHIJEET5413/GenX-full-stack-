import type { PrismaClient } from './generated/prisma/index.js';
import { HybridFanoutPolicy } from './fanout.js';

export type FollowerPage = { items: Array<{ userId: string }>; nextCursor?: string };
export interface FollowerReader { listFollowers(authorId: string, cursor: string | undefined, limit: number): Promise<FollowerPage>; }
export class HttpFollowerReader implements FollowerReader {
  constructor(private readonly baseUrl: string) {}
  async listFollowers(authorId: string, cursor: string | undefined, limit: number): Promise<FollowerPage> {
    const query = new URLSearchParams({ limit: String(limit), ...(cursor ? { cursor } : {}) });
    const response = await fetch(new URL(`/v1/relationships/followers?${query}`, this.baseUrl), { headers: { 'x-genx-user-id': authorId } });
    if (!response.ok) throw new Error('FOLLOWERS_UNAVAILABLE');
    const value: unknown = await response.json();
    if (!value || typeof value !== 'object' || !Array.isArray((value as { items?: unknown }).items)) throw new Error('INVALID_FOLLOWER_PAGE');
    const page = value as { items: Array<{ userId?: unknown }>; nextCursor?: unknown };
    if (page.items.some((item) => typeof item.userId !== 'string') || (page.nextCursor !== undefined && typeof page.nextCursor !== 'string')) throw new Error('INVALID_FOLLOWER_PAGE');
    return { items: page.items as Array<{ userId: string }>, ...(typeof page.nextCursor === 'string' ? { nextCursor: page.nextCursor } : {}) };
  }
}
type PublishPayload = { postId: string; authorId: string };

const payloadFrom = (value: unknown): PublishPayload | null => {
  if (!value || typeof value !== 'object') return null;
  const input = value as { postId?: unknown; authorId?: unknown };
  return typeof input.postId === 'string' && typeof input.authorId === 'string' ? { postId: input.postId, authorId: input.authorId } : null;
};

export const consumeFanoutEvents = async (prisma: PrismaClient, followers: FollowerReader, policy: HybridFanoutPolicy, batchSize = 50): Promise<number> => {
  const events = await prisma.outboxEvent.findMany({ where: { topic: 'content.post.published.v1', publishedAt: null }, orderBy: { createdAt: 'asc' }, take: batchSize });
  let consumed = 0;
  for (const event of events) {
    const payload = payloadFrom(event.payload); if (!payload) continue;
    const viewerIds: string[] = []; let cursor: string | undefined;
    do {
      const page = await followers.listFollowers(payload.authorId, cursor, 500);
      viewerIds.push(...page.items.map((item) => item.userId)); cursor = page.nextCursor;
    } while (cursor && viewerIds.length <= 10_000);
    const plan = policy.plan({ ...payload, followerCount: viewerIds.length });
    if (!plan) continue;
    try {
      await prisma.$transaction(async (database) => {
        await database.fanoutEventOperation.create({ data: { eventId: event.id } });
        if (plan.mode === 'FANOUT_ON_WRITE' && viewerIds.length) await database.feedItem.createMany({ data: viewerIds.map((viewerId) => ({ viewerId, postId: payload.postId, authorId: payload.authorId, publishedAt: event.createdAt })), skipDuplicates: true });
        await database.outboxEvent.update({ where: { id: event.id }, data: { publishedAt: new Date() } });
      });
      consumed += 1;
    } catch (error: unknown) {
      if (!(error instanceof Error) || !error.message.includes('Unique constraint')) throw error;
    }
  }
  return consumed;
};
