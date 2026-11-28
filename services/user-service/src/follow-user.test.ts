import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { PrismaUserRepository } from './prisma-repository.js';
import { FOLLOW_ACTIONS_PER_HOUR_LIMIT } from './follow-user.js';

const databaseUrl = process.env.USER_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);

suite('unified followUser single source of truth & rate limits', () => {
  const viewerId = randomUUID();
  const privateTargetId = randomUUID();
  const publicTargetId = randomUUID();
  const thirdUserId = randomUUID();
  const repository = prisma ? new PrismaUserRepository(prisma) : undefined;

  beforeAll(async () => {
    await prisma!.profile.createMany({
      data: [
        { userId: viewerId, displayName: 'Viewer', isPrivate: false },
        { userId: privateTargetId, displayName: 'Private Target', isPrivate: true },
        { userId: publicTargetId, displayName: 'Public Target', isPrivate: false },
        { userId: thirdUserId, displayName: 'Third User', isPrivate: false },
      ],
    });
  });

  afterAll(async () => {
    const ids = [viewerId, privateTargetId, publicTargetId, thirdUserId];
    await prisma!.followRequestAttempt.deleteMany({ where: { requesterId: { in: ids } } });
    await prisma!.followRequest.deleteMany({ where: { OR: [{ requesterId: { in: ids } }, { targetId: { in: ids } }] } });
    await prisma!.relationship.deleteMany({ where: { OR: [{ sourceUserId: { in: ids } }, { targetUserId: { in: ids } }] } });
    await prisma!.block.deleteMany({ where: { OR: [{ sourceUserId: { in: ids } }, { targetUserId: { in: ids } }] } });
    await prisma!.outboxEvent.deleteMany({ where: { aggregateId: { in: ids } } });
    await prisma!.profile.deleteMany({ where: { userId: { in: ids } } });
    await prisma!.$disconnect();
  });

  it('rejects self-follow and missing users cleanly, creates NO Relationship on private request, supports cancel -> re-request up to 3/30d, and enforces non-target 403 on accept', { timeout: 30_000 }, async () => {
    const app = buildApp({ repository: repository! });

    const selfRes = await app.inject({
      method: 'POST',
      url: `/v1/users/${viewerId}/follow`,
      headers: { 'x-genx-user-id': viewerId },
    });
    expect(selfRes.statusCode).toBe(400);

    const missingRes = await app.inject({
      method: 'POST',
      url: `/v1/users/${randomUUID()}/follow`,
      headers: { 'x-genx-user-id': viewerId },
    });
    expect(missingRes.statusCode).toBe(404);

    // Public follow -> FOLLOWING
    const pubFollow = await app.inject({
      method: 'POST',
      url: `/v1/users/${publicTargetId}/follow`,
      headers: { 'x-genx-user-id': viewerId },
    });
    expect(pubFollow.statusCode).toBe(200);
    expect(pubFollow.json()).toMatchObject({ state: 'FOLLOWING', targetIsPrivate: false });

    // Private follow -> REQUESTED with NO Relationship row created
    const privReq1 = await app.inject({
      method: 'POST',
      url: `/v1/users/${privateTargetId}/follow`,
      headers: { 'x-genx-user-id': viewerId },
    });
    expect(privReq1.statusCode).toBe(200);
    const req1Body = privReq1.json() as { state: string; followRequestId: string; targetIsPrivate: boolean };
    expect(req1Body).toMatchObject({ state: 'REQUESTED', targetIsPrivate: true });
    expect(req1Body.followRequestId).toBeTruthy();

    const relDuringReq = await prisma!.relationship.findUnique({
      where: { sourceUserId_targetUserId: { sourceUserId: viewerId, targetUserId: privateTargetId } },
    });
    expect(relDuringReq).toBeNull();

    // Non-target cannot accept or decline
    const wrongAccept = await app.inject({
      method: 'POST',
      url: `/v1/follow-requests/${req1Body.followRequestId}/accept`,
      headers: { 'x-genx-user-id': thirdUserId },
    });
    expect(wrongAccept.statusCode).toBe(403);

    // Count endpoint returns accurate count & privacy
    const countRes = await app.inject({
      method: 'GET',
      url: '/v1/follow-requests/count',
      headers: { 'x-genx-user-id': privateTargetId },
    });
    expect(countRes.statusCode).toBe(200);
    expect(countRes.json()).toEqual({ count: 1, isPrivate: true });

    // Cancel pending request -> removes request & allows re-request (attempt #2)
    const cancelRes = await app.inject({
      method: 'DELETE',
      url: `/v1/users/${privateTargetId}/follow`,
      headers: { 'x-genx-user-id': viewerId },
    });
    expect(cancelRes.statusCode).toBe(200);
    expect(cancelRes.json()).toMatchObject({ state: 'NONE', canceledRequest: true });

    // Request #2 -> Decline -> Request #3 -> Cancel -> Request #4 blocked at 3/30d
    const req2 = await app.inject({
      method: 'POST',
      url: `/v1/users/${privateTargetId}/follow`,
      headers: { 'x-genx-user-id': viewerId },
    });
    expect(req2.statusCode).toBe(200);
    const req2Id = (req2.json() as { followRequestId: string }).followRequestId;

    const declineRes = await app.inject({
      method: 'POST',
      url: `/v1/follow-requests/${req2Id}/decline`,
      headers: { 'x-genx-user-id': privateTargetId },
    });
    expect(declineRes.statusCode).toBe(200);

    const req3 = await app.inject({
      method: 'POST',
      url: `/v1/users/${privateTargetId}/follow`,
      headers: { 'x-genx-user-id': viewerId },
    });
    expect(req3.statusCode).toBe(200);
    await app.inject({
      method: 'DELETE',
      url: `/v1/users/${privateTargetId}/follow`,
      headers: { 'x-genx-user-id': viewerId },
    });

    const req4Blocked = await app.inject({
      method: 'POST',
      url: `/v1/users/${privateTargetId}/follow`,
      headers: { 'x-genx-user-id': viewerId },
    });
    expect(req4Blocked.statusCode).toBe(429);

    // Block in either direction returns 404 "not found" style on follow
    await app.inject({
      method: 'POST',
      url: '/v1/relationships/block',
      headers: { 'x-genx-user-id': thirdUserId },
      payload: { targetUserId: viewerId, idempotencyKey: randomUUID() },
    });
    const blockedFollow = await app.inject({
      method: 'POST',
      url: `/v1/users/${thirdUserId}/follow`,
      headers: { 'x-genx-user-id': viewerId },
    });
    expect(blockedFollow.statusCode).toBe(404);

    // Hourly 60-action rate limit check
    await prisma!.followRequestAttempt.createMany({
      data: Array.from({ length: FOLLOW_ACTIONS_PER_HOUR_LIMIT }, () => ({
        requesterId: thirdUserId,
        targetId: publicTargetId,
        action: 'FOLLOW',
      })),
    });
    const hourlyBlocked = await app.inject({
      method: 'POST',
      url: `/v1/users/${publicTargetId}/follow`,
      headers: { 'x-genx-user-id': thirdUserId },
    });
    expect(hourlyBlocked.statusCode).toBe(429);

    await app.close();
  });

  it('upserts privacy even when Profile row did not exist yet and auto-accepts pending requests on private -> public', { timeout: 20_000 }, async () => {
    const newOwnerId = randomUUID();
    const requesterId = randomUUID();
    await prisma!.profile.create({ data: { userId: requesterId, displayName: 'Req', isPrivate: false } });
    try {
      // Simulate owner with no Profile row toggling privacy ON
      const onRes = await repository!.updatePrivacyFlag(newOwnerId, true);
      expect(onRes).toEqual({ autoAccepted: [] });

      const req = await repository!.followDetailed(requesterId, newOwnerId, randomUUID());
      expect(req.status).toBe('PENDING');

      const offRes = await repository!.updatePrivacyFlag(newOwnerId, false);
      expect(offRes.autoAccepted).toHaveLength(1);
      expect(offRes.autoAccepted[0]?.requesterId).toBe(requesterId);

      const rel = await prisma!.relationship.findUnique({
        where: { sourceUserId_targetUserId: { sourceUserId: requesterId, targetUserId: newOwnerId } },
      });
      expect(rel?.status).toBe('FOLLOWING');
    } finally {
      await prisma!.followRequestAttempt.deleteMany({ where: { requesterId } });
      await prisma!.followRequest.deleteMany({ where: { targetId: newOwnerId } });
      await prisma!.relationship.deleteMany({ where: { targetUserId: newOwnerId } });
      await prisma!.outboxEvent.deleteMany({ where: { aggregateId: requesterId } });
      await prisma!.profile.deleteMany({ where: { userId: { in: [newOwnerId, requesterId] } } });
    }
  });
});
