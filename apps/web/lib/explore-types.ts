import type { MediaAttachment } from './social-types';

export type ExploreTrendingType = 'all' | 'photos' | 'videos';
export type ExploreTrendingWindow = 'day' | 'week';

export type ExploreTrendingItem = {
  id: string;
  authorId?: string;
  caption: string | null;
  createdAt: string;
  mediaType: 'IMAGE' | 'VIDEO' | 'TEXT';
  thumbnailUrl: string | null;
  isMulti: boolean;
  likeCount: number;
  commentCount: number;
  saveCount: number;
  score: number;
  media: MediaAttachment[];
};

export type NearbyUserItem = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  mutualCount: number;
  distanceLabel: 'Within 5 km' | 'Within 25 km';
  verifiedBadge: boolean;
  isFollowing: boolean;
};

export type NearbySuggestionsResponse = {
  items: NearbyUserItem[];
  under18: boolean;
  hasLocation: boolean;
  showNearby: boolean;
};

export type LocationStatusResponse = {
  showNearby: boolean;
  hasLocation: boolean;
  locationUpdatedAt: string | null;
  isUnder18: boolean;
};
