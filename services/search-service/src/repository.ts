export type SearchDocType = 'USER' | 'POST' | 'REEL' | 'HASHTAG';
export type SearchQueryType = 'ALL' | 'USERS' | 'HASHTAGS' | 'POSTS';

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

export type SearchPage = { items: SearchDoc[]; nextCursor?: string };

export interface SearchRepository {
  autocomplete(query: string, type: SearchQueryType, limit: number): Promise<SearchDoc[]>;
  search(query: string, type: SearchQueryType, cursor: string | undefined, limit: number): Promise<SearchPage>;
  upsert(doc: UpsertSearchDoc): Promise<{ lagMs: number }>;
  recordEventLag(eventId: string, lagMs: number): Promise<boolean>;
  latestLagMs(): number;
  isReady(): Promise<boolean>;
}

export class UnavailableSearchRepository implements SearchRepository {
  async autocomplete(): Promise<SearchDoc[]> { throw new Error('SEARCH_PERSISTENCE_UNAVAILABLE'); }
  async search(): Promise<SearchPage> { throw new Error('SEARCH_PERSISTENCE_UNAVAILABLE'); }
  async upsert(): Promise<{ lagMs: number }> { throw new Error('SEARCH_PERSISTENCE_UNAVAILABLE'); }
  async recordEventLag(): Promise<boolean> { throw new Error('SEARCH_PERSISTENCE_UNAVAILABLE'); }
  latestLagMs(): number { return 0; }
  async isReady(): Promise<boolean> { return false; }
}
