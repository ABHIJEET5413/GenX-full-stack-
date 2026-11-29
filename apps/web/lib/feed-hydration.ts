'use client';

import { isRawIdLike } from './feed-format';
import { socialApi } from './social-api';
import type { CommentRecord, FeedPost, PostDetail, ProfileV2View } from './social-types';

const profilePromiseCache = new Map<string, Promise<ProfileV2View | null>>();

export function fetchCachedAuthorProfile(userIdOrUsername: string): Promise<ProfileV2View | null> {
  const key = userIdOrUsername.trim();
  if (!key) return Promise.resolve(null);
  const existing = profilePromiseCache.get(key);
  if (existing) return existing;
  const req = socialApi
    .profileByUsername(key)
    .then((profile) => {
      if (profile.userId) profilePromiseCache.set(profile.userId, Promise.resolve(profile));
      if (profile.username) profilePromiseCache.set(profile.username.toLowerCase(), Promise.resolve(profile));
      return profile;
    })
    .catch(() => {
      profilePromiseCache.delete(key);
      return null;
    });
  profilePromiseCache.set(key, req);
  return req;
}

export interface HydratedComment extends CommentRecord {
  resolvedUsername: string;
}

export interface HydratedPostExtras {
  detail: PostDetail | null;
  comments: HydratedComment[];
  authorProfile: ProfileV2View | null;
}

export async function resolveCommentsWithAuthors(
  comments: CommentRecord[],
  isAnonymous: boolean,
): Promise<HydratedComment[]> {
  if (comments.length === 0) return [];
  if (isAnonymous) {
    return comments.map((c) => ({
      ...c,
      resolvedUsername: c.authorUsername && !isRawIdLike(c.authorUsername)
        ? c.authorUsername
        : c.authorName && !isRawIdLike(c.authorName)
          ? c.authorName
          : 'GenX user',
    }));
  }
  const profiles = await Promise.all(
    comments.map((c) =>
      c.authorUsername && !isRawIdLike(c.authorUsername)
        ? Promise.resolve(null)
        : fetchCachedAuthorProfile(c.authorId),
    ),
  );
  return comments.map((c, idx) => {
    const prof = profiles[idx];
    const resolvedUsername =
      (c.authorUsername && !isRawIdLike(c.authorUsername) ? c.authorUsername : '') ||
      prof?.username ||
      (c.authorName && !isRawIdLike(c.authorName) ? c.authorName : '') ||
      prof?.name ||
      'GenX user';
    return { ...c, resolvedUsername };
  });
}

export async function hydrateFeedPostExtras(
  post: FeedPost,
  isAnonymous: boolean,
): Promise<HydratedPostExtras> {
  const hasCountsAndState =
    typeof post.likeCount === 'number' && typeof post.isLikedByMe === 'boolean';
  const hasAuthorHandle = Boolean(post.author?.username && !isRawIdLike(post.author.username));
  const shouldFetchComments =
    !isAnonymous && (post.commentCount === undefined || post.commentCount > 0);

  const [detail, commentsPage, authorProfile] = await Promise.all([
    hasCountsAndState ? Promise.resolve(null) : socialApi.getPost(post.id).catch(() => null),
    shouldFetchComments
      ? socialApi.getComments(post.id, undefined, undefined, 2).catch(() => ({ items: [] as CommentRecord[] }))
      : Promise.resolve({ items: [] as CommentRecord[] }),
    !isAnonymous && !hasAuthorHandle && post.authorId
      ? fetchCachedAuthorProfile(post.authorId)
      : Promise.resolve(null),
  ]);
  const comments = await resolveCommentsWithAuthors(commentsPage.items.slice(0, 2), isAnonymous);
  return { detail, comments, authorProfile };
}

const seenStorageKey = (viewerId?: string | null): string =>
  `genx:seen-stories:${viewerId || 'anon'}`;

export function loadSeenStoryIds(viewerId?: string | null): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(seenStorageKey(viewerId));
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? new Set(parsed.filter((v): v is string => typeof v === 'string'))
      : new Set();
  } catch {
    return new Set();
  }
}

export function recordSeenStoryId(viewerId: string | null | undefined, storyId: string): void {
  if (typeof window === 'undefined' || !storyId) return;
  try {
    const current = loadSeenStoryIds(viewerId);
    current.add(storyId);
    const trimmed = [...current].slice(-200);
    window.localStorage.setItem(seenStorageKey(viewerId), JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}
