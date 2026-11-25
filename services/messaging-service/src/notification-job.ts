import { Prisma, type PrismaClient } from './generated/prisma/index.js';

const duplicate = (error: unknown): boolean => error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

export const consumeMessageNotifications = async (prisma: PrismaClient, batchSize = 100, messageIds?: readonly string[]): Promise<number> => {
  const events = await prisma.outboxEvent.findMany({ where: { topic: 'messaging.message.sent.v1', ...(messageIds ? { aggregateId: { in: [...messageIds] } } : {}) }, orderBy: { createdAt: 'asc' }, take: batchSize });
  let processed = 0;
  for (const event of events) {
    const delivered = await prisma.$transaction(async (database) => {
      try { await database.notificationEventOperation.create({ data: { eventId: event.id } }); }
      catch (error: unknown) { if (duplicate(error)) return false; throw error; }
      const message = await database.message.findUnique({ where: { id: event.aggregateId }, select: { conversationId: true, senderId: true, conversation: { select: { members: { where: { mutedAt: null }, select: { userId: true } } } } } });
      if (!message) return false;
      for (const member of message.conversation.members) {
        if (member.userId === message.senderId) continue;
        const notification = await database.notification.upsert({
          where: { recipientId_groupKey: { recipientId: member.userId, groupKey: `message:${message.conversationId}` } },
          create: { recipientId: member.userId, groupKey: `message:${message.conversationId}`, type: 'MESSAGE', conversationId: message.conversationId, actorId: message.senderId, latestEventAt: event.createdAt },
          update: { actorId: message.senderId, count: { increment: 1 }, latestEventAt: event.createdAt, readAt: null }
        });
        await database.outboxEvent.create({ data: { topic: 'messaging.notification.created.v1', aggregateId: notification.id, payload: { notificationId: notification.id, recipientId: member.userId, type: notification.type } } });
      }
      return true;
    });
    if (delivered) processed += 1;
  }
  return processed;
};
