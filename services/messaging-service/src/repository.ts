import type { z } from 'zod';
import type {
  conversationArchiveSchema,
  conversationMuteSchema,
  createConversationSchema,
  createMessageRequestSchema,
  editMessageSchema,
  forwardMessageSchema,
  messagePinSchema,
  messageReactionSchema,
  messageReceiptSchema,
  messageRequestListQuerySchema,
  messageSearchQuerySchema,
  messageStarSchema,
  respondMessageRequestSchema,
  sendMessageSchema,
  unsendMessageSchema,
} from '@genx/shared-types';

export type CreateConversation = z.infer<typeof createConversationSchema>;
export type CreateMessageRequest = z.infer<typeof createMessageRequestSchema>;
export type RespondMessageRequest = z.infer<typeof respondMessageRequestSchema>;
export type MessageRequestListQuery = z.infer<typeof messageRequestListQuerySchema>;
export type SendMessage = z.infer<typeof sendMessageSchema>;
export type SendMessageInput = SendMessage & {
  linkPreviewTitle?: string | null | undefined;
  linkPreviewDescription?: string | null | undefined;
};
export type ForwardMessage = z.infer<typeof forwardMessageSchema>;
export type MarkMessageReceipt = z.infer<typeof messageReceiptSchema>;
export type EditMessage = z.infer<typeof editMessageSchema>;
export type UnsendMessage = z.infer<typeof unsendMessageSchema>;
export type MessageReaction = z.infer<typeof messageReactionSchema>;
export type MessagePin = z.infer<typeof messagePinSchema>;
export type SetMessageStar = z.infer<typeof messageStarSchema>;
export type SetConversationMute = z.infer<typeof conversationMuteSchema>;
export type SetConversationArchive = z.infer<typeof conversationArchiveSchema>;
export type MessageSearchQuery = z.infer<typeof messageSearchQuerySchema>;

export type MessageRecord = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string | null;
  createdAt: Date;
  editedAt: Date | null;
  unsentAt: Date | null;
  vanishAt: Date | null;
  replyToMessageId: string | null;
  attachmentMediaId?: string | null | undefined;
  attachmentType?: string | null | undefined;
  linkPreviewUrl?: string | null | undefined;
  linkPreviewTitle?: string | null | undefined;
  linkPreviewDescription?: string | null | undefined;
  forwardedFromMessageId?: string | null | undefined;
};

export type MessageReactionRecord = { userId: string; emoji: string; createdAt: Date };
export type MessagePinRecord = { pinnedBy: string; pinnedAt: Date };
export type ConversationMessageRecord = MessageRecord & {
  reactions: MessageReactionRecord[];
  pinned: boolean;
  pin: MessagePinRecord | null;
  starred: boolean;
};
export type ConversationMessagePage = { items: ConversationMessageRecord[]; nextCursor?: string };

export type ConversationSummary = {
  id: string;
  createdAt: Date;
  joinedAt: Date;
  mutedAt: Date | null;
  archivedAt: Date | null;
  memberIds: string[];
  lastMessage: MessageRecord | null;
};
export type ConversationPage = { items: ConversationSummary[]; nextCursor?: string };

export type StarredMessageRecord = MessageRecord & { starredAt: Date };
export type StarredMessagePage = { items: StarredMessageRecord[]; nextCursor?: string };

export type MessageReceiptRecord = { messageId: string; userId: string; deliveredAt: Date | null; readAt: Date | null };
export type MessagePage = { items: MessageRecord[]; nextCursor?: string };
export type MessageRequestRecord = {
  id: string;
  conversationId: string;
  requesterId: string;
  recipientId: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  createdAt: Date;
  respondedAt: Date | null;
};
export type MessageRequestPage = { items: MessageRequestRecord[]; nextCursor?: string };

export interface MessagingRepository {
  createConversation(creatorId: string, input: CreateConversation): Promise<{ id: string }>;
  createMessageRequest?(requesterId: string, input: CreateMessageRequest): Promise<MessageRequestRecord>;
  respondMessageRequest?(recipientId: string, input: RespondMessageRequest): Promise<MessageRequestRecord>;
  listMessageRequests?(recipientId: string, input: MessageRequestListQuery): Promise<MessageRequestPage>;
  listConversations?(
    userId: string,
    cursor: string | undefined,
    limit: number,
    includeArchived?: boolean,
  ): Promise<ConversationPage>;
  listMessages?(
    userId: string,
    conversationId: string,
    cursor: string | undefined,
    limit: number,
  ): Promise<ConversationMessagePage>;
  send(senderId: string, input: SendMessageInput): Promise<MessageRecord>;
  forward?(userId: string, input: ForwardMessage): Promise<MessageRecord>;
  markReceipt(readerId: string, input: MarkMessageReceipt): Promise<MessageReceiptRecord>;
  edit(senderId: string, input: EditMessage): Promise<MessageRecord>;
  unsend(senderId: string, input: UnsendMessage): Promise<MessageRecord>;
  addReaction(userId: string, input: MessageReaction): Promise<void>;
  removeReaction(userId: string, input: MessageReaction): Promise<void>;
  setPin?(userId: string, input: MessagePin): Promise<void>;
  setStar?(userId: string, input: SetMessageStar): Promise<void>;
  listStarred?(userId: string, cursor: string | undefined, limit: number): Promise<StarredMessagePage>;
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
export class MessageRequestAccessError extends Error { constructor() { super('Message request is not available to this user'); } }
export class MessageRequestPendingError extends Error { constructor() { super('Message request must be accepted before messaging'); } }
export class InvalidCursorError extends Error { constructor() { super('Invalid pagination cursor'); } }

export class UnavailableMessagingRepository implements MessagingRepository {
  async createConversation(): Promise<{ id: string }> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async createMessageRequest(): Promise<MessageRequestRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async respondMessageRequest(): Promise<MessageRequestRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async listMessageRequests(): Promise<MessageRequestPage> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async listConversations(): Promise<ConversationPage> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async listMessages(): Promise<ConversationMessagePage> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async send(): Promise<MessageRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async forward(): Promise<MessageRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async markReceipt(): Promise<MessageReceiptRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async edit(): Promise<MessageRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async unsend(): Promise<MessageRecord> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async addReaction(): Promise<void> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async removeReaction(): Promise<void> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async setPin(): Promise<void> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async setStar(): Promise<void> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async listStarred(): Promise<StarredMessagePage> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async setMute(): Promise<void> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async setArchive(): Promise<void> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async search(): Promise<MessagePage> { throw new Error('MESSAGING_PERSISTENCE_UNAVAILABLE'); }
  async isMember(): Promise<boolean> { return false; }
  async isReady(): Promise<boolean> { return false; }
}
