import type { PrismaClient } from './generated/prisma/index.js';

export const expireDueMessages = async (prisma: PrismaClient, now = new Date(), batchSize = 100): Promise<number> => {
  const candidates = await prisma.message.findMany({ where: { vanishAt: { lte: now }, unsentAt: null }, select: { id: true, conversationId: true, senderId: true }, take: batchSize, orderBy: [{ vanishAt: 'asc' }, { id: 'asc' }] });
  let expired = 0;
  for (const candidate of candidates) {
    await prisma.$transaction(async (database) => {
      const claimed = await database.message.updateMany({ where: { id: candidate.id, unsentAt: null, vanishAt: { lte: now } }, data: { body: null, unsentAt: now } });
      if (claimed.count === 0) return;
      await database.outboxEvent.create({ data: { topic: 'messaging.message.vanished.v1', aggregateId: candidate.id, payload: { messageId: candidate.id, conversationId: candidate.conversationId, senderId: candidate.senderId, vanishedAt: now.toISOString() } } });
      expired += 1;
    });
  }
  return expired;
};
