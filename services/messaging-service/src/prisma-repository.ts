import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import type {
  ConversationMessagePage,
  ConversationPage,
  CreateConversation,
  CreateMessageRequest,
  EditMessage,
  ForwardMessage,
  MarkMessageReceipt,
  MessagePage,
  MessagePin,
  MessageReaction,
  MessageReceiptRecord,
  MessageRecord,
  MessageRequestListQuery,
  MessageRequestPage,
  MessageRequestRecord,
  MessagingRepository,
  MessageSearchQuery,
  RespondMessageRequest,
  SendMessageInput,
  SetConversationArchive,
  SetConversationMute,
  SetMessageStar,
  StarredMessagePage,
  UnsendMessage,
} from './repository.js';
import {
  ConversationAccessError,
  InvalidCursorError,
  MessageOwnerError,
  MessageRequestAccessError,
  MessageRequestPendingError,
  MessageUnavailableError,
  ReplyTargetError,
} from './repository.js';

export class PrismaMessagingRepository implements MessagingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; } catch { return false; }
  }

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

  async createMessageRequest(requesterId: string, input: CreateMessageRequest): Promise<MessageRequestRecord> {
    if (requesterId === input.recipientId) throw new MessageRequestAccessError();
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.messageRequestOperation.findUnique({ where: { userId_idempotencyKey: { userId: requesterId, idempotencyKey: input.idempotencyKey } }, select: { requestId: true } });
      if (prior) { const request = await database.messageRequest.findUniqueOrThrow({ where: { id: prior.requestId } }); return this.requestRecord(request); }
      const conversation = await database.conversation.create({ data: { members: { create: { userId: requesterId } } }, select: { id: true } });
      const request = await database.messageRequest.create({ data: { conversationId: conversation.id, requesterId, recipientId: input.recipientId } });
      const message = await database.message.create({ data: { conversationId: conversation.id, senderId: requesterId, body: input.body } });
      await database.messageRequestOperation.create({ data: { userId: requesterId, idempotencyKey: input.idempotencyKey, requestId: request.id } });
      await database.outboxEvent.create({ data: { topic: 'messaging.message-request.created.v1', aggregateId: request.id, payload: { requestId: request.id, conversationId: conversation.id, requesterId, recipientId: input.recipientId, messageId: message.id, idempotencyKey: input.idempotencyKey } } });
      return this.requestRecord(request);
    });
  }

  async respondMessageRequest(recipientId: string, input: RespondMessageRequest): Promise<MessageRequestRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.messageRequestOperation.findUnique({ where: { userId_idempotencyKey: { userId: recipientId, idempotencyKey: input.idempotencyKey } }, select: { requestId: true } });
      if (prior) { const request = await database.messageRequest.findUniqueOrThrow({ where: { id: prior.requestId } }); return this.requestRecord(request); }
      const request = await database.messageRequest.findUnique({ where: { id: input.requestId } });
      if (!request || request.recipientId !== recipientId) throw new MessageRequestAccessError();
      const status = input.action === 'ACCEPT' ? 'ACCEPTED' : 'DECLINED';
      const updated = request.status === 'PENDING' ? await database.messageRequest.update({ where: { id: request.id }, data: { status, respondedAt: new Date() } }) : request;
      if (request.status === 'PENDING' && input.action === 'ACCEPT') await database.conversationMember.create({ data: { conversationId: request.conversationId, userId: recipientId } });
      await database.messageRequestOperation.create({ data: { userId: recipientId, idempotencyKey: input.idempotencyKey, requestId: request.id } });
      if (request.status === 'PENDING') await database.outboxEvent.create({ data: { topic: `messaging.message-request.${input.action === 'ACCEPT' ? 'accepted' : 'declined'}.v1`, aggregateId: request.id, payload: { requestId: request.id, conversationId: request.conversationId, requesterId: request.requesterId, recipientId, action: input.action, idempotencyKey: input.idempotencyKey } } });
      return this.requestRecord(updated);
    });
  }

  async listMessageRequests(recipientId: string, input: MessageRequestListQuery): Promise<MessageRequestPage> {
    const key = input.cursor ? this.decodeCursor(input.cursor) : undefined;
    const rows = await this.prisma.messageRequest.findMany({ where: { recipientId, status: 'PENDING', ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: input.limit + 1 });
    const items = rows.slice(0, input.limit).map((request) => this.requestRecord(request));
    const last = items.at(-1);
    return { items, ...(rows.length > input.limit && last ? { nextCursor: this.encodeCursor(last.createdAt, last.id) } : {}) };
  }

  async listConversations(userId: string, cursor: string | undefined, limit: number, includeArchived = false): Promise<ConversationPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.conversationMember.findMany({
      where: {
        userId,
        ...(includeArchived ? {} : { archivedAt: null }),
        ...(key ? { OR: [{ joinedAt: { lt: key.createdAt } }, { joinedAt: key.createdAt, conversationId: { lt: key.id } }] } : {}),
      },
      orderBy: [{ joinedAt: 'desc' }, { conversationId: 'desc' }],
      take: limit + 1,
      include: {
        conversation: {
          include: {
            members: { select: { userId: true } },
            messages: { orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 1 },
          },
        },
      },
    });
    const items = rows.slice(0, limit).map((row) => ({
      id: row.conversation.id,
      createdAt: row.conversation.createdAt,
      joinedAt: row.joinedAt,
      mutedAt: row.mutedAt,
      archivedAt: row.archivedAt,
      memberIds: row.conversation.members.map((member) => member.userId),
      lastMessage: row.conversation.messages[0] ?? null,
    }));
    const last = items.at(-1);
    return { items, ...(rows.length > limit && last ? { nextCursor: this.encodeCursor(last.joinedAt, last.id) } : {}) };
  }

  async listMessages(userId: string, conversationId: string, cursor: string | undefined, limit: number): Promise<ConversationMessagePage> {
    if (!(await this.isMember(userId, conversationId))) throw new ConversationAccessError();
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.message.findMany({
      where: {
        conversationId,
        ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      include: {
        reactions: { orderBy: { createdAt: 'asc' }, select: { userId: true, emoji: true, createdAt: true } },
        pin: { select: { pinnedBy: true, pinnedAt: true } },
        stars: { where: { userId }, select: { starredAt: true } },
      },
    });
    const items = rows.slice(0, limit).map(({ reactions, pin, stars, ...message }) => ({
      ...message,
      reactions,
      pinned: Boolean(pin),
      pin: pin ? { pinnedBy: pin.pinnedBy, pinnedAt: pin.pinnedAt } : null,
      starred: stars.length > 0,
    }));
    const last = items.at(-1);
    return { items, ...(rows.length > limit && last ? { nextCursor: this.encodeCursor(last.createdAt, last.id) } : {}) };
  }

  async send(senderId: string, input: SendMessageInput): Promise<MessageRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.messageOperation.findUnique({ where: { senderId_idempotencyKey: { senderId, idempotencyKey: input.idempotencyKey } }, select: { messageId: true } });
      if (prior) { const message = await database.message.findUnique({ where: { id: prior.messageId } }); if (message) return message; }
      await this.requireConversationAccess(database, input.conversationId, senderId);
      if (input.replyToMessageId) {
        const parent = await database.message.findUnique({ where: { id: input.replyToMessageId }, select: { conversationId: true, unsentAt: true } });
        if (!parent || parent.conversationId !== input.conversationId || parent.unsentAt) throw new ReplyTargetError();
      }
      const message = await database.message.create({
        data: {
          conversationId: input.conversationId,
          senderId,
          body: input.body ?? null,
          replyToMessageId: input.replyToMessageId ?? null,
          vanishAt: input.vanishAt ?? null,
          attachmentMediaId: input.attachmentMediaId ?? null,
          attachmentType: input.attachmentType ?? null,
          linkPreviewUrl: input.linkPreviewUrl ?? null,
          linkPreviewTitle: input.linkPreviewTitle ?? null,
          linkPreviewDescription: input.linkPreviewDescription ?? null,
        },
      });
      await database.messageOperation.create({ data: { senderId, idempotencyKey: input.idempotencyKey, messageId: message.id } });
      await database.outboxEvent.create({ data: { topic: 'messaging.message.sent.v1', aggregateId: message.id, payload: { messageId: message.id, conversationId: message.conversationId, senderId, replyToMessageId: message.replyToMessageId, vanishAt: message.vanishAt?.toISOString() ?? null, idempotencyKey: input.idempotencyKey } } });
      return message;
    });
  }

  async forward(userId: string, input: ForwardMessage): Promise<MessageRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.messageOperation.findUnique({ where: { senderId_idempotencyKey: { senderId: userId, idempotencyKey: input.idempotencyKey } }, select: { messageId: true } });
      if (prior) { const message = await database.message.findUnique({ where: { id: prior.messageId } }); if (message) return message; }
      const source = await database.message.findUnique({ where: { id: input.messageId } });
      if (!source || source.unsentAt) throw new MessageUnavailableError();
      const sourceMembership = await database.conversationMember.findUnique({ where: { conversationId_userId: { conversationId: source.conversationId, userId } }, select: { userId: true } });
      if (!sourceMembership) throw new ConversationAccessError();
      await this.requireConversationAccess(database, input.targetConversationId, userId);
      const forwarded = await database.message.create({
        data: {
          conversationId: input.targetConversationId,
          senderId: userId,
          body: source.body,
          attachmentMediaId: source.attachmentMediaId,
          attachmentType: source.attachmentType,
          linkPreviewUrl: source.linkPreviewUrl,
          linkPreviewTitle: source.linkPreviewTitle,
          linkPreviewDescription: source.linkPreviewDescription,
          forwardedFromMessageId: source.id,
        },
      });
      await database.messageOperation.create({ data: { senderId: userId, idempotencyKey: input.idempotencyKey, messageId: forwarded.id } });
      await database.outboxEvent.create({ data: { topic: 'messaging.message.forwarded.v1', aggregateId: forwarded.id, payload: { sourceMessageId: source.id, forwardedMessageId: forwarded.id, targetConversationId: input.targetConversationId, senderId: userId, idempotencyKey: input.idempotencyKey } } });
      return forwarded;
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
        update: input.status === 'READ' ? { deliveredAt: existing?.deliveredAt ?? now, readAt: now } : { deliveredAt: now },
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
      const unsent = message.unsentAt ? message : await database.message.update({
        where: { id: message.id },
        data: { body: null, unsentAt: new Date(), attachmentMediaId: null, attachmentType: null, linkPreviewUrl: null, linkPreviewTitle: null, linkPreviewDescription: null },
      });
      await database.messageUnsendOperation.create({ data: { senderId, idempotencyKey: input.idempotencyKey, messageId: message.id } });
      if (!message.unsentAt) await database.outboxEvent.create({ data: { topic: 'messaging.message.unsent.v1', aggregateId: message.id, payload: { messageId: message.id, conversationId: message.conversationId, senderId, idempotencyKey: input.idempotencyKey } } });
      return unsent;
    });
  }

  async addReaction(userId: string, input: MessageReaction): Promise<void> { await this.react(userId, input, true); }
  async removeReaction(userId: string, input: MessageReaction): Promise<void> { await this.react(userId, input, false); }

  async setPin(userId: string, input: MessagePin): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      if (await database.messagePinOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } }, select: { id: true } })) return;
      const message = await this.requireActiveMemberMessage(database, input.messageId, userId);
      const existing = await database.messagePin.findUnique({ where: { messageId: message.id }, select: { messageId: true } });
      if (input.pinned && !existing) await database.messagePin.create({ data: { messageId: message.id, pinnedBy: userId } });
      if (!input.pinned && existing) await database.messagePin.delete({ where: { messageId: message.id } });
      await database.messagePinOperation.create({ data: { userId, idempotencyKey: input.idempotencyKey, messageId: message.id } });
      if (Boolean(existing) !== input.pinned) await database.outboxEvent.create({ data: { topic: `messaging.message.pin.${input.pinned ? 'added' : 'removed'}.v1`, aggregateId: message.id, payload: { messageId: message.id, conversationId: message.conversationId, userId, pinned: input.pinned, idempotencyKey: input.idempotencyKey } } });
    });
  }

  async setStar(userId: string, input: SetMessageStar): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      if (await database.messageStarOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } }, select: { id: true } })) return;
      const message = await this.requireActiveMemberMessage(database, input.messageId, userId);
      const existing = await database.messageStar.findUnique({ where: { messageId_userId: { messageId: message.id, userId } }, select: { messageId: true } });
      if (input.starred && !existing) await database.messageStar.create({ data: { messageId: message.id, userId } });
      if (!input.starred && existing) await database.messageStar.delete({ where: { messageId_userId: { messageId: message.id, userId } } });
      await database.messageStarOperation.create({ data: { userId, idempotencyKey: input.idempotencyKey, messageId: message.id } });
      if (Boolean(existing) !== input.starred) await database.outboxEvent.create({ data: { topic: 'messaging.message.starred.v1', aggregateId: message.id, payload: { messageId: message.id, conversationId: message.conversationId, userId, starred: input.starred, idempotencyKey: input.idempotencyKey } } });
    });
  }

  async listStarred(userId: string, cursor: string | undefined, limit: number): Promise<StarredMessagePage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.messageStar.findMany({
      where: {
        userId,
        message: { unsentAt: null, conversation: { members: { some: { userId } } } },
        ...(key ? { OR: [{ starredAt: { lt: key.createdAt } }, { starredAt: key.createdAt, messageId: { lt: key.id } }] } : {}),
      },
      orderBy: [{ starredAt: 'desc' }, { messageId: 'desc' }],
      take: limit + 1,
      include: { message: true },
    });
    const items = rows.slice(0, limit).map((row) => ({ ...row.message, starredAt: row.starredAt }));
    const last = items.at(-1);
    return { items, ...(rows.length > limit && last ? { nextCursor: this.encodeCursor(last.starredAt, last.id) } : {}) };
  }

  private async react(userId: string, input: MessageReaction, add: boolean): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      if (await database.messageReactionOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } }, select: { id: true } })) return;
      const message = await this.requireActiveMemberMessage(database, input.messageId, userId);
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
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: input.limit + 1,
    });
    const items = rows.slice(0, input.limit);
    const last = items.at(-1);
    return { items, ...(rows.length > input.limit && last ? { nextCursor: this.encodeCursor(last.createdAt, last.id) } : {}) };
  }

  private async requireConversationAccess(database: Prisma.TransactionClient, conversationId: string, userId: string): Promise<void> {
    const membership = await database.conversationMember.findUnique({ where: { conversationId_userId: { conversationId, userId } }, select: { userId: true } });
    if (!membership) throw new ConversationAccessError();
    const pendingRequest = await database.messageRequest.findUnique({ where: { conversationId }, select: { status: true } });
    if (pendingRequest && pendingRequest.status !== 'ACCEPTED') throw new MessageRequestPendingError();
  }

  private async requireActiveMemberMessage(database: Prisma.TransactionClient, messageId: string, userId: string): Promise<{ id: string; conversationId: string }> {
    const message = await database.message.findUnique({ where: { id: messageId }, select: { id: true, conversationId: true, unsentAt: true } });
    if (!message || message.unsentAt) throw new MessageUnavailableError();
    if (!await database.conversationMember.findUnique({ where: { conversationId_userId: { conversationId: message.conversationId, userId } }, select: { userId: true } })) throw new ConversationAccessError();
    return { id: message.id, conversationId: message.conversationId };
  }

  private encodeCursor(timestamp: Date, id: string): string {
    return Buffer.from(JSON.stringify([timestamp.toISOString(), id])).toString('base64url');
  }

  private decodeCursor(cursor: string): { createdAt: Date; id: string } {
    try {
      const [timestamp, id] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[];
      if (typeof timestamp !== 'string' || typeof id !== 'string') throw new Error();
      const createdAt = new Date(timestamp);
      if (Number.isNaN(createdAt.valueOf())) throw new Error();
      return { createdAt, id };
    } catch {
      throw new InvalidCursorError();
    }
  }

  private requestRecord(request: { id: string; conversationId: string; requesterId: string; recipientId: string; status: string; createdAt: Date; respondedAt: Date | null }): MessageRequestRecord {
    return { ...request, status: request.status as MessageRequestRecord['status'] };
  }
}
