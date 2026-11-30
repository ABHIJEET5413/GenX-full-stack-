import type { OnlineGameKey, PlayLeaderboardGameKey, PlayTier } from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import { computePlayTier, getIsoWeekKey, getNextWeeklyResetIso, getPreviousIsoWeekKey } from './play-week.js';

export interface PlayStandingView {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bestScore: number;
  totalScore: number;
  totalCoins: number;
  runsCount: number;
  tier: PlayTier;
}

export interface PlayLeaderboardPage {
  weekKey: string;
  gameKey: PlayLeaderboardGameKey;
  nextResetAt: string;
  items: PlayStandingView[];
  nextCursor?: string | undefined;
  myStanding: PlayStandingView | null;
  lastWeekChampions: PlayStandingView[];
}

export interface PlayHubGameStat {
  bestScore: number;
  rank: number | null;
  runsCount: number;
  tier: PlayTier;
}

const ONLINE_GAME_KEYS: OnlineGameKey[] = ['NEON_RAIL_RUSH', 'APEX_TOWER_3D', 'VOID_STRIKERS', 'PRISM_BREAKER'];

const encodeStandingCursor = (bestScore: number, userId: string): string =>
  Buffer.from(JSON.stringify({ bestScore, userId }), 'utf8').toString('base64url');

const decodeStandingCursor = (cursor: string): { bestScore: number; userId: string } => {
  const parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as {
    bestScore?: unknown;
    userId?: unknown;
  };
  if (typeof parsed.bestScore !== 'number' || typeof parsed.userId !== 'string') {
    throw new Error('Invalid leaderboard cursor');
  }
  return { bestScore: parsed.bestScore, userId: parsed.userId };
};

export async function queryPlayLeaderboard(
  prisma: PrismaClient,
  userId: string,
  gameKey: PlayLeaderboardGameKey,
  requestedWeek?: string,
  cursor?: string,
  limit = 20,
): Promise<PlayLeaderboardPage> {
  const weekKey = requestedWeek ?? getIsoWeekKey();
  const prevWeek = getPreviousIsoWeekKey();
  const decoded = cursor ? decodeStandingCursor(cursor) : undefined;
  const rows = await prisma.playWeeklyStanding.findMany({
    where: {
      weekKey,
      gameKey,
      ...(decoded
        ? {
            OR: [
              { bestScore: { lt: decoded.bestScore } },
              { bestScore: decoded.bestScore, userId: { gt: decoded.userId } },
            ],
          }
        : {}),
    },
    orderBy: [{ bestScore: 'desc' }, { userId: 'asc' }],
    take: limit + 1,
  });
  const hasMore = rows.length > limit;
  const slice = rows.slice(0, limit);
  const baseRankOffset = decoded
    ? await prisma.playWeeklyStanding.count({
        where: {
          weekKey,
          gameKey,
          OR: [
            { bestScore: { gt: decoded.bestScore } },
            { bestScore: decoded.bestScore, userId: { lte: decoded.userId } },
          ],
        },
      })
    : 0;

  const mapStanding = (r: (typeof slice)[number], rank: number): PlayStandingView => ({
    rank,
    userId: r.userId,
    username: r.username || `player_${r.userId.slice(0, 6)}`,
    displayName: r.displayName || r.username || `Player ${r.userId.slice(0, 6)}`,
    avatarUrl: r.avatarUrl ?? null,
    bestScore: r.bestScore,
    totalScore: r.totalScore,
    totalCoins: r.totalCoins,
    runsCount: r.runsCount,
    tier: computePlayTier(r.bestScore),
  });

  const items = slice.map((r, idx) => mapStanding(r, baseRankOffset + idx + 1));
  const myRow = await prisma.playWeeklyStanding.findUnique({
    where: { weekKey_gameKey_userId: { weekKey, gameKey, userId } },
  });
  let myStanding: PlayStandingView | null = null;
  if (myRow) {
    const above = await prisma.playWeeklyStanding.count({
      where: { weekKey, gameKey, bestScore: { gt: myRow.bestScore } },
    });
    myStanding = mapStanding(myRow, above + 1);
  }

  const prevChampsRaw = await prisma.playWeeklyStanding.findMany({
    where: { weekKey: prevWeek, gameKey },
    orderBy: [{ bestScore: 'desc' }, { userId: 'asc' }],
    take: 3,
  });
  const lastWeekChampions = prevChampsRaw.map((r, idx) => mapStanding(r, idx + 1));
  const lastItem = slice[slice.length - 1];

  return {
    weekKey,
    gameKey,
    nextResetAt: getNextWeeklyResetIso(),
    items,
    ...(hasMore && lastItem ? { nextCursor: encodeStandingCursor(lastItem.bestScore, lastItem.userId) } : {}),
    myStanding,
    lastWeekChampions,
  };
}

export async function queryMyPlayHubStats(
  prisma: PrismaClient,
  userId: string,
): Promise<{ weekKey: string; nextResetAt: string; myStatsByGame: Record<string, PlayHubGameStat> }> {
  const weekKey = getIsoWeekKey();
  const myRows = await prisma.playWeeklyStanding.findMany({
    where: { weekKey, userId, gameKey: { in: ONLINE_GAME_KEYS } },
  });
  const myStatsByGame: Record<string, PlayHubGameStat> = {};
  for (const r of myRows) {
    const higher = await prisma.playWeeklyStanding.count({
      where: { weekKey, gameKey: r.gameKey, bestScore: { gt: r.bestScore } },
    });
    myStatsByGame[r.gameKey] = {
      bestScore: r.bestScore,
      rank: higher + 1,
      runsCount: r.runsCount,
      tier: computePlayTier(r.bestScore),
    };
  }
  return { weekKey, nextResetAt: getNextWeeklyResetIso(), myStatsByGame };
}
