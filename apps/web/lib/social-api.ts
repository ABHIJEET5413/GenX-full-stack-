'use client';

import type {
  CallSignalRecord,
  DmBlockedUserItem,
  DmConversationDetail,
  DmFolder,
  DmFolderPage,
  DmGifItem,
  DmMediaAttachment,
  DmMessageType,
  DmMessageView,
  DmReactionEntry,
  DmReportReason,
  DmSharedMediaEntry,
  DmUploadInitResult,
} from './dm-types';
import type {
  CollectionRecord,
  CommentRecord,
  ConversationMessageRecord,
  ConversationSummary,
  CreatedPost,
  CreatePostInput,
  CreateReelInput,
  FeedPost,
  FollowActionResponse,
  FollowRequestItemDto,
  FollowRequestsCountDto,
  LinkPreviewMetadata,
  MessageReceiptRecord,
  MessageRecord,
  MessageRequestRecord,
  NotificationPageDto,
  NotificationPreferences,
  NotificationRecord,
  NotificationUnreadSummary,
  Page,
  PostDetail,
  PostMediaMetaItem,
  PreferenceEdge,
  PresenceRecord,
  PresenceStatus,
  PresenceVisibility,
  PresenceVisibilityResult,
  Profile,
  ReelSummary,
  RelationshipEdge,
  RelationshipPreference,
  SafetyReportCategory,
  SearchAutocompleteResponse,
  SearchDoc,
  SearchResponse,
  SearchType,
  SendMessageInput,
  SharePostResponseDto,
  ShareRecipientDto,
  StarredMessageRecord,
  StoryAudience,
  StoryDetail,
  StoryViewEntry,
  HighlightSummary,
  TrendingHashtag,
  UpdatePostInput,
  UpdatedPostResponse,
  AvatarUploadResult,
  MyProfileEditView,
  ProfileGridPostItem,
  ProfileUserListItem,
  ProfileV2View,
  UsernameAvailabilityResult,
  CallMode,
  CallSessionRecord,
  IceConfiguration,
  LiveKitJoinGrant,
  LiveStreamRecord,
  LiveChatRecord,
  WatchPartySourceType,
  WatchPartyState,
  WatchPartyChatRecord,
  GameKind,
  GameMode,
  GameMatchRecord,
  LeaderboardEntryRecord,
  BlindDateSessionRecord,
  BlindDateMessageRecord,
  CommunityRecord,
  CreatorPageRecord,
  CommunityEventRecord,
  MarketplaceListingRecord,
  BioLinkRecord,
  BioProfileRecord,
  CreatorInsightsRecord,
  RankedRecommendationRecord,
} from './social-types';

export type * from './social-types';

type Failure = { code?: string; message?: string };

const baseUrl = (): string =>
  typeof window !== 'undefined' && typeof window.location?.origin === 'string'
    ? ''
    : (process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:4000');
const idempotencyKey = (): string => crypto.randomUUID();

const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  if (typeof navigator !== 'undefined' && !navigator.onLine) throw new Error('OFFLINE');

  let response: Response;
  try {
    response = await fetch(`${baseUrl()}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        ...(init.body ? { 'content-type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch (err) {
    if ((err instanceof Error && err.name === 'AbortError') || init.signal?.aborted) {
      throw err;
    }
    throw new Error('OFFLINE');
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  let body: unknown = undefined;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = undefined;
    }
  }
  if (!response.ok) {
    const error = (body ?? {}) as Failure;
    if (response.status === 401 && typeof window !== 'undefined') {
      if (typeof window.dispatchEvent === 'function' && typeof Event === 'function') {
        window.dispatchEvent(new Event('genx:session-expired'));
      }
    }
    throw Object.assign(new Error(error.code ?? error.message ?? 'REQUEST_FAILED'), {
      serverMessage: error.message,
      payload: body,
    });
  }
  return body as T;
};

const qs = (params: Record<string, string | number | boolean | undefined>): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value));
  }
  const encoded = search.toString();
  return encoded ? `?${encoded}` : '';
};

export type UploadItem = { file: File; altText?: string };
export type * from './explore-types';
import type {
  ExploreTrendingItem,
  ExploreTrendingType,
  ExploreTrendingWindow,
  LocationStatusResponse,
  NearbySuggestionsResponse,
} from './explore-types';

export const socialApi = {
  feed: (cursor?: string, limit = 20): Promise<Page<FeedPost>> =>
    request<Page<FeedPost>>(`/v1/feed${qs({ cursor, limit })}`),
  getPost: (postId: string): Promise<PostDetail> =>
    request<PostDetail>(`/posts/${encodeURIComponent(postId)}`),
  myPosts: (cursor?: string, limit = 20): Promise<Page<FeedPost>> =>
    request<Page<FeedPost>>(`/v1/posts/me${qs({ cursor, limit })}`),
  like: (postId: string): Promise<void> =>
    request('/v1/posts/like', { method: 'POST', body: JSON.stringify({ postId, idempotencyKey: idempotencyKey() }) }),
  unlike: (postId: string): Promise<void> =>
    request('/v1/posts/unlike', { method: 'POST', body: JSON.stringify({ postId, idempotencyKey: idempotencyKey() }) }),
  likeComment: (commentId: string): Promise<{ ok: boolean; commentId: string; postId: string; liked: boolean; likeCount: number }> =>
    request(`/comments/${encodeURIComponent(commentId)}/like`, { method: 'POST', body: JSON.stringify({}) }),
  unlikeComment: (commentId: string): Promise<{ ok: boolean; commentId: string; postId: string; liked: boolean; likeCount: number }> =>
    request(`/comments/${encodeURIComponent(commentId)}/like`, { method: 'DELETE' }),
  deleteComment: (commentId: string): Promise<{ ok: boolean; id: string; postId: string; commentCount: number }> =>
    request(`/comments/${encodeURIComponent(commentId)}`, { method: 'DELETE' }),
  save: (postId: string): Promise<void> =>
    request('/v1/posts/save', { method: 'POST', body: JSON.stringify({ postId, idempotencyKey: idempotencyKey() }) }),
  unsave: (postId: string): Promise<void> =>
    request('/v1/posts/unsave', { method: 'POST', body: JSON.stringify({ postId, idempotencyKey: idempotencyKey() }) }),
  savePost: (postId: string): Promise<void> =>
    request(`/posts/${encodeURIComponent(postId)}/save`, { method: 'POST' }),
  unsavePost: (postId: string): Promise<void> =>
    request(`/posts/${encodeURIComponent(postId)}/save`, { method: 'DELETE' }),
  archive: (postId: string): Promise<void> =>
    request('/v1/posts/archive', { method: 'POST', body: JSON.stringify({ postId, idempotencyKey: idempotencyKey() }) }),
  unarchive: (postId: string): Promise<void> =>
    request('/v1/posts/unarchive', { method: 'POST', body: JSON.stringify({ postId, idempotencyKey: idempotencyKey() }) }),
  deletePost: (postId: string): Promise<void> =>
    request(`/posts/${encodeURIComponent(postId)}`, { method: 'DELETE' }),
  pin: (postId: string): Promise<void> =>
    request('/v1/posts/pin', { method: 'POST', body: JSON.stringify({ postId, idempotencyKey: idempotencyKey() }) }),
  unpin: (postId: string): Promise<void> =>
    request('/v1/posts/unpin', { method: 'POST', body: JSON.stringify({ postId, idempotencyKey: idempotencyKey() }) }),
  comment: (postId: string, body: string, parentId?: string): Promise<CommentRecord> =>
    request<CommentRecord>(`/posts/${encodeURIComponent(postId)}/comments`, {
      method: 'POST',
      body: JSON.stringify({
        body,
        ...(parentId ? { parentId } : {}),
        idempotencyKey: idempotencyKey(),
      }),
    }),
  getComments: (
    postId: string,
    parentCommentId?: string,
    cursor?: string,
    limit = 20,
  ): Promise<Page<CommentRecord>> =>
    request<Page<CommentRecord>>(
      `/posts/${encodeURIComponent(postId)}/comments${qs({ parentCommentId, cursor, limit })}`,
    ),
  getCommentReplies: (
    commentId: string,
    cursor?: string,
    limit = 20,
  ): Promise<Page<CommentRecord>> =>
    request<Page<CommentRecord>>(
      `/comments/${encodeURIComponent(commentId)}/replies${qs({ cursor, limit })}`,
    ),
  getShareRecipients: (query = '', options?: { signal?: AbortSignal }): Promise<{ items: ShareRecipientDto[] }> =>
    request<{ items: ShareRecipientDto[] }>(`/share/recipients${qs({ query })}`, options),
  sharePost: (postId: string, recipientIds: string[], message?: string): Promise<SharePostResponseDto> =>
    request<SharePostResponseDto>(`/posts/${encodeURIComponent(postId)}/share`, {
      method: 'POST',
      body: JSON.stringify({ recipientIds, ...(message?.trim() ? { message: message.trim() } : {}) }),
    }),
  createCollection: (name: string, isPrivate = true): Promise<CollectionRecord> =>
    request<CollectionRecord>('/v1/collections', {
      method: 'POST',
      body: JSON.stringify({ name, isPrivate, idempotencyKey: idempotencyKey() }),
    }),
  listCollections: (cursor?: string, limit = 20): Promise<Page<CollectionRecord>> =>
    request<Page<CollectionRecord>>(`/v1/collections${qs({ cursor, limit })}`),
  addCollectionItem: (collectionId: string, postId: string): Promise<void> =>
    request('/v1/collections/items', {
      method: 'POST',
      body: JSON.stringify({ collectionId, postId, idempotencyKey: idempotencyKey() }),
    }),
  removeCollectionItem: (collectionId: string, postId: string): Promise<void> =>
    request('/v1/collections/items/remove', {
      method: 'POST',
      body: JSON.stringify({ collectionId, postId, idempotencyKey: idempotencyKey() }),
    }),
  listCollectionItems: (collectionId: string, cursor?: string, limit = 20): Promise<Page<FeedPost>> =>
    request<Page<FeedPost>>(`/v1/collections/${encodeURIComponent(collectionId)}/items${qs({ cursor, limit })}`),
  myProfile: (): Promise<Profile> => request<Profile>('/v1/profiles/me'),
  getProfile: (userId: string): Promise<Profile> =>
    request<Profile>(`/v1/profiles/${encodeURIComponent(userId)}`),
  updateProfile: (profile: {
    displayName: string;
    bio?: string | null | undefined;
    avatarMediaId?: string | null | undefined;
    isPrivate: boolean;
  }): Promise<void> =>
    request('/v1/profiles/me', {
      method: 'POST',
      body: JSON.stringify({
        displayName: profile.displayName,
        isPrivate: profile.isPrivate,
        ...(profile.bio ? { bio: profile.bio } : {}),
        ...(profile.avatarMediaId ? { avatarMediaId: profile.avatarMediaId } : {}),
      }),
    }),
  updatePresenceVisibility: (visibility: PresenceVisibility): Promise<void> =>
    request('/v1/profiles/presence-visibility', {
      method: 'POST',
      body: JSON.stringify({ visibility }),
    }),
  getPresenceVisibility: (userId: string): Promise<PresenceVisibilityResult> =>
    request<PresenceVisibilityResult>(`/v1/profiles/presence-visibility/${encodeURIComponent(userId)}`),
  followers: (cursor?: string, limit = 20): Promise<Page<RelationshipEdge>> =>
    request(`/v1/relationships/followers${qs({ cursor, limit })}`),
  following: (cursor?: string, limit = 20): Promise<Page<RelationshipEdge>> =>
    request(`/v1/relationships/following${qs({ cursor, limit })}`),
  checkUsernameAvailable: (username: string): Promise<UsernameAvailabilityResult> =>
    request<UsernameAvailabilityResult>(`/usernames/available${qs({ u: username })}`),
  profileByUsername: (username: string): Promise<ProfileV2View> =>
    request<ProfileV2View>(`/users/${encodeURIComponent(username)}`),
  myProfileEdit: (): Promise<MyProfileEditView> =>
    request<MyProfileEditView>('/me/profile'),
  patchMyProfile: (input: {
    name: string;
    username: string;
    bio: string | null;
    website: string | null;
  }): Promise<{
    userId?: string;
    username?: string;
    name?: string;
    bio?: string | null;
    website?: string | null;
    avatarUrl?: string | null;
    avatarSmallUrl?: string | null;
    user?: Record<string, unknown>;
    usernameChangesRemaining?: number;
    nextUsernameChangeAt?: string | null;
  }> =>
    request('/me/profile', {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  uploadAvatar: (file: Blob, onProgress?: (percent: number) => void): Promise<AvatarUploadResult> => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return Promise.reject(new Error('OFFLINE'));
    }
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${baseUrl()}/me/avatar`, true);
      xhr.withCredentials = true;
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && onProgress) {
          onProgress(Math.min(95, Math.round((ev.loaded / ev.total) * 95)));
        }
      };
      xhr.onload = () => {
        let body: unknown = undefined;
        try {
          body = xhr.responseText ? JSON.parse(xhr.responseText) : undefined;
        } catch {
          body = undefined;
        }
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress?.(100);
          resolve(body as AvatarUploadResult);
          return;
        }
        const err = (body ?? {}) as Failure;
        reject(Object.assign(new Error(err.code ?? err.message ?? 'UPLOAD_FAILED'), { serverMessage: err.message }));
      };
      xhr.onerror = () => reject(new Error('UPLOAD_FAILED'));
      const form = new FormData();
      form.append('file', file, 'avatar.webp');
      xhr.send(form);
    });
  },
  removeAvatar: (): Promise<AvatarUploadResult> =>
    request<AvatarUploadResult>('/me/avatar', { method: 'DELETE' }),
  profileFollowers: (username: string, q?: string, cursor?: string, limit = 20): Promise<Page<ProfileUserListItem>> =>
    request<Page<ProfileUserListItem>>(`/users/${encodeURIComponent(username)}/followers${qs({ q, cursor, limit })}`),
  profileFollowing: (username: string, q?: string, cursor?: string, limit = 20): Promise<Page<ProfileUserListItem>> =>
    request<Page<ProfileUserListItem>>(`/users/${encodeURIComponent(username)}/following${qs({ q, cursor, limit })}`),
  removeFollower: (userId: string): Promise<void> =>
    request(`/me/followers/${encodeURIComponent(userId)}`, { method: 'DELETE' }),
  userPosts: (username: string, cursor?: string, limit = 18): Promise<Page<ProfileGridPostItem>> =>
    request<Page<ProfileGridPostItem>>(`/users/${encodeURIComponent(username)}/posts${qs({ cursor, limit })}`),
  userReels: (username: string, cursor?: string, limit = 18): Promise<Page<ProfileGridPostItem>> =>
    request<Page<ProfileGridPostItem>>(`/users/${encodeURIComponent(username)}/reels${qs({ cursor, limit })}`),
  savedPosts: (cursor?: string, limit = 18): Promise<Page<ProfileGridPostItem>> =>
    request<Page<ProfileGridPostItem>>(`/me/saved${qs({ cursor, limit })}`),
  archivedPosts: (cursor?: string, limit = 18): Promise<Page<ProfileGridPostItem>> =>
    request<Page<ProfileGridPostItem>>(`/me/archive${qs({ cursor, limit })}`),
  followUser: (targetUserId: string): Promise<FollowActionResponse> =>
    request<FollowActionResponse>(`/users/${encodeURIComponent(targetUserId)}/follow`, {
      method: 'POST',
      body: JSON.stringify({ idempotencyKey: idempotencyKey() }),
    }),
  unfollowUser: (targetUserId: string): Promise<FollowActionResponse> =>
    request<FollowActionResponse>(`/users/${encodeURIComponent(targetUserId)}/follow`, {
      method: 'DELETE',
    }),
  follow: (targetUserId: string): Promise<{ status: 'FOLLOWING' | 'PENDING' }> =>
    request('/v1/relationships/follow', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, idempotencyKey: idempotencyKey() }),
    }),
  unfollow: (targetUserId: string): Promise<void> =>
    request('/v1/relationships/unfollow', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, idempotencyKey: idempotencyKey() }),
    }),
  followRequestsCount: (): Promise<FollowRequestsCountDto> =>
    request<FollowRequestsCountDto>('/follow-requests/count'),
  block: (targetUserId: string): Promise<void> =>
    request('/v1/relationships/block', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, idempotencyKey: idempotencyKey() }),
    }),
  unblock: (targetUserId: string): Promise<void> =>
    request('/v1/relationships/unblock', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, idempotencyKey: idempotencyKey() }),
    }),
  followRequests: (cursor?: string, limit = 20): Promise<Page<RelationshipEdge>> =>
    request(`/v1/relationships/requests${qs({ cursor, limit })}`),
  followRequestsList: (cursor?: string, limit = 20): Promise<Page<FollowRequestItemDto>> =>
    request(`/v1/follow-requests${qs({ cursor, limit })}`),
  acceptFollowRequest: (id: string): Promise<{ status: 'FOLLOWING' }> =>
    request(`/v1/follow-requests/${encodeURIComponent(id)}/accept`, { method: 'POST', body: '{}' }),
  declineFollowRequest: (id: string): Promise<{ status: 'DECLINED' }> =>
    request(`/v1/follow-requests/${encodeURIComponent(id)}/decline`, { method: 'POST', body: '{}' }),
  respondFollowRequest: (
    requesterId: string,
    action: 'ACCEPT' | 'DECLINE',
  ): Promise<{ status: 'FOLLOWING' | 'DECLINED' }> =>
    request('/v1/relationships/requests/respond', {
      method: 'POST',
      body: JSON.stringify({ requesterId, action, idempotencyKey: idempotencyKey() }),
    }),
  setPreference: (targetUserId: string, preference: RelationshipPreference): Promise<void> =>
    request('/v1/relationships/preference', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, preference, idempotencyKey: idempotencyKey() }),
    }),
  preferences: (
    preference: RelationshipPreference,
    cursor?: string,
    limit = 20,
  ): Promise<Page<PreferenceEdge>> =>
    request(`/v1/relationships/preferences${qs({ preference, cursor, limit })}`),
  removePreference: (targetUserId: string, preference: RelationshipPreference): Promise<void> =>
    request('/v1/relationships/preference/remove', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, preference, idempotencyKey: idempotencyKey() }),
    }),
  conversations: (cursor?: string, limit = 20, includeArchived = false): Promise<Page<ConversationSummary>> =>
    request(`/v1/conversations${qs({ cursor, limit, includeArchived })}`),
  createConversation: (memberIds: string[]): Promise<{ id: string }> =>
    request('/v1/conversations', {
      method: 'POST',
      body: JSON.stringify({ memberIds, idempotencyKey: idempotencyKey() }),
    }),
  conversationMessages: (
    conversationId: string,
    cursor?: string,
    limit = 30,
  ): Promise<Page<ConversationMessageRecord>> =>
    request(`/v1/conversations/${encodeURIComponent(conversationId)}/messages${qs({ cursor, limit })}`),
  sendMessage: (input: SendMessageInput): Promise<MessageRecord> =>
    request('/v1/messages', {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }),
    }),
  forwardMessage: (messageId: string, targetConversationId: string): Promise<MessageRecord> =>
    request('/v1/messages/forward', {
      method: 'POST',
      body: JSON.stringify({ messageId, targetConversationId, idempotencyKey: idempotencyKey() }),
    }),
  editMessage: (messageId: string, body: string): Promise<MessageRecord> =>
    request('/v1/messages/edit', {
      method: 'POST',
      body: JSON.stringify({ messageId, body, idempotencyKey: idempotencyKey() }),
    }),
  unsendMessage: (messageId: string): Promise<MessageRecord> =>
    request('/v1/messages/unsend', {
      method: 'POST',
      body: JSON.stringify({ messageId, idempotencyKey: idempotencyKey() }),
    }),
  reactMessage: (messageId: string, emoji: string): Promise<void> =>
    request('/v1/messages/reaction', {
      method: 'POST',
      body: JSON.stringify({ messageId, emoji, idempotencyKey: idempotencyKey() }),
    }),
  removeReaction: (messageId: string, emoji: string): Promise<void> =>
    request('/v1/messages/reaction/remove', {
      method: 'POST',
      body: JSON.stringify({ messageId, emoji, idempotencyKey: idempotencyKey() }),
    }),
  pinMessage: (messageId: string, pinned: boolean): Promise<void> =>
    request('/v1/messages/pin', {
      method: 'POST',
      body: JSON.stringify({ messageId, pinned, idempotencyKey: idempotencyKey() }),
    }),
  starMessage: (messageId: string, starred: boolean): Promise<void> =>
    request('/v1/messages/star', {
      method: 'POST',
      body: JSON.stringify({ messageId, starred, idempotencyKey: idempotencyKey() }),
    }),
  starredMessages: (cursor?: string, limit = 20): Promise<Page<StarredMessageRecord>> =>
    request(`/v1/messages/starred${qs({ cursor, limit })}`),
  linkPreview: (url: string): Promise<LinkPreviewMetadata> =>
    request('/v1/messages/link-preview', { method: 'POST', body: JSON.stringify({ url }) }),
  muteConversation: (conversationId: string, muted: boolean): Promise<void> =>
    request('/v1/conversations/mute', {
      method: 'POST',
      body: JSON.stringify({ conversationId, muted, idempotencyKey: idempotencyKey() }),
    }),
  archiveConversation: (conversationId: string, archived: boolean): Promise<void> =>
    request('/v1/conversations/archive', {
      method: 'POST',
      body: JSON.stringify({ conversationId, archived, idempotencyKey: idempotencyKey() }),
    }),
  markReceipt: (messageId: string, status: 'DELIVERED' | 'READ'): Promise<MessageReceiptRecord> =>
    request('/v1/messages/receipt', {
      method: 'POST',
      body: JSON.stringify({ messageId, status, idempotencyKey: idempotencyKey() }),
    }),
  searchMessages: (
    query: string,
    conversationId?: string,
    cursor?: string,
    limit = 20,
  ): Promise<Page<MessageRecord>> =>
    request(`/v1/messages/search${qs({ query, conversationId, cursor, limit })}`),
  messageRequests: (cursor?: string, limit = 20): Promise<Page<MessageRequestRecord>> =>
    request(`/v1/message-requests${qs({ cursor, limit })}`),
  createMessageRequest: (recipientId: string, body: string): Promise<MessageRequestRecord> =>
    request('/v1/message-requests', {
      method: 'POST',
      body: JSON.stringify({ recipientId, body, idempotencyKey: idempotencyKey() }),
    }),
  respondMessageRequest: (requestId: string, action: 'ACCEPT' | 'DECLINE'): Promise<MessageRequestRecord> =>
    request('/v1/message-requests/respond', {
      method: 'POST',
      body: JSON.stringify({ requestId, action, idempotencyKey: idempotencyKey() }),
    }),
  updatePresence: (status: PresenceStatus): Promise<PresenceRecord> =>
    request('/v1/presence', { method: 'POST', body: JSON.stringify({ status }) }),
  queryPresence: (userIds: string[]): Promise<{ items: PresenceRecord[] }> =>
    request('/v1/presence/query', { method: 'POST', body: JSON.stringify({ userIds }) }),
  notifications: (cursor?: string, limit = 20): Promise<NotificationPageDto> =>
    request(`/v1/notifications${qs({ cursor, limit })}`),
  notificationsUnreadCount: (): Promise<NotificationUnreadSummary> =>
    request('/v1/notifications/unread-count'),
  markNotificationRead: (notificationId: string): Promise<void> =>
    request('/v1/notifications/read', {
      method: 'POST',
      body: JSON.stringify({ notificationId }),
    }),
  markNotificationReadById: (notificationId: string): Promise<void> =>
    request(`/v1/notifications/${encodeURIComponent(notificationId)}/read`, {
      method: 'POST',
      body: '{}',
    }),
  markAllNotificationsRead: (): Promise<void> =>
    request('/v1/notifications/read-all', {
      method: 'POST',
      body: '{}',
    }),
  deleteNotification: (notificationId: string): Promise<void> =>
    request(`/v1/notifications/${encodeURIComponent(notificationId)}`, {
      method: 'DELETE',
    }),
  notificationPreferences: (): Promise<NotificationPreferences> =>
    request('/v1/notifications/preferences'),
  updateNotificationPreferences: (prefs: NotificationPreferences): Promise<NotificationPreferences> =>
    request('/v1/notifications/preferences', {
      method: 'POST',
      body: JSON.stringify(prefs),
    }),
  uploadMedia: async (
    file: File,
    options?: { kind?: 'POST' | 'REEL'; onProgress?: (percent: number) => void },
  ): Promise<{ mediaId: string }> => {
    const contentType = file.type || 'application/octet-stream';
    options?.onProgress?.(2);
    const upload = await request<{ mediaId: string; uploadUrl: string }>('/v1/media/uploads', {
      method: 'POST',
      body: JSON.stringify({
        filename: file.name,
        contentType,
        contentLength: file.size,
        ...(options?.kind ? { kind: options.kind } : {}),
        idempotencyKey: idempotencyKey(),
      }),
    });

    const uploadWithProgress = async () => {
      if (typeof XMLHttpRequest !== 'undefined') {
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('PUT', upload.uploadUrl);
          xhr.setRequestHeader('content-type', contentType);
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable && event.total > 0) {
              const pct = Math.min(95, Math.max(5, Math.round((event.loaded / event.total) * 95)));
              options?.onProgress?.(pct);
            }
          };
          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) resolve();
            else reject(new Error('UPLOAD_FAILED'));
          };
          xhr.onerror = () => reject(new Error('UPLOAD_OFFLINE'));
          xhr.onabort = () => reject(new Error('UPLOAD_FAILED'));
          xhr.send(file);
        });
        return;
      }

      let uploaded: Response;
      try {
        uploaded = await fetch(upload.uploadUrl, {
          method: 'PUT',
          headers: { 'content-type': contentType },
          body: file,
        });
      } catch {
        throw new Error('UPLOAD_OFFLINE');
      }
      if (!uploaded.ok) throw new Error('UPLOAD_FAILED');
      options?.onProgress?.(95);
    };

    await uploadWithProgress();
    await request('/v1/media/uploads/complete', {
      method: 'POST',
      body: JSON.stringify({ mediaId: upload.mediaId, idempotencyKey: idempotencyKey() }),
    });
    options?.onProgress?.(100);
    return { mediaId: upload.mediaId };
  },
  createPost: (input: CreatePostInput): Promise<CreatedPost> =>
    request<CreatedPost>('/v1/posts', {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }),
    }),
  updatePost: (postId: string, input: UpdatePostInput): Promise<UpdatedPostResponse> =>
    request<UpdatedPostResponse>(`/posts/${encodeURIComponent(postId)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  uploadAndPublish: async (
    items: File | UploadItem[],
    caption: string,
    options?: {
      scheduledAt?: string;
      location?: string;
      tags?: string[];
      hideLikeCount?: boolean;
      commentsDisabled?: boolean;
      mediaMeta?: Array<Omit<PostMediaMetaItem, 'mediaId'>>;
      onProgress?: (percent: number) => void;
    },
  ): Promise<CreatedPost> => {
    const list: UploadItem[] = Array.isArray(items) ? items : [{ file: items }];
    const totalBytes = Math.max(1, list.reduce((sum, item) => sum + Math.max(1, item.file.size), 0));
    const perFilePct = new Array<number>(list.length).fill(0);
    const emitTotal = () => {
      if (!options?.onProgress) return;
      const weighted = list.reduce((sum, item, idx) => {
        const weight = Math.max(1, item.file.size) / totalBytes;
        return sum + weight * (perFilePct[idx] ?? 0);
      }, 0);
      options.onProgress(Math.min(95, Math.round(weighted)));
    };

    const uploaded = await Promise.all(
      list.map(async (item, idx) => {
        const { mediaId } = await socialApi.uploadMedia(item.file, {
          kind: 'POST',
          onProgress: (pct) => {
            perFilePct[idx] = pct;
            emitTotal();
          },
        });
        return { mediaId, altText: item.altText?.trim(), meta: options?.mediaMeta?.[idx] };
      }),
    );
    const mediaAltText = uploaded
      .filter((entry): entry is { mediaId: string; altText: string; meta: Omit<PostMediaMetaItem, 'mediaId'> | undefined } =>
        Boolean(entry.altText),
      )
      .map((entry) => ({ mediaId: entry.mediaId, altText: entry.altText }));
    const mediaMeta: PostMediaMetaItem[] = uploaded
      .filter((entry) => Boolean(entry.meta))
      .map((entry) => ({
        mediaId: entry.mediaId,
        ...entry.meta,
      }));

    const result = await socialApi.createPost({
      mediaIds: uploaded.map((entry) => entry.mediaId),
      ...(caption.trim() ? { caption: caption.trim() } : {}),
      ...(mediaAltText.length > 0 ? { mediaAltText } : {}),
      ...(mediaMeta.length > 0 ? { mediaMeta } : {}),
      ...(options?.hideLikeCount !== undefined ? { hideLikeCount: options.hideLikeCount } : {}),
      ...(options?.commentsDisabled !== undefined ? { commentsDisabled: options.commentsDisabled } : {}),
      ...(options?.scheduledAt ? { scheduledAt: options.scheduledAt } : {}),
      ...(options?.location ? { location: options.location } : {}),
      ...(options?.tags?.length ? { tags: options.tags } : {}),
    });
    options?.onProgress?.(100);
    return result;
  },
  // Phase 06: Stories, Reels, Explore & Search
  storyFeed: (cursor?: string, limit = 20): Promise<Page<StoryDetail>> =>
    request<Page<StoryDetail>>(`/v1/stories/feed${qs({ cursor, limit })}`),
  getStory: (storyId: string): Promise<StoryDetail> =>
    request<StoryDetail>(`/v1/stories/${encodeURIComponent(storyId)}`),
  createStory: (mediaIds: string[], audience: StoryAudience, audienceUserIds?: string[]): Promise<StoryDetail> =>
    request<StoryDetail>('/v1/stories', {
      method: 'POST',
      body: JSON.stringify({
        mediaIds,
        audience,
        ...(audience === 'CUSTOM' && audienceUserIds?.length ? { audienceUserIds } : {}),
        idempotencyKey: idempotencyKey(),
      }),
    }),
  viewStory: (storyId: string): Promise<{ viewCount: number }> =>
    request(`/v1/stories/${encodeURIComponent(storyId)}/view`, {
      method: 'POST',
      body: JSON.stringify({ idempotencyKey: idempotencyKey() }),
    }),
  storyViews: (storyId: string, cursor?: string, limit = 20): Promise<Page<StoryViewEntry>> =>
    request(`/v1/stories/${encodeURIComponent(storyId)}/views${qs({ cursor, limit })}`),
  reactStory: (storyId: string, emoji: string): Promise<void> =>
    request('/v1/stories/react', {
      method: 'POST',
      body: JSON.stringify({ storyId, emoji, idempotencyKey: idempotencyKey() }),
    }),
  replyStory: (storyId: string, body: string): Promise<void> =>
    request('/v1/stories/reply', {
      method: 'POST',
      body: JSON.stringify({ storyId, body, idempotencyKey: idempotencyKey() }),
    }),
  createStoryPoll: (storyId: string, question: string, options: string[]): Promise<{ id: string }> =>
    request('/v1/stories/polls', {
      method: 'POST',
      body: JSON.stringify({ storyId, question, options, idempotencyKey: idempotencyKey() }),
    }),
  voteStoryPoll: (pollId: string, optionIndex: number): Promise<{ pollId: string; counts: number[] }> =>
    request('/v1/stories/polls/vote', {
      method: 'POST',
      body: JSON.stringify({ pollId, optionIndex, idempotencyKey: idempotencyKey() }),
    }),
  createStoryQuestion: (storyId: string, prompt: string): Promise<{ id: string }> =>
    request('/v1/stories/questions', {
      method: 'POST',
      body: JSON.stringify({ storyId, prompt, idempotencyKey: idempotencyKey() }),
    }),
  answerStoryQuestion: (questionId: string, body: string): Promise<void> =>
    request('/v1/stories/questions/answer', {
      method: 'POST',
      body: JSON.stringify({ questionId, body, idempotencyKey: idempotencyKey() }),
    }),
  createHighlight: (title: string, storyIds: string[], coverMediaId?: string): Promise<HighlightSummary> =>
    request('/v1/stories/highlights', {
      method: 'POST',
      body: JSON.stringify({ title, storyIds, ...(coverMediaId ? { coverMediaId } : {}), idempotencyKey: idempotencyKey() }),
    }),
  listHighlights: (userId?: string, cursor?: string, limit = 20): Promise<Page<HighlightSummary>> =>
    request(`/v1/stories/highlights${qs({ userId, cursor, limit })}`),
  listReels: (cursor?: string, limit = 10): Promise<Page<ReelSummary>> =>
    request<Page<ReelSummary>>(`/v1/reels${qs({ cursor, limit })}`),
  createReel: (input: CreateReelInput): Promise<ReelSummary> =>
    request<ReelSummary>('/v1/reels', {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }),
    }),
  uploadAndPublishReel: async (
    file: File,
    options: {
      caption?: string;
      durationMs: number;
      audioTrack?: string;
      scheduledAt?: string;
      onProgress?: (percent: number) => void;
    },
  ): Promise<ReelSummary> => {
    const { mediaId } = await socialApi.uploadMedia(file, {
      kind: 'REEL',
      onProgress: (pct) => options.onProgress?.(Math.min(95, pct)),
    });
    const reel = await socialApi.createReel({
      mediaId,
      durationMs: options.durationMs,
      ...(options.caption?.trim() ? { caption: options.caption.trim() } : {}),
      ...(options.audioTrack?.trim() ? { audioTrack: options.audioTrack.trim() } : {}),
      ...(options.scheduledAt ? { scheduledAt: options.scheduledAt } : {}),
    });
    options.onProgress?.(100);
    return reel;
  },
  viewReel: (reelId: string, watchDurationMs: number): Promise<void> =>
    request('/v1/reels/view', {
      method: 'POST',
      body: JSON.stringify({ reelId, watchDurationMs, idempotencyKey: idempotencyKey() }),
    }),
  explore: (topic?: string, cursor?: string, limit = 24): Promise<Page<FeedPost>> =>
    request<Page<FeedPost>>(`/v1/explore${qs({ topic, cursor, limit })}`),
  exploreTrending: (
    type: ExploreTrendingType = 'all',
    window: ExploreTrendingWindow = 'week',
    cursor?: string,
    limit = 18,
  ): Promise<Page<ExploreTrendingItem>> =>
    request<Page<ExploreTrendingItem>>(`/v1/explore/trending${qs({ type, window, cursor, limit })}`),
  exploreNearby: (limit = 30): Promise<NearbySuggestionsResponse> =>
    request<NearbySuggestionsResponse>(`/v1/explore/nearby${qs({ limit })}`),
  getLocationStatus: (): Promise<LocationStatusResponse> =>
    request<LocationStatusResponse>('/v1/me/location'),
  updateLocation: (lat: number, lng: number): Promise<{ enabled: boolean; showNearby: boolean; hasLocation: boolean; locationUpdatedAt: string }> =>
    request('/v1/me/location', { method: 'POST', body: JSON.stringify({ lat, lng }) }),
  updateLocationVisibility: (showNearby: boolean): Promise<LocationStatusResponse> =>
    request('/v1/me/location/visibility', { method: 'POST', body: JSON.stringify({ showNearby }) }),
  clearLocation: (): Promise<{ cleared: boolean; showNearby: false; hasLocation: false }> =>
    request('/v1/me/location', { method: 'DELETE' }),
  trendingHashtags: (): Promise<{ items: TrendingHashtag[] }> =>
    request<{ items: TrendingHashtag[] }>('/v1/hashtags/trending'),
  postsByHashtag: (tag: string, cursor?: string, limit = 20): Promise<Page<FeedPost>> =>
    request<Page<FeedPost>>(`/v1/hashtags/${encodeURIComponent(tag)}/posts${qs({ cursor, limit })}`),
  autocomplete: (
    q: string,
    type: SearchType = 'ALL',
    limit = 8,
    options?: { signal?: AbortSignal },
  ): Promise<SearchAutocompleteResponse> =>
    request<SearchAutocompleteResponse>(
      `/v1/search/autocomplete${qs({ q, type: type.toLowerCase(), limit })}`,
      options?.signal ? { signal: options.signal } : {},
    ),
  search: (
    q: string,
    type: SearchType = 'ALL',
    cursor?: string,
    limit = 20,
    options?: { signal?: AbortSignal },
  ): Promise<SearchResponse> =>
    request<SearchResponse>(
      `/v1/search${qs({ q, type: type.toLowerCase(), cursor, limit })}`,
      options?.signal ? { signal: options.signal } : {},
    ),
  // Phase 07: Calls, Live & Watch Parties
  iceConfig: (): Promise<IceConfiguration> => request<IceConfiguration>('/v1/calls/ice-config'),
  startCall: (participantIds: string[], mode: CallMode): Promise<CallSessionRecord> =>
    request<CallSessionRecord>('/v1/calls', {
      method: 'POST',
      body: JSON.stringify({ participantIds, mode, idempotencyKey: idempotencyKey() }),
    }),
  respondCall: (callId: string, action: 'ACCEPT' | 'DECLINE' | 'END' | 'CANCEL', reason?: string): Promise<CallSessionRecord> =>
    request<CallSessionRecord>(`/v1/calls/${encodeURIComponent(callId)}/respond`, {
      method: 'POST',
      body: JSON.stringify({ action, ...(reason ? { reason } : {}), idempotencyKey: idempotencyKey() }),
    }),
  heartbeatCall: (callId: string): Promise<{ ok: boolean }> =>
    request<{ ok: boolean }>(`/v1/calls/${encodeURIComponent(callId)}/heartbeat`, { method: 'POST', body: '{}' }),
  beaconEndCall: (callId: string, reason = 'DISCONNECTED'): boolean => {
    if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') return false;
    try {
      const payload = new Blob([JSON.stringify({ reason })], { type: 'application/json' });
      return navigator.sendBeacon(`${baseUrl()}/v1/calls/${encodeURIComponent(callId)}/beacon-end`, payload);
    } catch {
      return false;
    }
  },
  sendCallSignal: (
    callId: string,
    kind: 'OFFER' | 'ANSWER' | 'ICE_CANDIDATE' | 'SCREEN_SHARE' | 'CAMERA_STATE',
    payload: Record<string, unknown>,
  ): Promise<void> =>
    request(`/v1/calls/${encodeURIComponent(callId)}/signal`, {
      method: 'POST',
      body: JSON.stringify({ kind, payload }),
    }),
  livekitToken: (callId: string): Promise<LiveKitJoinGrant> =>
    request<LiveKitJoinGrant>(`/v1/calls/${encodeURIComponent(callId)}/livekit-token`, { method: 'POST', body: '{}' }),
  callHistory: (cursor?: string, limit = 20): Promise<Page<CallSessionRecord>> =>
    request<Page<CallSessionRecord>>(`/v1/calls${qs({ cursor, limit })}`),
  startLiveStream: (title: string): Promise<{ stream: LiveStreamRecord; grant: { url: string; roomName: string; token: string } }> =>
    request('/v1/live/streams', { method: 'POST', body: JSON.stringify({ title, idempotencyKey: idempotencyKey() }) }),
  listLiveStreams: (cursor?: string, limit = 20): Promise<Page<LiveStreamRecord>> =>
    request(`/v1/live/streams${qs({ cursor, limit })}`),
  joinLiveStream: (streamId: string): Promise<{ stream: LiveStreamRecord; grant: { url: string; roomName: string; token: string } }> =>
    request(`/v1/live/streams/${encodeURIComponent(streamId)}/join`, { method: 'POST', body: '{}' }),
  endLiveStream: (streamId: string): Promise<LiveStreamRecord> =>
    request(`/v1/live/streams/${encodeURIComponent(streamId)}/end`, { method: 'POST', body: JSON.stringify({ idempotencyKey: idempotencyKey() }) }),
  postLiveChat: (streamId: string, body: string): Promise<LiveChatRecord> =>
    request(`/v1/live/streams/${encodeURIComponent(streamId)}/chat`, { method: 'POST', body: JSON.stringify({ body, idempotencyKey: idempotencyKey() }) }),
  listLiveChat: (streamId: string, cursor?: string, limit = 30): Promise<Page<LiveChatRecord>> =>
    request(`/v1/live/streams/${encodeURIComponent(streamId)}/chat${qs({ cursor, limit })}`),
  createWatchParty: (title: string, sourceType: WatchPartySourceType, sourceUrl: string): Promise<WatchPartyState> =>
    request('/v1/watch/parties', { method: 'POST', body: JSON.stringify({ title, sourceType, sourceUrl, idempotencyKey: idempotencyKey() }) }),
  listWatchParties: (cursor?: string, limit = 20): Promise<Page<WatchPartyState>> =>
    request(`/v1/watch/parties${qs({ cursor, limit })}`),
  getWatchParty: (partyId: string): Promise<WatchPartyState> =>
    request(`/v1/watch/parties/${encodeURIComponent(partyId)}`),
  joinWatchParty: (partyId: string): Promise<WatchPartyState> =>
    request(`/v1/watch/parties/${encodeURIComponent(partyId)}/join`, { method: 'POST', body: '{}' }),
  syncWatchParty: (partyId: string, input: { status: 'PLAYING' | 'PAUSED'; positionMs: number; playbackRate: number; expectedVersion: number }): Promise<WatchPartyState> =>
    request(`/v1/watch/parties/${encodeURIComponent(partyId)}/sync`, { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }) }),
  postWatchChat: (partyId: string, body: string): Promise<WatchPartyChatRecord> =>
    request(`/v1/watch/parties/${encodeURIComponent(partyId)}/chat`, { method: 'POST', body: JSON.stringify({ body, idempotencyKey: idempotencyKey() }) }),
  listWatchChat: (partyId: string, cursor?: string, limit = 30): Promise<Page<WatchPartyChatRecord>> =>
    request(`/v1/watch/parties/${encodeURIComponent(partyId)}/chat${qs({ cursor, limit })}`),
  // Phase 08: Play & Matchmaking
  createGameMatch: (kind: GameKind, mode: GameMode = 'PVP', opponentId?: string): Promise<GameMatchRecord> =>
    request('/v1/games/matches', {
      method: 'POST',
      body: JSON.stringify({ kind, mode, ...(opponentId ? { opponentId } : {}), idempotencyKey: idempotencyKey() }),
    }),
  listGameMatches: (kind?: GameKind, cursor?: string, limit = 20): Promise<Page<GameMatchRecord>> =>
    request(`/v1/games/matches${qs({ kind, cursor, limit })}`),
  getGameMatch: (matchId: string): Promise<GameMatchRecord> =>
    request(`/v1/games/matches/${encodeURIComponent(matchId)}`),
  joinGameMatch: (matchId: string, role: 'PLAYER' | 'SPECTATOR' = 'PLAYER'): Promise<GameMatchRecord> =>
    request(`/v1/games/matches/${encodeURIComponent(matchId)}/join`, {
      method: 'POST',
      body: JSON.stringify({ role, idempotencyKey: idempotencyKey() }),
    }),
  submitGameMove: (matchId: string, action: Record<string, unknown>, expectedTurn?: number): Promise<GameMatchRecord> =>
    request(`/v1/games/matches/${encodeURIComponent(matchId)}/moves`, {
      method: 'POST',
      body: JSON.stringify({ action, ...(expectedTurn !== undefined ? { expectedTurn } : {}), idempotencyKey: idempotencyKey() }),
    }),
  rematchGame: (matchId: string): Promise<GameMatchRecord> =>
    request(`/v1/games/matches/${encodeURIComponent(matchId)}/rematch`, {
      method: 'POST',
      body: JSON.stringify({ idempotencyKey: idempotencyKey() }),
    }),
  gameLeaderboard: (kind: GameKind, cursor?: string, limit = 20): Promise<Page<LeaderboardEntryRecord>> =>
    request(`/v1/games/leaderboards${qs({ kind, cursor, limit })}`),
  joinBlindDateQueue: (input: {
    interests: string[];
    age: number;
    minAge: number;
    maxAge: number;
    blockedUserIds?: string[];
  }): Promise<BlindDateSessionRecord | { queued: true }> =>
    request('/v1/matchmaking/queue', {
      method: 'POST',
      body: JSON.stringify({ ...input, blockedUserIds: input.blockedUserIds ?? [], idempotencyKey: idempotencyKey() }),
    }),
  getBlindDateSession: (sessionId: string): Promise<BlindDateSessionRecord> =>
    request(`/v1/matchmaking/sessions/${encodeURIComponent(sessionId)}`),
  sendBlindDateChat: (sessionId: string, body: string): Promise<BlindDateMessageRecord> =>
    request(`/v1/matchmaking/sessions/${encodeURIComponent(sessionId)}/chat`, {
      method: 'POST',
      body: JSON.stringify({ body, idempotencyKey: idempotencyKey() }),
    }),
  revealBlindDate: (sessionId: string): Promise<BlindDateSessionRecord> =>
    request(`/v1/matchmaking/sessions/${encodeURIComponent(sessionId)}/reveal`, {
      method: 'POST',
      body: JSON.stringify({ idempotencyKey: idempotencyKey() }),
    }),
  skipBlindDate: (sessionId: string): Promise<BlindDateSessionRecord> =>
    request(`/v1/matchmaking/sessions/${encodeURIComponent(sessionId)}/skip`, {
      method: 'POST',
      body: JSON.stringify({ idempotencyKey: idempotencyKey() }),
    }),
  // Phase 09: Communities, Pages, Events & Marketplace
  createCommunity: (input: { slug: string; name: string; description: string; topics: string[]; rules: string[] }): Promise<CommunityRecord> =>
    request('/v1/communities', { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }) }),
  listCommunities: (cursor?: string, limit = 20): Promise<Page<CommunityRecord>> =>
    request(`/v1/communities${qs({ cursor, limit })}`),
  joinCommunity: (communityId: string): Promise<{ communityId: string; userId: string; role: string }> =>
    request(`/v1/communities/${encodeURIComponent(communityId)}/join`, { method: 'POST', body: JSON.stringify({ idempotencyKey: idempotencyKey() }) }),
  createCreatorPage: (input: { slug: string; title: string; category: string }): Promise<CreatorPageRecord> =>
    request('/v1/pages', { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }) }),
  createEvent: (input: { communityId?: string; title: string; startsAtIso: string; timezone: string; location: string }): Promise<CommunityEventRecord> =>
    request('/v1/events', { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }) }),
  listEvents: (cursor?: string, limit = 20): Promise<Page<CommunityEventRecord>> =>
    request(`/v1/events${qs({ cursor, limit })}`),
  rsvpEvent: (eventId: string, status: 'GOING' | 'MAYBE' | 'NOT_GOING'): Promise<{ eventId: string; userId: string; status: string }> =>
    request(`/v1/events/${encodeURIComponent(eventId)}/rsvp`, { method: 'POST', body: JSON.stringify({ status, idempotencyKey: idempotencyKey() }) }),
  createListing: (input: { title: string; priceCents: number; currency: string; location: string }): Promise<MarketplaceListingRecord> =>
    request('/v1/marketplace/listings', { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }) }),
  listListings: (cursor?: string, limit = 20): Promise<Page<MarketplaceListingRecord>> =>
    request(`/v1/marketplace/listings${qs({ cursor, limit })}`),
  // Phase 10: Creator Studio & Recommendations
  recommendations: (surface: 'HOME' | 'EXPLORE' | 'REELS' = 'EXPLORE', experimentKey = 'feed_rank_v1', cursor?: string, limit = 20): Promise<Page<RankedRecommendationRecord>> =>
    request(`/v1/recommendations${qs({ surface, experimentKey, cursor, limit })}`),
  upsertCreatorBio: (headline: string, links: BioLinkRecord[]): Promise<BioProfileRecord> =>
    request('/v1/creator/bio', { method: 'POST', body: JSON.stringify({ headline, links, idempotencyKey: idempotencyKey() }) }),
  creatorInsights: (): Promise<CreatorInsightsRecord> => request('/v1/creator/insights'),
  sendCreatorTip: (creatorId: string, amountCents: number, note?: string): Promise<{ id: string; testMode: boolean }> =>
    request('/v1/creator/tips', { method: 'POST', body: JSON.stringify({ creatorId, amountCents, currency: 'USD', ...(note ? { note } : {}), testMode: true, idempotencyKey: idempotencyKey() }) }),
  // Phase 11: Trust, Privacy & Data Rights
  reportContent: (input: {
    targetType: 'USER' | 'POST' | 'COMMENT' | 'MESSAGE' | 'COMMUNITY';
    targetId: string;
    category: SafetyReportCategory;
    details: string;
  }): Promise<{ id: string }> =>
    request('/v1/trust/reports', {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }),
    }),
  privacySettings: (): Promise<{ ageYears: number; isTeen: boolean; privateAccount: boolean; allowStrangerDms: boolean; watchInvitePolicy?: 'EVERYONE' | 'FOLLOWING' | 'NOBODY' }> =>
    request('/v1/privacy/settings'),
  updatePrivacySettings: (input: { ageYears: number; privateAccount?: boolean; allowStrangerDms?: boolean; watchInvitePolicy?: 'EVERYONE' | 'FOLLOWING' | 'NOBODY' }): Promise<{ ageYears: number; isTeen: boolean; privateAccount: boolean; allowStrangerDms: boolean; watchInvitePolicy?: 'EVERYONE' | 'FOLLOWING' | 'NOBODY' }> =>
    request('/v1/privacy/settings', { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }) }),
  requestDataExport: (): Promise<{ id: string; status: string }> =>
    request('/v1/privacy/export', { method: 'POST', body: JSON.stringify({ idempotencyKey: idempotencyKey() }) }),
  requestAccountDeletion: (): Promise<{ id: string; status: string }> =>
    request('/v1/privacy/delete-account', { method: 'POST', body: JSON.stringify({ confirmPhrase: 'DELETE', idempotencyKey: idempotencyKey() }) }),
  // Instagram-style Direct Messages, Calls & Privacy Controls
  dmConversations: (folder: DmFolder, cursor?: string, limit = 20): Promise<DmFolderPage> =>
    request(`/v1/conversations${qs({ folder, cursor, limit })}`),
  dmConversationDetail: (conversationId: string): Promise<DmConversationDetail> =>
    request(`/v1/conversations/${encodeURIComponent(conversationId)}`),
  dmMessages: (conversationId: string, cursor?: string, limit = 30): Promise<Page<DmMessageView>> =>
    request(`/v1/conversations/${encodeURIComponent(conversationId)}/messages${qs({ cursor, limit })}`),
  dmSendDirect: (input: {
    recipientId: string;
    type: DmMessageType;
    text?: string;
    mediaUrls?: DmMediaAttachment[];
    mediaMeta?: Record<string, unknown>;
    sharedPostId?: string;
    replyToMessageId?: string;
  }): Promise<DmMessageView> =>
    request('/v1/conversations/direct', {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }),
    }),
  dmSendMessage: (
    conversationId: string,
    input: {
      type: DmMessageType;
      text?: string;
      mediaUrls?: DmMediaAttachment[];
      mediaMeta?: Record<string, unknown>;
      sharedPostId?: string;
      replyToMessageId?: string;
    },
  ): Promise<DmMessageView> =>
    request(`/v1/conversations/${encodeURIComponent(conversationId)}/messages`, {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }),
    }),
  dmMarkRead: (conversationId: string): Promise<{ readAt: string; seenEmitted: boolean }> =>
    request(`/v1/conversations/${encodeURIComponent(conversationId)}/read`, { method: 'POST', body: '{}' }),
  dmMarkUnread: (conversationId: string): Promise<void> =>
    request(`/v1/conversations/${encodeURIComponent(conversationId)}/unread`, { method: 'POST', body: '{}' }),
  dmAcceptRequest: (conversationId: string): Promise<{ accepted: true; systemMessage: DmMessageView }> =>
    request(`/v1/conversations/${encodeURIComponent(conversationId)}/accept`, { method: 'POST', body: '{}' }),
  dmDeleteConversation: (conversationId: string): Promise<{ declined: boolean }> =>
    request(`/v1/conversations/${encodeURIComponent(conversationId)}`, { method: 'DELETE' }),
  dmSharedMedia: (conversationId: string, cursor?: string, limit = 24): Promise<Page<DmSharedMediaEntry>> =>
    request(`/v1/conversations/${encodeURIComponent(conversationId)}/media${qs({ cursor, limit })}`),
  dmUnsendMessage: (messageId: string): Promise<{ id: string; conversationId: string; unsentAt: string }> =>
    request(`/v1/messages/${encodeURIComponent(messageId)}/unsend`, { method: 'POST', body: '{}' }),
  dmReactMessage: (messageId: string, emoji: string): Promise<{ messageId: string; reactions: DmReactionEntry[] }> =>
    request(`/v1/messages/${encodeURIComponent(messageId)}/react`, {
      method: 'POST',
      body: JSON.stringify({ emoji, idempotencyKey: idempotencyKey() }),
    }),
  dmInitUpload: (input: {
    filename: string;
    contentType: string;
    contentLength: number;
    durationMs?: number;
  }): Promise<DmUploadInitResult> =>
    request('/v1/messages/upload', {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }),
    }),
  dmSearchGifs: (q: string, limit = 18, signal?: AbortSignal): Promise<{ items: DmGifItem[]; configured: boolean }> =>
    request(`/v1/gifs/search${qs({ q, limit })}`, signal ? { signal } : {}),
  dmBlockUser: (userId: string): Promise<void> =>
    request(`/v1/users/${encodeURIComponent(userId)}/block`, { method: 'POST', body: '{}' }),
  dmUnblockUser: (userId: string): Promise<void> =>
    request(`/v1/users/${encodeURIComponent(userId)}/block`, { method: 'DELETE' }),
  dmBlockedUsers: (cursor?: string, limit = 25): Promise<Page<DmBlockedUserItem>> =>
    request(`/v1/users/blocked${qs({ cursor, limit })}`),
  dmReportUser: (input: {
    targetUserId: string;
    conversationId?: string;
    reason: DmReportReason;
    details?: string;
  }): Promise<{ id: string }> =>
    request('/v1/reports', {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: idempotencyKey() }),
    }),
  getActivityStatus: (): Promise<{ showActivityStatus: boolean; lastActiveAt: string | null }> =>
    request('/v1/me/activity-status'),
  setActivityStatus: (showActivityStatus: boolean): Promise<{ showActivityStatus: boolean }> =>
    request('/v1/me/activity-status', {
      method: 'POST',
      body: JSON.stringify({ showActivityStatus }),
    }),
  getCallSignals: (callId: string, after?: string): Promise<{ items: CallSignalRecord[] }> =>
    request(`/v1/calls/${encodeURIComponent(callId)}/signals${qs({ after })}`),
};
