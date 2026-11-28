import { z } from 'zod';

export const PROFILE_USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

const optionalHttpsUrl = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
  z
    .string()
    .trim()
    .max(200, 'Website must be at most 200 characters')
    .refine((value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' && parsed.hostname.includes('.');
      } catch {
        return false;
      }
    }, 'Website must be a valid https:// URL')
    .nullable()
    .optional(),
);

const optionalBio = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
  z
    .string()
    .max(150, 'Bio must be at most 150 characters')
    .refine(
      (value) => value.split(/\r?\n/).length <= 4,
      'Bio can have at most 4 lines',
    )
    .nullable()
    .optional(),
);

export const profileUsernameParamSchema = z
  .object({
    username: z.string().trim().min(1).max(64),
  })
  .strict();

export const usernameAvailabilityQuerySchema = z
  .object({
    u: z.string().trim().max(64).default(''),
  })
  .strict();

export const userDirectoryListQuerySchema = z
  .object({
    cursor: z.string().min(1).max(256).optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    q: z.string().trim().max(64).optional(),
  })
  .strict();

export const profileFeedGridQuerySchema = z
  .object({
    cursor: z.string().min(1).max(256).optional(),
    limit: z.coerce.number().int().min(1).max(36).default(18),
  })
  .strict();

export const patchMyProfileSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(50, 'Name must be at most 50 characters'),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        PROFILE_USERNAME_REGEX,
        'Username must be 3-20 characters using letters, numbers, or underscores',
      ),
    bio: optionalBio,
    website: optionalHttpsUrl,
  })
  .strict();

export type PatchMyProfileInput = z.infer<typeof patchMyProfileSchema>;

export type ViewerRelationshipState =
  | 'NONE'
  | 'FOLLOWING'
  | 'REQUESTED'
  | 'FOLLOWS_YOU'
  | 'MUTUAL';

export interface FollowActionResult {
  state: 'NONE' | 'FOLLOWING' | 'REQUESTED' | 'FOLLOWS_YOU';
  status: 'NONE' | 'FOLLOWING' | 'PENDING';
  targetIsPrivate: boolean;
  followsMe: boolean;
  followRequestId?: string | null;
  viewerRelationship: ViewerRelationshipState;
}

export interface ProfileV2View {
  userId: string;
  username: string;
  name: string;
  bio: string | null;
  website: string | null;
  avatarUrl: string | null;
  avatarSmallUrl: string | null;
  avatarVersion: number;
  isPrivate: boolean;
  targetIsPrivate?: boolean;
  isOwnProfile: boolean;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  followStatus: 'NONE' | 'FOLLOWING' | 'PENDING';
  relationshipState?: ViewerRelationshipState;
  followsMe: boolean;
  isCloseFriend: boolean;
  isMuted: boolean;
  isRestricted: boolean;
  isBlocked: boolean;
  canViewPosts: boolean;
  activeStoryId: string | null;
}

export interface MyProfileEditView {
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
  presenceVisibility: 'EVERYONE' | 'FOLLOWERS' | 'NOBODY';
  usernameChangesRemaining: number;
  nextUsernameChangeAt: string | null;
}

export interface ProfileUserListItem {
  userId: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  avatarSmallUrl: string | null;
  followStatus: 'NONE' | 'FOLLOWING' | 'PENDING';
  followsMe: boolean;
  isPrivate?: boolean;
  targetIsPrivate?: boolean;
  relationshipState?: ViewerRelationshipState;
  isOwnUser: boolean;
}

export interface ProfileGridMediaItem {
  url?: string;
  contentType: string;
  altText: string | null;
}

export interface ProfileGridPostItem {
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
}
