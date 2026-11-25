import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, describe, expect, it } from 'vitest';
import { PrismaMessagingRepository } from './prisma-repository.js';
import { ConversationAccessError, MessageOwnerError, MessageRequestAccessError, MessageRequestPendingError } from './repository.js';
import { expireDueMessages } from './vanish-job.js';
import { consumeMessageNotifications } from './notification-job.js';
import { PrismaNotificationInbox } from './prisma-notification-inbox.js';
import { deliverNotifications } from './notification-delivery.js';

const databaseUrl = process.env.MESSAGING_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);

suite('messaging persistence', () => {
  const creatorId = randomUUID();
  const memberId = randomUUID();
  const outsiderId = randomUUID();
  const repository = new PrismaMessagingRepository(prisma!);
  const inbox = new PrismaNotificationInbox(prisma!);
  let conversationId = '';
  let messageId = '';
  let replyId = '';
  let vanishId = '';
  let requestId = '';
  let requestConversationId = '';
  let requestMessageId = '';

  afterAll(async () => {
    const eventIds = await prisma!.outboxEvent.findMany({ where: { aggregateId: { in: [conversationId, messageId, replyId, vanishId, requestId, requestMessageId].filter(Boolean) } }, select: { id: true } });
    await prisma!.notificationEventOperation.deleteMany({ where: { eventId: { in: eventIds.map((event) => event.id) } } });
    await prisma!.notificationDelivery.deleteMany({ where: { notification: { recipientId: { in: [creatorId, memberId] } } } });
    await prisma!.notification.deleteMany({ where: { recipientId: { in: [creatorId, memberId] } } });
    if (messageId) {
      await prisma!.outboxEvent.deleteMany({ where: { aggregateId: messageId } });
      await prisma!.messageReactionOperation.deleteMany({ where: { messageId } });
      await prisma!.messageReaction.deleteMany({ where: { messageId } });
      await prisma!.messageEditOperation.deleteMany({ where: { messageId } });
      await prisma!.messageUnsendOperation.deleteMany({ where: { messageId } });
      await prisma!.messageReceiptOperation.deleteMany({ where: { messageId } });
      await prisma!.messageReceipt.deleteMany({ where: { messageId } });
      await prisma!.messageOperation.deleteMany({ where: { messageId } });
    }
    if (replyId) {
      await prisma!.outboxEvent.deleteMany({ where: { aggregateId: replyId } });
      await prisma!.messageOperation.deleteMany({ where: { messageId: replyId } });
    }
    if (vanishId) {
      await prisma!.outboxEvent.deleteMany({ where: { aggregateId: vanishId } });
      await prisma!.messageOperation.deleteMany({ where: { messageId: vanishId } });
    }
    if (conversationId) {
      await prisma!.outboxEvent.deleteMany({ where: { aggregateId: conversationId } });
      await prisma!.conversationPreferenceOperation.deleteMany({ where: { conversationId } });
      await prisma!.conversationOperation.deleteMany({ where: { conversationId } });
      await prisma!.conversation.deleteMany({ where: { id: conversationId } });
    }
    if (requestConversationId) {
      await prisma!.outboxEvent.deleteMany({ where: { aggregateId: { in: [requestId, requestMessageId] } } });
      await prisma!.messageRequestOperation.deleteMany({ where: { requestId } });
      await prisma!.conversation.deleteMany({ where: { id: requestConversationId } });
    }
    await prisma!.$disconnect();
  });

  it('replays conversation and message requests once and denies non-members', async () => {
    const conversationInput = { memberIds: [memberId, creatorId], idempotencyKey: randomUUID() };
    const firstConversation = await repository.createConversation(creatorId, conversationInput);
    conversationId = firstConversation.id;
    await expect(repository.createConversation(creatorId, conversationInput)).resolves.toEqual(firstConversation);
    expect(await prisma!.conversationMember.count({ where: { conversationId } })).toBe(2);
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: conversationId, topic: 'messaging.conversation.created.v1' } })).toBe(1);
    const muteInput = { conversationId, muted: true, idempotencyKey: randomUUID() };
    await repository.setMute(creatorId, muteInput);
    await repository.setMute(creatorId, muteInput);
    expect((await prisma!.conversationMember.findUniqueOrThrow({ where: { conversationId_userId: { conversationId, userId: creatorId } } })).mutedAt).not.toBeNull();
    expect((await prisma!.conversationMember.findUniqueOrThrow({ where: { conversationId_userId: { conversationId, userId: memberId } } })).mutedAt).toBeNull();
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: conversationId, topic: 'messaging.conversation.mute.enabled.v1' } })).toBe(1);
    const archiveInput = { conversationId, archived: true, idempotencyKey: randomUUID() };
    await repository.setArchive(creatorId, archiveInput);
    await repository.setArchive(creatorId, archiveInput);
    expect((await prisma!.conversationMember.findUniqueOrThrow({ where: { conversationId_userId: { conversationId, userId: creatorId } } })).archivedAt).not.toBeNull();
    expect((await prisma!.conversationMember.findUniqueOrThrow({ where: { conversationId_userId: { conversationId, userId: memberId } } })).archivedAt).toBeNull();
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: conversationId, topic: 'messaging.conversation.archive.enabled.v1' } })).toBe(1);
    await expect(repository.setMute(outsiderId, { conversationId, muted: true, idempotencyKey: randomUUID() })).rejects.toBeInstanceOf(ConversationAccessError);

    const messageInput = { conversationId, body: 'Integration message', idempotencyKey: randomUUID() };
    const firstMessage = await repository.send(memberId, messageInput);
    messageId = firstMessage.id;
    await expect(repository.send(memberId, messageInput)).resolves.toMatchObject({ id: messageId });
    expect(await prisma!.message.count({ where: { id: messageId } })).toBe(1);
    const payload = await prisma!.$queryRaw<{ partition: string; body: string | null }[]>`SELECT tableoid::regclass::text AS partition, "body" FROM "MessagePayload" WHERE "messageId" = ${messageId}::uuid`;
    expect(payload).toHaveLength(1);
    expect(payload[0]).toMatchObject({ body: 'Integration message' });
    expect(payload[0]?.partition).not.toBe('"MessagePayload"');
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: messageId, topic: 'messaging.message.sent.v1' } })).toBe(1);
    const replyInput = { conversationId, replyToMessageId: messageId, body: 'Integration reply', idempotencyKey: randomUUID() };
    const reply = await repository.send(creatorId, replyInput);
    replyId = reply.id;
    await expect(repository.send(creatorId, replyInput)).resolves.toMatchObject({ id: reply.id, replyToMessageId: messageId });
    expect(reply.replyToMessageId).toBe(messageId);
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: reply.id, topic: 'messaging.message.sent.v1' } })).toBe(1);
    const notificationsBefore = await prisma!.outboxEvent.count({ where: { topic: 'messaging.notification.created.v1' } });
    expect(await consumeMessageNotifications(prisma!, 100, [messageId, replyId])).toBe(2);
    expect(await consumeMessageNotifications(prisma!, 100, [messageId, replyId])).toBe(0);
    expect(await prisma!.outboxEvent.count({ where: { topic: 'messaging.notification.created.v1' } })).toBe(notificationsBefore + 1);
    expect((await inbox.list(creatorId, { limit: 10 })).items).toEqual([]);
    const notificationPage = await inbox.list(memberId, { limit: 10 });
    expect(notificationPage.items).toMatchObject([{ type: 'MESSAGE', conversationId, actorId: creatorId, count: 1, readAt: null }]);
    await inbox.markRead(memberId, { notificationId: notificationPage.items[0]!.id });
    expect((await inbox.list(memberId, { limit: 10 })).items[0]?.readAt).not.toBeNull();
    let delivered = 0;
    const inApp = { channel: 'IN_APP' as const, deliver: async () => { delivered += 1; } };
    await expect(deliverNotifications(prisma!, [inApp], 100, [notificationPage.items[0]!.id])).resolves.toBe(1);
    await expect(deliverNotifications(prisma!, [inApp], 100, [notificationPage.items[0]!.id])).resolves.toBe(0);
    expect(delivered).toBe(1);
    expect(await prisma!.notificationDelivery.count({ where: { notificationId: notificationPage.items[0]!.id, channel: 'IN_APP', status: 'SENT' } })).toBe(1);
    const searchPage = await repository.search(creatorId, { conversationId, query: 'Integration', limit: 1 });
    expect(searchPage.items).toHaveLength(1);
    expect(searchPage.nextCursor).toBeDefined();
    await expect(repository.search(outsiderId, { conversationId, query: 'Integration', limit: 10 })).rejects.toBeInstanceOf(ConversationAccessError);
    const vanishAt = new Date(Date.now() + 1_000);
    const vanishing = await repository.send(memberId, { conversationId, body: 'Vanishing integration message', vanishAt, idempotencyKey: randomUUID() });
    vanishId = vanishing.id;
    expect(await expireDueMessages(prisma!, new Date(vanishAt.getTime() + 1_000))).toBe(1);
    expect(await expireDueMessages(prisma!, new Date(vanishAt.getTime() + 2_000))).toBe(0);
    expect(await prisma!.message.findUniqueOrThrow({ where: { id: vanishId } })).toMatchObject({ body: null });
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: vanishId, topic: 'messaging.message.vanished.v1' } })).toBe(1);
    const deliveryInput = { messageId, status: 'DELIVERED' as const, idempotencyKey: randomUUID() };
    const delivery = await repository.markReceipt(creatorId, deliveryInput);
    await expect(repository.markReceipt(creatorId, deliveryInput)).resolves.toEqual(delivery);
    expect(delivery.deliveredAt).not.toBeNull();
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: messageId, topic: 'messaging.message.delivered.v1' } })).toBe(1);
    const read = await repository.markReceipt(creatorId, { messageId, status: 'READ', idempotencyKey: randomUUID() });
    expect(read.readAt).not.toBeNull();
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: messageId, topic: 'messaging.message.read.v1' } })).toBe(1);
    const editInput = { messageId, body: 'Edited integration message', idempotencyKey: randomUUID() };
    const edited = await repository.edit(memberId, editInput);
    await expect(repository.edit(memberId, editInput)).resolves.toMatchObject({ id: messageId, body: 'Edited integration message' });
    expect(edited.editedAt).not.toBeNull();
    expect(await prisma!.messagePayload.findFirst({ where: { messageId }, select: { body: true } })).toEqual({ body: 'Edited integration message' });
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: messageId, topic: 'messaging.message.edited.v1' } })).toBe(1);
    await expect(repository.edit(creatorId, { messageId, body: 'Not mine', idempotencyKey: randomUUID() })).rejects.toBeInstanceOf(MessageOwnerError);
    const reactionInput = { messageId, emoji: '👍', idempotencyKey: randomUUID() };
    await repository.addReaction(creatorId, reactionInput);
    await repository.addReaction(creatorId, reactionInput);
    expect(await prisma!.messageReaction.count({ where: { messageId, userId: creatorId, emoji: '👍' } })).toBe(1);
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: messageId, topic: 'messaging.message.reaction.added.v1' } })).toBe(1);
    const removeReactionInput = { messageId, emoji: '👍', idempotencyKey: randomUUID() };
    await repository.removeReaction(creatorId, removeReactionInput);
    await repository.removeReaction(creatorId, removeReactionInput);
    expect(await prisma!.messageReaction.count({ where: { messageId, userId: creatorId, emoji: '👍' } })).toBe(0);
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: messageId, topic: 'messaging.message.reaction.removed.v1' } })).toBe(1);
    const pinInput = { messageId, pinned: true, idempotencyKey: randomUUID() };
    await repository.setPin(creatorId, pinInput);
    await repository.setPin(creatorId, pinInput);
    expect(await prisma!.messagePin.findUnique({ where: { messageId } })).toMatchObject({ pinnedBy: creatorId });
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: messageId, topic: 'messaging.message.pin.added.v1' } })).toBe(1);
    const unpinInput = { messageId, pinned: false, idempotencyKey: randomUUID() };
    await repository.setPin(creatorId, unpinInput);
    await repository.setPin(creatorId, unpinInput);
    expect(await prisma!.messagePin.findUnique({ where: { messageId } })).toBeNull();
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: messageId, topic: 'messaging.message.pin.removed.v1' } })).toBe(1);
    await expect(repository.setPin(outsiderId, { messageId, pinned: true, idempotencyKey: randomUUID() })).rejects.toBeInstanceOf(ConversationAccessError);
    await expect(repository.addReaction(outsiderId, { messageId, emoji: '👍', idempotencyKey: randomUUID() })).rejects.toBeInstanceOf(ConversationAccessError);
    const unsendInput = { messageId, idempotencyKey: randomUUID() };
    const unsent = await repository.unsend(memberId, unsendInput);
    await expect(repository.unsend(memberId, unsendInput)).resolves.toMatchObject({ id: messageId, body: null });
    expect(unsent.unsentAt).not.toBeNull();
    expect(await prisma!.messagePayload.findFirst({ where: { messageId }, select: { body: true } })).toEqual({ body: null });
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: messageId, topic: 'messaging.message.unsent.v1' } })).toBe(1);
    await expect(repository.send(outsiderId, { conversationId, body: 'Not allowed', idempotencyKey: randomUUID() })).rejects.toBeInstanceOf(ConversationAccessError);
    await expect(repository.markReceipt(outsiderId, { messageId, status: 'READ', idempotencyKey: randomUUID() })).rejects.toBeInstanceOf(ConversationAccessError);
  });
  it('holds an initial message until its recipient accepts the request', async () => {
    const input = { recipientId: memberId, body: 'May I message you?', idempotencyKey: randomUUID() };
    const request = await repository.createMessageRequest(creatorId, input);
    requestId = request.id; requestConversationId = request.conversationId;
    await expect(repository.createMessageRequest(creatorId, input)).resolves.toMatchObject({ id: request.id, status: 'PENDING' });
    const initial = await prisma!.message.findFirstOrThrow({ where: { conversationId: requestConversationId } }); requestMessageId = initial.id;
    expect(await repository.listMessageRequests(memberId, { limit: 10 })).toMatchObject({ items: [{ id: request.id, requesterId: creatorId, status: 'PENDING' }] });
    await expect(repository.send(creatorId, { conversationId: requestConversationId, body: 'Follow up', idempotencyKey: randomUUID() })).rejects.toBeInstanceOf(MessageRequestPendingError);
    await expect(repository.respondMessageRequest(outsiderId, { requestId: request.id, action: 'ACCEPT', idempotencyKey: randomUUID() })).rejects.toBeInstanceOf(MessageRequestAccessError);
    const response = { requestId: request.id, action: 'ACCEPT' as const, idempotencyKey: randomUUID() };
    await expect(repository.respondMessageRequest(memberId, response)).resolves.toMatchObject({ id: request.id, status: 'ACCEPTED' });
    await expect(repository.respondMessageRequest(memberId, response)).resolves.toMatchObject({ id: request.id, status: 'ACCEPTED' });
    expect(await repository.send(creatorId, { conversationId: requestConversationId, body: 'Thanks!', idempotencyKey: randomUUID() })).toMatchObject({ conversationId: requestConversationId });
    expect(await prisma!.outboxEvent.count({ where: { aggregateId: request.id, topic: 'messaging.message-request.accepted.v1' } })).toBe(1);
  });
});
