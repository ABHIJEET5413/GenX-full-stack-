import { PrismaClient, type Prisma } from '@prisma/client';
import type { CreateConversation, EditMessage, MarkMessageReceipt, MessagePage, MessageReaction, MessageReceiptRecord, MessageRecord, MessagingRepository, MessageSearchQuery, SendMessage, SetConversationArchive, SetConversationMute, UnsendMessage } from './repository.js';
import { ConversationAccessError, MessageOwnerError, MessageUnavailableError, ReplyTargetError } from './repository.js';

export class PrismaMessagingRepository implements MessagingRepository {
  constructor(private readonly prisma: PrismaClient) {}
  async isReady(): Promise<boolean> { try { await this.prisma.$queryRaw`SELECT 1`; return true; } catch { return false; } }
  async isMember(userId: string, conversationId: string): Promise<boolean> {
    return Boolean(await this.prisma.conversationMember.findUnique({ where: { conversationId_userId: { conversationId, userId } }, select: { userId: true } }));
  }
  async createConversation(creatorId: string, input: CreateConversation): Promise<{ id: string }> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.conversationOperation.findUnique({ where: { creatorId_idempotencyKey: { creatorId, idempotencyKey: input.idempotencyKey } }, select: { conversationId: true } });
      if (prior) return { id: prior.conversationId };
      const members = [...new Set([creatorId, ...input.memberIds])];
      const conversation = await database.conversation.create({ data: { members: { createMany: { data: members.map((userId) => ({ userId })) } } }, select: { id: true } });
      await database.conversationOperation.create({ data: { creatorId, idempotencyKey: input.idempotencyKey, conversationId: conversation.id } });
      await database.outboxEvent.create({ data: { topic: 'messaging.conversation.created.v1', aggregateId: conversation.id, payload: { conversationId: conversation.id, creatorId, memberIds: members, idempotencyKey: input.idempotencyKey } } });
      return conversation;
    });
  }
  async send(senderId: string, input: SendMessage): Promise<MessageRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.messageOperation.findUnique({ where: { senderId_idempotencyKey: { senderId, idempotencyKey: input.idempotencyKey } }, select: { messageId: true } });
      if (prior) { const message = await database.message.findUnique({ where: { id: prior.messageId } }); if (message) return message; }
      const membership = await database.conversationMember.findUnique({ where: { conversationId_userId: { conversationId: input.conversationId, userId: senderId } }, select: { userId: true } });
      if (!membership) throw new ConversationAccessError();
      if (input.replyToMessageId) {
        const parent = await database.message.findUnique({ where: { id: input.replyToMessageId }, select: { conversationId: true, unsentAt: true } });
        if (!parent || parent.conversationId !== input.conversationId || parent.unsentAt) throw new ReplyTargetError();
      }
      const message = await database.message.create({ data: { conversationId: input.conversationId, senderId, body: input.body, replyToMessageId: input.replyToMessageId ?? null, vanishAt: input.vanishAt ?? null } });
      await database.messageOperation.create({ data: { senderId, idempotencyKey: input.idempotencyKey, messageId: message.id } });
      await database.outboxEvent.create({ data: { topic: 'messaging.message.sent.v1', aggregateId: message.id, payload: { messageId: message.id, conversationId: message.conversationId, senderId, replyToMessageId: message.replyToMessageId, vanishAt: message.vanishAt?.toISOString() ?? null, idempotencyKey: input.idempotencyKey } } });
      return message;
    });
  }
  async markReceipt(readerId: string, input: MarkMessageReceipt): Promise<MessageReceiptRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.messageReceiptOperation.findUnique({ where: { readerId_idempotencyKey: { readerId, idempotencyKey: input.idempotencyKey } }, select: { messageId: true } });
      if (prior) {
        const receipt = await database.messageReceipt.findUnique({ where: { messageId_userId: { messageId: prior.messageId, userId: readerId } } });
        if (receipt) return receipt;
      }
      const message = await database.message.findUnique({ where: { id: input.messageId }, select: { id: true, conversationId: true } });
      if (!message || !await database.conversationMember.findUnique({ where: { conversationId_userId: { conversationId: message.conversationId, userId: readerId } }, select: { userId: true } })) throw new ConversationAccessError();
      const existing = await database.messageReceipt.findUnique({ where: { messageId_userId: { messageId: message.id, userId: readerId } } });
      const reachedStatus = input.status === 'DELIVERED' ? Boolean(existing?.deliveredAt) : Boolean(existing?.readAt);
      const now = new Date();
      const receipt = reachedStatus && existing ? existing : await database.messageReceipt.upsert({
        where: { messageId_userId: { messageId: message.id, userId: readerId } },
        create: { messageId: message.id, userId: readerId, deliveredAt: now, ...(input.status === 'READ' ? { readAt: now } : {}) },
        update: input.status === 'READ' ? { deliveredAt: existing?.deliveredAt ?? now, readAt: now } : { deliveredAt: now }
      });
      await database.messageReceiptOperation.create({ data: { readerId, idempotencyKey: input.idempotencyKey, messageId: message.id } });
      if (!reachedStatus) await database.outboxEvent.create({ data: { topic: `messaging.message.${input.status.toLowerCase()}.v1`, aggregateId: message.id, payload: { messageId: message.id, conversationId: message.conversationId, readerId, status: input.status, idempotencyKey: input.idempotencyKey } } });
      return receipt;
    });
  }
  async edit(senderId: string, input: EditMessage): Promise<MessageRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.messageEditOperation.findUnique({ where: { editorId_idempotencyKey: { editorId: senderId, idempotencyKey: input.idempotencyKey } }, select: { messageId: true } });
      if (prior) { const message = await database.message.findUnique({ where: { id: prior.messageId } }); if (message) return message; }
      const message = await database.message.findUnique({ where: { id: input.messageId } });
      if (!message || message.unsentAt) throw new MessageUnavailableError();
      if (message.senderId !== senderId) throw new MessageOwnerError();
      const edited = await database.message.update({ where: { id: message.id }, data: { body: input.body, editedAt: new Date() } });
      await database.messageEditOperation.create({ data: { editorId: senderId, idempotencyKey: input.idempotencyKey, messageId: message.id } });
      await database.outboxEvent.create({ data: { topic: 'messaging.message.edited.v1', aggregateId: message.id, payload: { messageId: message.id, conversationId: message.conversationId, senderId, idempotencyKey: input.idempotencyKey } } });
      return edited;
    });
  }
  async unsend(senderId: string, input: UnsendMessage): Promise<MessageRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.messageUnsendOperation.findUnique({ where: { senderId_idempotencyKey: { senderId, idempotencyKey: input.idempotencyKey } }, select: { messageId: true } });
      if (prior) { const message = await database.message.findUnique({ where: { id: prior.messageId } }); if (message) return message; }
      const message = await database.message.findUnique({ where: { id: input.messageId } });
      if (!message) throw new MessageUnavailableError();
      if (message.senderId !== senderId) throw new MessageOwnerError();
      const unsent = message.unsentAt ? message : await database.message.update({ where: { id: message.id }, data: { body: null, unsentAt: new Date() } });
      await database.messageUnsendOperation.create({ data: { senderId, idempotencyKey: input.idempotencyKey, messageId: message.id } });
      if (!message.unsentAt) await database.outboxEvent.create({ data: { topic: 'messaging.message.unsent.v1', aggregateId: message.id, payload: { messageId: message.id, conversationId: message.conversationId, senderId, idempotencyKey: input.idempotencyKey } } });
      return unsent;
    });
  }
  async addReaction(userId: string, input: MessageReaction): Promise<void> { await this.react(userId, input, true); }
  async removeReaction(userId: string, input: MessageReaction): Promise<void> { await this.react(userId, input, false); }
  private async react(userId: string, input: MessageReaction, add: boolean): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      if (await database.messageReactionOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } }, select: { id: true } })) return;
      const message = await database.message.findUnique({ where: { id: input.messageId }, select: { id: true, conversationId: true, unsentAt: true } });
      if (!message || message.unsentAt) throw new MessageUnavailableError();
      if (!await database.conversationMember.findUnique({ where: { conversationId_userId: { conversationId: message.conversationId, userId } }, select: { userId: true } })) throw new ConversationAccessError();
      const existing = await database.messageReaction.findUnique({ where: { messageId_userId_emoji: { messageId: message.id, userId, emoji: input.emoji } }, select: { messageId: true } });
      if (add && !existing) await database.messageReaction.create({ data: { messageId: message.id, userId, emoji: input.emoji } });
      if (!add && existing) await database.messageReaction.delete({ where: { messageId_userId_emoji: { messageId: message.id, userId, emoji: input.emoji } } });
      await database.messageReactionOperation.create({ data: { userId, idempotencyKey: input.idempotencyKey, messageId: message.id } });
      if ((add && !existing) || (!add && existing)) await database.outboxEvent.create({ data: { topic: `messaging.message.reaction.${add ? 'added' : 'removed'}.v1`, aggregateId: message.id, payload: { messageId: message.id, conversationId: message.conversationId, userId, emoji: input.emoji, idempotencyKey: input.idempotencyKey } } });
    });
  }
  async setMute(userId: string, input: SetConversationMute): Promise<void> { await this.preference(userId, input, 'MUTE', input.muted); }
  async setArchive(userId: string, input: SetConversationArchive): Promise<void> { await this.preference(userId, input, 'ARCHIVE', input.archived); }
  private async preference(userId: string, input: SetConversationMute | SetConversationArchive, action: 'MUTE' | 'ARCHIVE', enabled: boolean): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      if (await database.conversationPreferenceOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } }, select: { id: true } })) return;
      const membership = await database.conversationMember.findUnique({ where: { conversationId_userId: { conversationId: input.conversationId, userId } } });
      if (!membership) throw new ConversationAccessError();
      const changed = action === 'MUTE' ? Boolean(membership.mutedAt) !== enabled : Boolean(membership.archivedAt) !== enabled;
      if (changed) await database.conversationMember.update({ where: { conversationId_userId: { conversationId: input.conversationId, userId } }, data: action === 'MUTE' ? { mutedAt: enabled ? new Date() : null } : { archivedAt: enabled ? new Date() : null } });
      await database.conversationPreferenceOperation.create({ data: { userId, idempotencyKey: input.idempotencyKey, conversationId: input.conversationId, action } });
      if (changed) await database.outboxEvent.create({ data: { topic: `messaging.conversation.${action.toLowerCase()}.${enabled ? 'enabled' : 'disabled'}.v1`, aggregateId: input.conversationId, payload: { conversationId: input.conversationId, userId, action, enabled, idempotencyKey: input.idempotencyKey } } });
    });
  }
  async search(userId: string, input: MessageSearchQuery): Promise<MessagePage> {
    if (input.conversationId && !await this.isMember(userId, input.conversationId)) throw new ConversationAccessError();
    const key = input.cursor ? this.decodeCursor(input.cursor) : undefined;
    const rows = await this.prisma.message.findMany({
      where: { body: { contains: input.query, mode: 'insensitive' }, unsentAt: null, ...(input.conversationId ? { conversationId: input.conversationId } : { conversation: { members: { some: { userId } } } }), ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: input.limit + 1
    });
    const items = rows.slice(0, input.limit); const last = items.at(-1);
    return { items, ...(rows.length > input.limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}) };
  }
  private decodeCursor(cursor: string): { createdAt: Date; id: string } {
    try { const [timestamp, id] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[]; if (typeof timestamp !== 'string' || typeof id !== 'string') throw new Error(); const createdAt = new Date(timestamp); if (Number.isNaN(createdAt.valueOf())) throw new Error(); return { createdAt, id }; } catch { throw new Error('INVALID_CURSOR'); }
  }
}
