import type { CursorPage } from '@genx/cursor';
import type { RankedRecommendation } from './ranker.js';

export type BioLink = { label: string; url: string };
export type BioProfileView = {
  userId: string;
  headline: string;
  links: BioLink[];
  updatedAt: string;
};

export type CreatorInsightsView = {
  userId: string;
  subscribersCount: number;
  tipsCount: number;
  totalTipsCents: number;
  bioLinksCount: number;
};

export type SubscriptionView = {
  id: string;
  subscriberId: string;
  creatorId: string;
  tier: 'SUPPORTER' | 'PRO';
  testMode: boolean;
  createdAt: string;
};

export type TipView = {
  id: string;
  senderId: string;
  creatorId: string;
  amountCents: number;
  currency: string;
  note: string | null;
  testMode: boolean;
  createdAt: string;
};

export type RecommendationRepository = {
  isReady(): Promise<boolean>;
  recommend(
    userId: string,
    surface: 'HOME' | 'EXPLORE' | 'REELS',
    experimentKey: string,
    cursor: string | undefined,
    limit: number,
  ): Promise<CursorPage<RankedRecommendation>>;
  upsertBio(userId: string, input: { headline: string; links: BioLink[]; idempotencyKey: string }): Promise<BioProfileView>;
  getBio(userId: string): Promise<BioProfileView>;
  getInsights(userId: string): Promise<CreatorInsightsView>;
  subscribe(userId: string, input: { creatorId: string; tier: 'SUPPORTER' | 'PRO'; testMode: true; idempotencyKey: string }): Promise<SubscriptionView>;
  sendTip(userId: string, input: { creatorId: string; amountCents: number; currency: string; note?: string | undefined; testMode: true; idempotencyKey: string }): Promise<TipView>;
};
