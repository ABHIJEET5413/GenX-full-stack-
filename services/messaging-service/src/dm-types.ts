export type DmFolder = 'inbox' | 'requests' | 'archived';
export type DmMessageType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'GIF' | 'AUDIO' | 'POST_SHARE' | 'WATCH_INVITE' | 'SYSTEM';
export type DmConversationStatus = 'ACTIVE' | 'PENDING';
export type DmMemberRole = 'SENDER' | 'RECIPIENT' | 'MEMBER';

export type DmMediaAttachment = {
  mediaId?: string | undefined;
  objectKey?: string | undefined;
  url?: string | undefined;
  contentType: string;
  width?: number | undefined;
  height?: number | undefined;
  durationMs?: number | undefined;
  posterUrl?: string | undefined;
};

export type DmSharedPostPreview = {
  id: string;
  kind: string;
  caption: string | null;
  authorId: string;
  authorUsername: string;
  authorName: string;
  thumbnailObjectKey: string | null;
  thumbnailUrl: string | null;
  mediaType: 'IMAGE' | 'VIDEO' | 'TEXT';
  isPrivateRestricted?: boolean;
};

export type DmPeerSummary = {
  id: string;
  username: string;
  name: string;
  avatarObjectKey: string | null;
  avatarUrl: string | null;
  verifiedBadge: boolean;
  showActivityStatus: boolean;
  online: boolean;
  lastActiveAt: string | null;
};

export type DmMessageView = {
  id: string;
  conversationId: string;
  senderId: string;
  type: DmMessageType;
  body: string | null;
  text: string | null;
  mediaUrls: DmMediaAttachment[];
  mediaMeta: Record<string, unknown> | null;
  sharedPostId: string | null;
  sharedPost: DmSharedPostPreview | null;
  replyToMessageId: string | null;
  attachmentMediaId: string | null;
  attachmentType: string | null;
  linkPreviewUrl: string | null;
  linkPreviewTitle: string | null;
  linkPreviewDescription: string | null;
  createdAt: string;
  editedAt: string | null;
  unsentAt: string | null;
  reactions: Array<{ userId: string; emoji: string; createdAt: string }>;
};

export type DmConversationListItem = {
  id: string;
  status: DmConversationStatus;
  myRole: DmMemberRole;
  createdAt: string;
  lastMessageAt: string;
  lastReadAt: string | null;
  peerLastReadAt: string | null;
  mutedAt: string | null;
  archivedAt: string | null;
  unreadCount: number;
  previewText: string;
  peer: DmPeerSummary;
  lastMessage: {
    id: string;
    senderId: string;
    type: DmMessageType;
    text: string | null;
    createdAt: string;
    unsentAt: string | null;
  } | null;
};

export type DmFolderPage = {
  items: DmConversationListItem[];
  unreadRequestsCount: number;
  nextCursor?: string;
};

export type DmConversationDetail = DmConversationListItem & {
  sentByMeCount: number;
  isBlocked: boolean;
};

export type DmSharedMediaEntry = {
  messageId: string;
  createdAt: string;
  attachment: DmMediaAttachment;
};

export class BlockedInteractionError extends Error {
  constructor() {
    super('Users have blocked each other');
  }
}

export class RequestCooldownError extends Error {
  constructor() {
    super('You cannot send a message request to this user right now.');
  }
}

export class InvalidRecipientError extends Error {
  constructor(message = 'Recipient account is unavailable') {
    super(message);
  }
}

export class SharedPostNotFoundError extends Error {
  constructor() {
    super('Shared post is not available');
  }
}

export class DmRateLimitError extends Error {
  constructor(public readonly retryAfterSeconds: number) {
    super('Too many requests. Please slow down.');
  }
}
