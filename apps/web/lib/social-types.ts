export type Page<T> = { items: T[]; nextCursor?: string };

export type PostTaggedUser = {
  userId?: string;
  username: string;
  x: number;
  y: number;
};

export type PostMediaMetaItem = {
  mediaId: string;
  aspectRatio?: string;
  filterName?: string;
  coverFrameMs?: number;
  trimStartMs?: number;
  trimEndMs?: number;
  taggedUsers?: PostTaggedUser[];
};

export type MediaAttachment = {
  url?: string;
  contentType: string;
  altText: string | null;
  aspectRatio?: string | null;
  filterName?: string | null;
  coverFrameMs?: number | null;
  trimStartMs?: number | null;
  trimEndMs?: number | null;
  taggedUsers?: PostTaggedUser[] | null;
};

export type PublicAuthor = {
  id?: string;
  name: string;
  username?: string;
  avatarUrl?: string | null;
  verifiedBadge?: boolean;
  verified?: boolean;
  isPrivate?: boolean;
  isFollowedByMe?: boolean;
  followStatus?: 'NONE' | 'PENDING' | 'FOLLOWING';
  activeStoryId?: string | null;
};

export type FeedPost = {
  id: string;
  authorId?: string;
  author?: PublicAuthor;
  kind?: string;
  caption: string | null;
  location: string | null;
  likeCount?: number;
  commentCount?: number;
  shareCount?: number;
  pinnedAt?: string | null;
  status?: string;
  hideLikeCount?: boolean;
  commentsDisabled?: boolean;
  isLikedByMe?: boolean;
  likedByMe?: boolean;
  isSavedByMe?: boolean;
  savedByMe?: boolean;
  createdAt: string;
  media: MediaAttachment[];
};

export type PostDetail = FeedPost & {
  status: string;
  pinnedAt: string | null;
  scheduledAt: string | null;
  likeCount: number;
  commentCount: number;
  shareCount?: number;
  isLikedByMe?: boolean;
  likedByMe?: boolean;
  isSavedByMe?: boolean;
  savedByMe?: boolean;
};

export type CreatedPost = {
  id: string;
  authorId: string;
  createdAt: string;
  status?: string;
  scheduledAt?: string | null;
};

export type CommentAuthorDto = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  verified: boolean;
  verifiedBadge?: boolean;
  isPrivate?: boolean;
};

export type CommentRecord = {
  id: string;
  postId: string;
  authorId: string;
  author?: CommentAuthorDto;
  authorUsername?: string;
  authorName?: string;
  parentId?: string | null;
  parentCommentId: string | null;
  body: string;
  likeCount?: number;
  likedByMe?: boolean;
  isLikedByMe?: boolean;
  replyCount?: number;
  replies?: CommentRecord[];
  commentCount?: number;
  pending?: boolean;
  failed?: boolean;
  createdAt: string;
};

export type ShareRecipientDto = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  verified: boolean;
  isRecentChat: boolean;
};

export type SharePostResponseDto = {
  ok: true;
  postId: string;
  sentCount: number;
  shareCount?: number;
  recipients: Array<{ recipientId: string; conversationId: string }>;
};

export type CollectionRecord = {
  id: string;
  ownerId: string;
  name: string;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PresenceVisibility = 'EVERYONE' | 'FOLLOWERS' | 'NOBODY';
export type RelationshipPreference = 'MUTE' | 'RESTRICT' | 'CLOSE_FRIEND';
export type RelationshipStatus = 'FOLLOWING' | 'PENDING';

export type Profile = {
  userId: string;
  displayName: string;
  bio: string | null;
  avatarMediaId: string | null;
  verifiedBadge: boolean;
  verificationStatus?: string;
  presenceVisibility?: PresenceVisibility;
  isPrivate: boolean;
  canViewFullProfile?: boolean;
};

export type RelationshipEdge = {
  userId: string;
  status: RelationshipStatus;
  createdAt: string;
};

export type PreferenceEdge = {
  userId: string;
  preference: RelationshipPreference;
  createdAt: string;
};

export type VerificationRequestRecord = {
  id: string;
  userId: string;
  reason: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type PresenceVisibilityResult = {
  userId: string;
  visibility: PresenceVisibility;
  canViewPresence: boolean;
};

export type MessageAttachmentType = 'IMAGE' | 'VIDEO' | 'AUDIO_VOICE' | 'FILE';

export type MessageRecord = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string | null;
  createdAt: string;
  editedAt: string | null;
  unsentAt: string | null;
  vanishAt: string | null;
  replyToMessageId: string | null;
  attachmentMediaId?: string | null;
  attachmentType?: MessageAttachmentType | string | null;
  linkPreviewUrl?: string | null;
  linkPreviewTitle?: string | null;
  linkPreviewDescription?: string | null;
  forwardedFromMessageId?: string | null;
};

export type MessageReactionRecord = { userId: string; emoji: string; createdAt: string };
export type MessagePinRecord = { pinnedBy: string; pinnedAt: string };

export type ConversationMessageRecord = MessageRecord & {
  reactions: MessageReactionRecord[];
  pinned: boolean;
  pin: MessagePinRecord | null;
  starred: boolean;
};

export type ConversationSummary = {
  id: string;
  createdAt: string;
  joinedAt: string;
  mutedAt: string | null;
  archivedAt: string | null;
  memberIds: string[];
  lastMessage: MessageRecord | null;
};

export type StarredMessageRecord = MessageRecord & { starredAt: string };

export type MessageRequestRecord = {
  id: string;
  conversationId: string;
  requesterId: string;
  recipientId: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  createdAt: string;
  respondedAt: string | null;
};

export type MessageReceiptRecord = {
  messageId: string;
  userId: string;
  deliveredAt: string | null;
  readAt: string | null;
};

export type LinkPreviewMetadata = {
  url: string;
  title: string | null;
  description: string | null;
};

export type PresenceStatus = 'ONLINE' | 'AWAY' | 'OFFLINE';
export type PresenceRecord = {
  userId: string;
  status: PresenceStatus;
  updatedAt: string | null;
};

export type NotificationRecord = {
  id: string;
  recipientId: string;
  groupKey: string;
  type: string;
  conversationId: string | null;
  actorId: string;
  count: number;
  metadata?: {
    callId?: string;
    mode?: 'AUDIO' | 'VIDEO';
    status?: 'RINGING' | 'ANSWERED' | 'MISSED' | 'DECLINED' | 'CANCELED';
    callerName?: string;
    callerUsername?: string;
    conversationId?: string;
  } | null;
  latestEventAt: string;
  readAt: string | null;
};

export type NotificationPreferences = {
  likes: boolean;
  comments: boolean;
  follows: boolean;
  messages: boolean;
};

export type NotificationActorDto = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
};

export type NotificationTargetDto = {
  kind: 'POST' | 'REEL' | 'COMMENT' | 'USER' | 'CONVERSATION' | 'CALL' | 'WATCH_PARTY' | 'SYSTEM';
  id: string;
  thumbnailUrl?: string | null;
  commentId?: string | null;
  conversationId?: string | null;
  mode?: 'AUDIO' | 'VIDEO' | null;
};

export type NotificationViewDto = {
  id: string;
  type: string;
  createdAt: string;
  readAt: string | null;
  isRead: boolean;
  count: number;
  otherActorsCount: number;
  previewText: string | null;
  actor: NotificationActorDto;
  target: NotificationTargetDto | null;
  followState: 'NONE' | 'PENDING' | 'FOLLOWING' | null;
  followsMe?: boolean;
  targetIsPrivate?: boolean;
  followRequestId: string | null;
  metadata?: Record<string, unknown> | null;
};

export type FollowActionResponse = {
  state: 'NONE' | 'FOLLOWING' | 'REQUESTED' | 'FOLLOWS_YOU';
  status: 'NONE' | 'FOLLOWING' | 'PENDING';
  targetIsPrivate: boolean;
  followsMe: boolean;
  followRequestId?: string | null;
  viewerRelationship: 'NONE' | 'FOLLOWING' | 'REQUESTED' | 'FOLLOWS_YOU' | 'MUTUAL';
};

export type FollowRequestsCountDto = {
  count: number;
  isPrivate: boolean;
};

export type NotificationPageDto = {
  items: NotificationViewDto[];
  nextCursor?: string;
  unreadCount?: number;
  pendingFollowRequestsCount?: number;
};

export type NotificationUnreadSummary = {
  unreadCount: number;
  pendingFollowRequestsCount: number;
};

export type FollowRequestItemDto = {
  id: string;
  requesterId: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  mutualFollowersCount: number;
  createdAt: string;
};

export type CreatePostInput = {
  mediaIds: string[];
  caption?: string;
  location?: string;
  tags?: string[];
  mediaAltText?: Array<{ mediaId: string; altText: string }>;
  hideLikeCount?: boolean;
  commentsDisabled?: boolean;
  mediaMeta?: PostMediaMetaItem[];
  scheduledAt?: string;
};

export type UpdatePostInput = {
  caption?: string | null;
  location?: string | null;
  hideLikeCount?: boolean;
  commentsDisabled?: boolean;
};

export type UpdatedPostResponse = {
  id: string;
  authorId: string;
  caption: string | null;
  location: string | null;
  hideLikeCount: boolean;
  commentsDisabled: boolean;
  updatedAt: string;
};

export type SafetyReportCategory = 'HARASSMENT' | 'SPAM' | 'IMPERSONATION' | 'CSAM' | 'SELF_HARM' | 'OTHER';

export type CreateReelInput = {
  mediaId: string;
  caption?: string;
  durationMs: number;
  audioTrack?: string;
  scheduledAt?: string;
};

export type SendMessageInput = {
  conversationId: string;
  body?: string;
  replyToMessageId?: string;
  attachmentMediaId?: string;
  attachmentType?: MessageAttachmentType;
  linkPreviewUrl?: string;
  vanishAt?: string;
};

export type StoryAudience = 'PUBLIC' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'CUSTOM';
export type StoryMediaItem = { mediaId: string; objectKey: string; contentType: string; url?: string };
export type StoryPollSummary = { id: string; question: string; options: string[]; counts: number[]; myVote: number | null };
export type StoryQuestionSummary = { id: string; prompt: string; answerCount: number };
export type StoryDetail = {
  id: string;
  authorId: string;
  audience: StoryAudience | string;
  expiresAt: string;
  createdAt: string;
  media: StoryMediaItem[];
  viewCount: number;
  reactionCount: number;
  replyCount: number;
  polls: StoryPollSummary[];
  questions: StoryQuestionSummary[];
};
export type StoryViewEntry = { viewerId: string; viewedAt: string };
export type HighlightSummary = { id: string; ownerId: string; title: string; coverMediaId: string | null; createdAt: string; storyIds: string[] };

export type ReelSummary = FeedPost & { kind: 'REEL'; durationMs: number | null; audioTrack: string | null };
export type TrendingHashtag = { tag: string; score: number };
export type SearchType = 'ALL' | 'USERS' | 'HASHTAGS' | 'POSTS';
export type SearchDocType = 'USER' | 'POST' | 'REEL' | 'HASHTAG';
export type SearchDoc = {
  id: string;
  entityId: string;
  type: SearchDocType;
  title: string;
  subtitle: string | null;
  tags: string[];
  score: number;
  createdAt: string;
};
export type SearchUserResult = {
  id: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  isFollowing: boolean;
  followStatus?: 'NONE' | 'PENDING' | 'FOLLOWING';
  followsMe?: boolean;
  targetIsPrivate?: boolean;
  relationshipState?: 'NONE' | 'FOLLOWING' | 'REQUESTED' | 'FOLLOWS_YOU' | 'MUTUAL';
  isPrivate: boolean;
  verifiedBadge: boolean;
  fuzzyMatch?: boolean;
};
export type SearchHashtagResult = {
  tag: string;
  postCount: number;
  fuzzyMatch?: boolean;
};
export type SearchPostResult = {
  id: string;
  kind: 'POST' | 'REEL';
  caption: string | null;
  createdAt: string;
  tags: string[];
  thumbnailUrl: string | null;
  thumbnailType: string | null;
  author: {
    id?: string;
    username?: string;
    name: string;
  };
  fuzzyMatch?: boolean;
};
export type SearchResponse = {
  query: string;
  type: SearchType;
  users: SearchUserResult[];
  hashtags: SearchHashtagResult[];
  posts: SearchPostResult[];
  items: SearchDoc[];
  nextCursor: string | null;
  message?: string;
};
export type SearchAutocompleteResponse = {
  query: string;
  users: SearchUserResult[];
  hashtags: SearchHashtagResult[];
  items: SearchDoc[];
};

export type IceServerConfig = { urls: string[]; username?: string; credential?: string };
export type IceConfiguration = { iceServers: IceServerConfig[]; ttlSeconds: number; expiresAt: string };
export type CallMode = 'AUDIO' | 'VIDEO' | 'GROUP';
export type CallQualityLevel = 'good' | 'fair' | 'poor';

export type CallPeerInfo = {
  id: string;
  username: string;
  name: string;
  avatarObjectKey?: string | null;
  avatarUrl: string | null;
};

export type IncomingCallSocketEvent = {
  callId: string;
  conversationId: string | null;
  callerId: string;
  calleeId: string;
  type: 'audio' | 'video';
  mode: 'AUDIO' | 'VIDEO';
  state: 'RINGING';
  caller: CallPeerInfo;
  startedAt: string;
  expiresInMs: number;
};

export type CallAcceptedSocketEvent = {
  callId: string;
  conversationId: string | null;
  callerId: string;
  calleeId: string;
  acceptedBy: string;
  type: 'audio' | 'video';
  mode: 'AUDIO' | 'VIDEO';
  state: 'ACTIVE';
  answeredAt: string;
};

export type CallEndedSocketEvent = {
  callId: string;
  conversationId: string | null;
  callerId: string;
  calleeId: string;
  endedBy: string;
  type: 'audio' | 'video';
  mode: 'AUDIO' | 'VIDEO';
  state: 'ENDED';
  endReason: string;
  durationSec: number;
  endedAt: string;
  callerName: string;
  calleeName: string;
};

export type CallSignalSocketEvent = {
  callId: string;
  senderId: string;
  kind: 'OFFER' | 'ANSWER' | 'ICE_CANDIDATE' | 'SCREEN_SHARE' | 'CAMERA_STATE';
  payload: Record<string, unknown>;
  createdAt: string;
};

export type CallSessionRecord = {
  id: string;
  initiatorId: string;
  conversationId: string | null;
  mode: CallMode | string;
  status: string;
  livekitRoomName: string | null;
  startedAt: string | null;
  answeredAt?: string | null;
  endedAt: string | null;
  endReason?: string | null;
  createdAt: string;
  participants: Array<{ userId: string; state: string; joinedAt: string | null; leftAt: string | null }>;
};
export type LiveKitJoinGrant = { url: string; roomName: string; token: string; canScreenShare: boolean; expiresAt: string };

export type LiveStreamRecord = {
  id: string;
  hostId: string;
  title: string;
  status: string;
  livekitRoomName: string;
  replayUrl: string | null;
  viewerCount: number;
  startedAt: string;
  endedAt: string | null;
};
export type LiveChatRecord = { id: string; streamId: string; senderId: string; body: string; createdAt: string };

export type WatchPartySourceType = 'YOUTUBE' | 'HLS' | 'MP4';
export type WatchPartyState = {
  id: string;
  hostId: string;
  title: string;
  sourceType: WatchPartySourceType | string;
  sourceUrl: string;
  status: 'PLAYING' | 'PAUSED' | string;
  positionMs: number;
  effectivePositionMs?: number;
  playbackRate: number;
  serverTimestampMs: number;
  version: number;
  memberCount?: number;
  createdAt: string;
};
export type WatchPartyChatRecord = { id: string; partyId: string; senderId: string; body: string; createdAt: string };

// Phase 08: Games & Matchmaking
export type GameKind =
  | 'TIC_TAC_TOE'
  | 'ROCK_PAPER_SCISSORS'
  | 'GUESS_THE_WORD'
  | 'CHESS'
  | 'LUDO'
  | 'FLAPPY_BIRD';
export type GameMode = 'PVP' | 'SOLO' | 'RANKED';
export type GameMatchRecord = {
  id: string;
  kind: GameKind;
  mode: GameMode;
  status: 'WAITING' | 'ACTIVE' | 'COMPLETED';
  creatorId: string;
  winnerId: string | null;
  rematchOfId: string | null;
  turn: number;
  eloDelta: number;
  state: Record<string, unknown>;
  participants: Array<{ userId: string; role: 'PLAYER' | 'SPECTATOR'; seat: number }>;
  presenceUserIds: string[];
  createdAt: string;
};
export type LeaderboardEntryRecord = {
  userId: string;
  kind: GameKind;
  elo: number;
  wins: number;
  losses: number;
  draws: number;
  gamesPlayed: number;
};
export type BlindDateSessionRecord = {
  id: string;
  status: 'CHATTING' | 'PARTIAL_REVEAL' | 'MUTUAL_REVEAL' | 'EXPIRED' | 'SKIPPED';
  compatibilityScore: number;
  participantIds: string[];
  revealedUserIds: string[];
  createdAt: string;
};
export type BlindDateMessageRecord = { id: string; senderId: string; body: string; createdAt: string };

// Phase 09: Communities, Pages, Events & Marketplace
export type CommunityRecord = {
  id: string;
  slug: string;
  name: string;
  description: string;
  ownerId: string;
  topics: string[];
  rules: string[];
  memberCount: number;
  createdAt: string;
};
export type CreatorPageRecord = {
  id: string;
  slug: string;
  title: string;
  category: string;
  ownerId: string;
  viewsCount: number;
  followsCount: number;
  clicksCount: number;
  createdAt: string;
};
export type CommunityEventRecord = {
  id: string;
  communityId: string | null;
  hostId: string;
  title: string;
  startsAtIso: string;
  timezone: string;
  localDisplay: string;
  reminderAtIso: string;
  location: string;
  goingCount: number;
  createdAt: string;
};
export type MarketplaceListingRecord = {
  id: string;
  sellerId: string;
  title: string;
  priceCents: number;
  currency: string;
  location: string;
  status: string;
  createdAt: string;
};

// Phase 10: Creator Studio & Explainable Recommendations
export type BioLinkRecord = { label: string; url: string };
export type BioProfileRecord = { userId: string; headline: string; links: BioLinkRecord[]; updatedAt: string };
export type CreatorInsightsRecord = {
  userId: string;
  subscribersCount: number;
  tipsCount: number;
  totalTipsCents: number;
  bioLinksCount: number;
};
export type RankedRecommendationRecord = {
  id: string;
  authorId: string;
  title: string;
  tags: string[];
  score: number;
  variant: string;
  fallbackUsed: boolean;
  reasons: string[];
};

export type UsernameAvailabilityResult = {
  available: boolean;
  valid: boolean;
  isOwn?: boolean;
  reason?: string;
};

export type ProfileV2View = {
  userId: string;
  username: string;
  name: string;
  bio: string | null;
  website: string | null;
  avatarUrl: string | null;
  avatarSmallUrl: string | null;
  avatarVersion: number;
  isPrivate: boolean;
  isOwnProfile: boolean;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  followStatus: 'NONE' | 'FOLLOWING' | 'PENDING';
  followsMe: boolean;
  isCloseFriend: boolean;
  isMuted: boolean;
  isRestricted: boolean;
  isBlocked: boolean;
  canViewPosts: boolean;
  activeStoryId: string | null;
};

export type MyProfileEditView = {
  userId: string;
  username: string;
  name: string;
  bio: string | null;
  website: string | null;
  avatarUrl: string | null;
  avatarSmallUrl: string | null;
  avatarVersion: number;
  email: string | null;
  dob: string | null;
  isPrivate: boolean;
  presenceVisibility: PresenceVisibility;
  usernameChangesRemaining: number;
  nextUsernameChangeAt: string | null;
};

export type ProfileUserListItem = {
  userId: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  avatarSmallUrl: string | null;
  followStatus: 'NONE' | 'FOLLOWING' | 'PENDING';
  followsMe: boolean;
  isPrivate?: boolean;
  targetIsPrivate?: boolean;
  isOwnUser: boolean;
};

export type ProfileGridMediaItem = {
  url?: string;
  contentType: string;
  altText: string | null;
};

export type ProfileGridPostItem = {
  id: string;
  authorId: string;
  kind: 'POST' | 'REEL';
  caption: string | null;
  location: string | null;
  mediaCount: number;
  isCarousel: boolean;
  likeCount: number;
  commentCount: number;
  isLikedByMe: boolean;
  isSavedByMe: boolean;
  status: string;
  pinnedAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  media: ProfileGridMediaItem[];
};

export type AvatarUploadResult = {
  avatarUrl: string | null;
  avatarSmallUrl: string | null;
  avatarVersion: number;
};
