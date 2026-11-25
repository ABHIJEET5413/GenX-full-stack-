export type ExperimentVariant = 'control' | 'freshness_boost' | 'diversity_rerank';

export type RankInputItem = {
  id: string;
  authorId: string;
  title: string;
  tags: string[];
  engagement: number;
  ageHours: number;
};

export type RankedRecommendation = RankInputItem & {
  score: number;
  variant: ExperimentVariant;
  fallbackUsed: boolean;
  reasons: string[];
};

const hashString = (input: string): number => {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** Deterministically assigns a stable experiment bucket per user + experiment key. */
export const assignExperimentVariant = (
  userId: string,
  experimentKey: string,
  rerankEnabled = true,
): ExperimentVariant => {
  if (!rerankEnabled) return 'control';
  const bucket = hashString(`${userId}:${experimentKey}`) % 100;
  if (bucket < 50) return 'control';
  if (bucket < 80) return 'freshness_boost';
  return 'diversity_rerank';
};

/** Deterministic, explainable ranking with cold-start fallback when userTopics is empty. */
export const rankCandidates = (
  items: readonly RankInputItem[],
  opts: {
    userId: string;
    experimentKey: string;
    userTopics?: readonly string[];
    rerankEnabled?: boolean;
  },
): RankedRecommendation[] => {
  const variant = assignExperimentVariant(opts.userId, opts.experimentKey, opts.rerankEnabled ?? true);
  const topicSet = new Set((opts.userTopics ?? []).map((t) => t.toLowerCase()));
  const fallbackUsed = topicSet.size === 0;

  const scored = items.map((item) => {
    const safeEng = Number.isFinite(item.engagement) ? Math.max(0, item.engagement) : 0;
    const safeAge = Number.isFinite(item.ageHours) ? Math.max(0, item.ageHours) : 0;
    const decayRate = variant === 'freshness_boost' ? 1.35 : 1.0;
    const recencyScore = 1 / (1 + safeAge * 0.1 * decayRate);
    const engagementScore = Math.log1p(safeEng);
    const topicHits = item.tags.filter((t) => topicSet.has(t.toLowerCase())).length;
    const affinityBoost = topicHits * 0.75;

    const reasons: string[] = [];
    if (fallbackUsed) reasons.push('fallback_trending');
    if (topicHits > 0) reasons.push(`topic_match:${topicHits}`);
    if (recencyScore > 0.5) reasons.push('fresh_content');
    if (engagementScore > 1) reasons.push('high_engagement');
    if (reasons.length === 0) reasons.push('baseline_relevance');

    const rawScore = Number((engagementScore + recencyScore + affinityBoost).toFixed(6));
    return {
      ...item,
      score: rawScore,
      variant,
      fallbackUsed,
      reasons,
    };
  });

  scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.id.localeCompare(b.id)));
  if (variant === 'diversity_rerank' && scored.length > 2) {
    // Simple author diversity pass: avoid back-to-back identical authors when alternatives exist
    const reranked: RankedRecommendation[] = [];
    const remaining = [...scored];
    while (remaining.length > 0) {
      const prevAuthor = reranked[reranked.length - 1]?.authorId;
      const pickIdx = remaining.findIndex((r) => r.authorId !== prevAuthor);
      const chosen = remaining.splice(pickIdx >= 0 ? pickIdx : 0, 1)[0]!;
      reranked.push(chosen);
    }
    return reranked;
  }
  return scored;
};
