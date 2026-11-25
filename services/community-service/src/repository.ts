import type { CursorPage } from '@genx/cursor';
import type { CommunityRole } from './policy.js';

export type CommunityView = {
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

export type ModerationItemView = {
  id: string;
  communityId: string;
  reporterId: string;
  targetType: 'POST' | 'COMMENT' | 'USER';
  targetId: string;
  reason: string;
  status: 'OPEN' | 'APPROVED' | 'REMOVED' | 'DISMISSED';
  resolvedBy: string | null;
  note: string | null;
  createdAt: string;
};

export type CreatorPageView = {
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

export type CommunityEventView = {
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

export type MarketplaceListingView = {
  id: string;
  sellerId: string;
  title: string;
  priceCents: number;
  currency: string;
  location: string;
  status: string;
  createdAt: string;
};

export class CommunityNotFoundError extends Error {
  constructor(message = 'Resource not found') { super(message); this.name = 'CommunityNotFoundError'; }
}

export class CommunityPermissionError extends Error {
  constructor(message = 'Insufficient role permissions') { super(message); this.name = 'CommunityPermissionError'; }
}

export class InvalidTimeZoneError extends Error {
  constructor() { super('Invalid IANA timezone identifier'); this.name = 'InvalidTimeZoneError'; }
}

export type CommunityRepository = {
  isReady(): Promise<boolean>;
  createCommunity(userId: string, input: { slug: string; name: string; description: string; topics: string[]; rules: string[]; idempotencyKey: string }): Promise<CommunityView>;
  listCommunities(cursor: string | undefined, limit: number): Promise<CursorPage<CommunityView>>;
  joinCommunity(userId: string, communityId: string, idempotencyKey: string): Promise<{ communityId: string; userId: string; role: CommunityRole }>;
  updateMemberRole(actorId: string, communityId: string, memberId: string, role: CommunityRole, idempotencyKey: string): Promise<{ communityId: string; userId: string; role: CommunityRole }>;
  createModerationItem(userId: string, communityId: string, input: { targetType: 'POST' | 'COMMENT' | 'USER'; targetId: string; reason: string; idempotencyKey: string }): Promise<ModerationItemView>;
  listModerationQueue(actorId: string, communityId: string, cursor: string | undefined, limit: number): Promise<CursorPage<ModerationItemView>>;
  resolveModerationItem(actorId: string, communityId: string, itemId: string, input: { decision: 'APPROVED' | 'REMOVED' | 'DISMISSED'; note?: string | undefined; idempotencyKey: string }): Promise<ModerationItemView>;
  createCreatorPage(userId: string, input: { slug: string; title: string; category: string; idempotencyKey: string }): Promise<CreatorPageView>;
  recordPageInsight(actorId: string, pageId: string, input: { metric: 'VIEW' | 'FOLLOW' | 'CLICK'; count: number; idempotencyKey: string }): Promise<CreatorPageView>;
  createEvent(userId: string, input: { communityId?: string | undefined; title: string; startsAtIso: string; timezone: string; location: string; idempotencyKey: string }): Promise<CommunityEventView>;
  listEvents(cursor: string | undefined, limit: number): Promise<CursorPage<CommunityEventView>>;
  rsvpEvent(userId: string, eventId: string, status: 'GOING' | 'MAYBE' | 'NOT_GOING', idempotencyKey: string): Promise<{ eventId: string; userId: string; status: string }>;
  createListing(userId: string, input: { title: string; priceCents: number; currency: string; location: string; idempotencyKey: string }): Promise<MarketplaceListingView>;
  listListings(cursor: string | undefined, limit: number): Promise<CursorPage<MarketplaceListingView>>;
};
