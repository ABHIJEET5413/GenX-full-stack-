export type SearchDocType = 'USER' | 'POST' | 'REEL' | 'HASHTAG';
export type SearchQueryType = 'ALL' | 'USERS' | 'HASHTAGS' | 'POSTS';

export type SearchViewerContext = {
  viewerId?: string | undefined;
  isAnonymous?: boolean | undefined;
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

export type SearchDoc = {
  id: string;
  entityId: string;
  type: SearchDocType;
  title: string;
  subtitle: string | null;
  tags: string[];
  score: number;
  createdAt: Date;
};

export type UpsertSearchDoc = {
  entityId: string;
  type: SearchDocType;
  title: string;
  subtitle?: string | undefined;
  tags?: string[] | undefined;
  score?: number | undefined;
  sourceCreatedAt?: Date | undefined;
};

export type SearchAutocompleteResult = {
  query: string;
  users: SearchUserResult[];
  hashtags: SearchHashtagResult[];
  items: SearchDoc[];
};

export type SearchPage = {
  query?: string;
  type?: SearchQueryType;
  users?: SearchUserResult[];
  hashtags?: SearchHashtagResult[];
  posts?: SearchPostResult[];
  items: SearchDoc[];
  nextCursor?: string | null | undefined;
  message?: string | undefined;
};

export interface SearchRepository {
  autocomplete(query: string, type: SearchQueryType, limit: number, viewer?: SearchViewerContext): Promise<SearchDoc[]>;
  autocompleteDetailed?(
    query: string,
    type: SearchQueryType,
    limit: number,
    viewer?: SearchViewerContext,
  ): Promise<SearchAutocompleteResult>;
  search(
    query: string,
    type: SearchQueryType,
    cursor: string | undefined,
    limit: number,
    viewer?: SearchViewerContext,
  ): Promise<SearchPage>;
  upsert(doc: UpsertSearchDoc): Promise<{ lagMs: number }>;
  recordEventLag(eventId: string, lagMs: number): Promise<boolean>;
  latestLagMs(): number;
  isReady(): Promise<boolean>;
}

export class UnavailableSearchRepository implements SearchRepository {
  async autocomplete(): Promise<SearchDoc[]> { throw new Error('SEARCH_PERSISTENCE_UNAVAILABLE'); }
  async autocompleteDetailed(): Promise<SearchAutocompleteResult> { throw new Error('SEARCH_PERSISTENCE_UNAVAILABLE'); }
  async search(): Promise<SearchPage> { throw new Error('SEARCH_PERSISTENCE_UNAVAILABLE'); }
  async upsert(): Promise<{ lagMs: number }> { throw new Error('SEARCH_PERSISTENCE_UNAVAILABLE'); }
  async recordEventLag(): Promise<boolean> { throw new Error('SEARCH_PERSISTENCE_UNAVAILABLE'); }
  latestLagMs(): number { return 0; }
  async isReady(): Promise<boolean> { return false; }
}
