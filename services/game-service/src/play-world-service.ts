import crypto from 'node:crypto';
import type { PlayGameKey, PlayTier } from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import {
  createPlayRoom,
  joinPlayRoomByCode,
  listPendingPlayInvites,
  matchmakePlayRoom,
  PlayNotFoundError,
  respondPlayInvite,
  type PlayInviteView,
  type PlayRoomView,
} from './play-rooms-service.js';
import {
  computePlayTier,
  getIsoWeekKey,
  getNextWeeklyResetIso,
  getPreviousIsoWeekKey,
  validateRunIntegrity,
} from './play-week.js';

export { PlayNotFoundError, type PlayInviteView, type PlayRoomView };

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
  gameKey: 'OVERALL' | 'NEON_RAIL_RUSH';
  nextResetAt: string;
  items: PlayStandingView[];
  nextCursor?: string | undefined;
  myStanding: PlayStandingView | null;
  lastWeekChampions: PlayStandingView[];
}

export interface PlayRunFinishResult {
  runId: string;
  weekKey: string;
  score: number;
  coins: number;
  distance: number;
  maxMultiplier: number;
  personalBest: number;
  isNewBest: boolean;
  weeklyRank: number;
  tier: PlayTier;
  nextResetAt: string;
}

export class PlayIntegrityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PlayIntegrityError';
  }
}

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

export interface PlayWorldRepository {
  startRun(userId: string, gameKey: 'NEON_RAIL_RUSH'): Promise<{ runId: string; weekKey: string; startedAt: string }>;
  finishRun(
    userId: string,
    input: {
      runId: string;
      gameKey: 'NEON_RAIL_RUSH';
      score: number;
      coins: number;
      distance: number;
      maxMultiplier: number;
      durationMs: number;
      idempotencyKey: string;
      username?: string | undefined;
      displayName?: string | undefined;
      avatarUrl?: string | null | undefined;
    },
  ): Promise<PlayRunFinishResult>;
  getLeaderboard(
    userId: string,
    gameKey: 'OVERALL' | 'NEON_RAIL_RUSH',
    weekKey?: string,
    cursor?: string,
    limit?: number,
  ): Promise<PlayLeaderboardPage>;
  createRoom(
    userId: string,
    input: {
      realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
      gameKey: PlayGameKey;
      inviteeUserId?: string | undefined;
      fromUsername?: string | undefined;
    },
  ): Promise<{ room: PlayRoomView; inviteId?: string | undefined }>;
  joinRoomByCode(userId: string, code: string): Promise<PlayRoomView>;
  listPendingInvites(userId: string): Promise<PlayInviteView[]>;
  respondInvite(
    userId: string,
    inviteId: string,
    action: 'ACCEPT' | 'DECLINE',
  ): Promise<{ status: string; room?: PlayRoomView | undefined }>;
  matchmake(
    userId: string,
    realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW',
    gameKey: PlayGameKey,
  ): Promise<{ matched: boolean; room: PlayRoomView }>;
}

export class PrismaPlayWorldRepository implements PlayWorldRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async startRun(userId: string, gameKey: 'NEON_RAIL_RUSH') {
    const weekKey = getIsoWeekKey();
    const row = await this.prisma.playRunSession.create({
      data: { id: crypto.randomUUID(), userId, gameKey, weekKey, status: 'ACTIVE' },
    });
    return { runId: row.id, weekKey: row.weekKey, startedAt: row.startedAt.toISOString() };
  }

  async finishRun(
    userId: string,
    input: {
      runId: string;
      gameKey: 'NEON_RAIL_RUSH';
      score: number;
      coins: number;
      distance: number;
      maxMultiplier: number;
      durationMs: number;
      idempotencyKey: string;
      username?: string | undefined;
      displayName?: string | undefined;
      avatarUrl?: string | null | undefined;
    },
  ): Promise<PlayRunFinishResult> {
    const check = validateRunIntegrity(input);
    if (!check.ok) throw new PlayIntegrityError(check.reason);

    const weekKey = getIsoWeekKey();
    const nextResetAt = getNextWeeklyResetIso();
    const fallbackName = input.username?.trim() || `player_${userId.slice(0, 6)}`;
    const displayName = input.displayName?.trim() || fallbackName;

    return this.prisma.$transaction(async (tx) => {
      const existingByKey = await tx.playRunSession.findUnique({
        where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } },
      });
      if (existingByKey) {
        const standing = await tx.playWeeklyStanding.findUnique({
          where: { weekKey_gameKey_userId: { weekKey: existingByKey.weekKey, gameKey: 'OVERALL', userId } },
        });
        const best = standing?.bestScore ?? existingByKey.score;
        const higherCount = await tx.playWeeklyStanding.count({
          where: { weekKey: existingByKey.weekKey, gameKey: 'OVERALL', bestScore: { gt: best } },
        });
        return {
          runId: existingByKey.id,
          weekKey: existingByKey.weekKey,
          score: existingByKey.score,
          coins: existingByKey.coins,
          distance: existingByKey.distance,
          maxMultiplier: existingByKey.maxMultiplier,
          personalBest: best,
          isNewBest: false,
          weeklyRank: higherCount + 1,
          tier: computePlayTier(best),
          nextResetAt,
        };
      }

      const session = await tx.playRunSession.findUnique({ where: { id: input.runId } });
      const activeWeek = session?.weekKey ?? weekKey;
      if (session && session.userId === userId) {
        await tx.playRunSession.update({
          where: { id: session.id },
          data: {
            status: 'FINISHED',
            score: input.score,
            coins: input.coins,
            distance: input.distance,
            maxMultiplier: input.maxMultiplier,
            durationMs: input.durationMs,
            idempotencyKey: input.idempotencyKey,
            finishedAt: new Date(),
          },
        });
      } else {
        await tx.playRunSession.create({
          data: {
            id: input.runId,
            userId,
            gameKey: input.gameKey,
            weekKey: activeWeek,
            status: 'FINISHED',
            score: input.score,
            coins: input.coins,
            distance: input.distance,
            maxMultiplier: input.maxMultiplier,
            durationMs: input.durationMs,
            idempotencyKey: input.idempotencyKey,
            finishedAt: new Date(),
          },
        });
      }

      const prevGame = await tx.playWeeklyStanding.findUnique({
        where: { weekKey_gameKey_userId: { weekKey: activeWeek, gameKey: input.gameKey, userId } },
      });
      const isNewBest = !prevGame || input.score > prevGame.bestScore;
      const nextBest = Math.max(prevGame?.bestScore ?? 0, input.score);

      for (const bucket of [input.gameKey, 'OVERALL'] as const) {
        const prev = await tx.playWeeklyStanding.findUnique({
          where: { weekKey_gameKey_userId: { weekKey: activeWeek, gameKey: bucket, userId } },
        });
        const bucketBest = Math.max(prev?.bestScore ?? 0, input.score);
        await tx.playWeeklyStanding.upsert({
          where: { weekKey_gameKey_userId: { weekKey: activeWeek, gameKey: bucket, userId } },
          create: {
            weekKey: activeWeek,
            gameKey: bucket,
            userId,
            bestScore: bucketBest,
            totalScore: input.score,
            totalCoins: input.coins,
            runsCount: 1,
            username: fallbackName,
            displayName,
            avatarUrl: input.avatarUrl ?? null,
          },
          update: {
            bestScore: bucketBest,
            totalScore: { increment: input.score },
            totalCoins: { increment: input.coins },
            runsCount: { increment: 1 },
            username: fallbackName,
            displayName,
            ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
          },
        });
      }

      const higher = await tx.playWeeklyStanding.count({
        where: { weekKey: activeWeek, gameKey: 'OVERALL', bestScore: { gt: nextBest } },
      });
      return {
        runId: input.runId,
        weekKey: activeWeek,
        score: input.score,
        coins: input.coins,
        distance: input.distance,
        maxMultiplier: input.maxMultiplier,
        personalBest: nextBest,
        isNewBest,
        weeklyRank: higher + 1,
        tier: computePlayTier(nextBest),
        nextResetAt,
      };
    });
  }

  async getLeaderboard(
    userId: string,
    gameKey: 'OVERALL' | 'NEON_RAIL_RUSH',
    requestedWeek?: string,
    cursor?: string,
    limit = 20,
  ): Promise<PlayLeaderboardPage> {
    const weekKey = requestedWeek ?? getIsoWeekKey();
    const prevWeek = getPreviousIsoWeekKey();
    const decoded = cursor ? decodeStandingCursor(cursor) : undefined;
    const rows = await this.prisma.playWeeklyStanding.findMany({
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
      ? await this.prisma.playWeeklyStanding.count({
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
    const myRow = await this.prisma.playWeeklyStanding.findUnique({
      where: { weekKey_gameKey_userId: { weekKey, gameKey, userId } },
    });
    let myStanding: PlayStandingView | null = null;
    if (myRow) {
      const above = await this.prisma.playWeeklyStanding.count({
        where: { weekKey, gameKey, bestScore: { gt: myRow.bestScore } },
      });
      myStanding = mapStanding(myRow, above + 1);
    }

    const prevChampsRaw = await this.prisma.playWeeklyStanding.findMany({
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

  createRoom(
    userId: string,
    input: { realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW'; gameKey: PlayGameKey; inviteeUserId?: string | undefined; fromUsername?: string | undefined },
  ) {
    return createPlayRoom(this.prisma, userId, input);
  }

  joinRoomByCode(userId: string, code: string) {
    return joinPlayRoomByCode(this.prisma, userId, code);
  }

  listPendingInvites(userId: string) {
    return listPendingPlayInvites(this.prisma, userId);
  }

  respondInvite(userId: string, inviteId: string, action: 'ACCEPT' | 'DECLINE') {
    return respondPlayInvite(this.prisma, userId, inviteId, action);
  }

  matchmake(userId: string, realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW', gameKey: PlayGameKey) {
    return matchmakePlayRoom(this.prisma, userId, realm, gameKey);
  }
}
