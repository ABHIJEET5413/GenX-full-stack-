import type { z } from 'zod';
import type { conversationArchiveSchema, conversationMuteSchema, createConversationSchema, editMessageSchema, messageReactionSchema, messageReceiptSchema, messageSearchQuerySchema, sendMessageSchema, unsendMessageSchema } from '@genx/shared-types';

export type CreateConversation = z.infer<typeof createConversationSchema>;
export type SendMessage = z.infer<typeof sendMessageSchema>;
export type MarkMessageReceipt = z.infer<typeof messageReceiptSchema>;
export type EditMessage = z.infer<typeof editMessageSchema>;
export type UnsendMessage = z.infer<typeof unsendMessageSchema>;
export type MessageReaction = z.infer<typeof messageReactionSchema>;
export type SetConversationMute = z.infer<typeof conversationMuteSchema>;
export type SetConversationArchive = z.infer<typeof conversationArchiveSchema>;
export type MessageSearchQuery = z.infer<typeof messageSearchQuerySchema>;
export type MessageRecord = { id: string; conversationId: string; senderId: string; body: string | null; createdAt: Date; editedAt: Date | null; unsentAt: Date | null; vanishAt: Date | null; replyToMessageId: string | null };
export type MessageReceiptRecord = { messageId: string; userId: string; deliveredAt: Date | null; readAt: Date | null };
export type MessagePage = { items: MessageRecord[]; nextCursor?: string };
export interface MessagingRepository {
  createConversation(creatorId: string, input: CreateConversation): Promise<{ id: string }>;
  send(senderId: string, input: SendMessage): Promise<MessageRecord>;
  markReceipt(readerId: string, input: MarkMessageReceipt): Promise<MessageReceiptRecord>;
  edit(senderId: string, input: EditMessage): Promise<MessageRecord>;
  unsend(senderId: string, input: UnsendMessage): Promise<MessageRecord>;
  addReaction(userId: string, input: MessageReaction): Promise<void>;
  removeReaction(userId: string, input: MessageReaction): Promise<void>;
  setMute(userId: string, input: SetConversationMute): Promise<void>;
  setArchive(userId: string, input: SetConversationArchive): Promise<void>;
  search(userId: string, input: MessageSearchQuery): Promise<MessagePage>;
  isMember(userId: string, conversationId: string): Promise<boolean>;
  isReady(): Promise<boolean>;
}
export class ConversationAccessError extends Error { constructor() { super('Not a conversation member'); } }
export class MessageOwnerError extends Error { constructor() { super('Only the message sender can perform this action'); } }
export class MessageUnavailableError extends Error { constructor() { super('Message is unavailable'); } }
export class ReplyTargetError extends Error { constructor() { super('Reply target is not an active message in this conversation'); } }
export class UnavailableMessagingRepository implements MessagingRepository {
  async createConversation(): Promise<{ id: string }> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async send(): Promise<MessageRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async markReceipt(): Promise<MessageReceiptRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async edit(): Promise<MessageRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async unsend(): Promise<MessageRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async addReaction(): Promise<void> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async removeReaction(): Promise<void> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async setMute(): Promise<void> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async setArchive(): Promise<void> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async search(): Promise<MessagePage> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async isMember(): Promise<boolean> { return false; }
  async isReady(): Promise<boolean> { return false; }
}
