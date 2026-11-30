export type DmFolder = 'inbox' | 'requests' | 'archived';
export type DmMessageType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'GIF' | 'AUDIO' | 'POST_SHARE' | 'WATCH_INVITE' | 'SYSTEM';
export type DmConversationStatus = 'ACTIVE' | 'PENDING';
export type DmMemberRole = 'SENDER' | 'RECIPIENT' | 'MEMBER';
export type DmReportReason = 'SPAM' | 'FAKE_ACCOUNT' | 'HARASSMENT' | 'OTHER';

export type DmMediaAttachment = {
  mediaId?: string;
  objectKey?: string;
  url?: string;
  contentType: string;
  width?: number;
  height?: number;
  durationMs?: number;
  posterUrl?: string;
};

export type DmSharedPostPreview = {
  id: string;
  kind: string;
  caption: string | null;
  authorId: string;
  authorUsername: string;
  authorName: string;
  thumbnailUrl: string | null;
  mediaType: 'IMAGE' | 'VIDEO' | 'TEXT';
  isPrivateRestricted?: boolean;
};

export type DmPeerSummary = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  verifiedBadge: boolean;
  showActivityStatus: boolean;
  online: boolean;
  lastActiveAt: string | null;
};

export type DmReactionEntry = {
  userId: string;
  emoji: string;
  createdAt: string;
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
  reactions: DmReactionEntry[];
  clientTempId?: string;
  deliveryState?: 'sending' | 'failed' | 'sent';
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

export type DmBlockedUserItem = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  blockedAt: string;
};

export type DmGifItem = {
  id: string;
  title: string;
  previewUrl: string;
  gifUrl: string;
  width: number;
  height: number;
};

export type DmUploadInitResult = {
  mediaId: string;
  objectKey: string;
  uploadUrl: string;
  downloadUrl?: string;
  headers?: Record<string, string>;
};

export type CallSignalRecord = {
  id: string;
  callId: string;
  senderId: string;
  kind: 'OFFER' | 'ANSWER' | 'ICE_CANDIDATE' | 'SCREEN_SHARE';
  payload: Record<string, unknown>;
  createdAt: string;
};
