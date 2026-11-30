import crypto from 'node:crypto';
import type { OnlineGameKey, PlayGameKey, PlayLeaderboardGameKey, PlayTier } from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import {
  queryMyPlayHubStats,
  queryPlayLeaderboard,
  type PlayHubGameStat,
  type PlayLeaderboardPage,
  type PlayStandingView,
} from './play-leaderboard-service.js';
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
  signRunToken,
  validateRunIntegrity,
  verifyRunToken,
} from './play-week.js';

export {
  PlayNotFoundError,
  type PlayHubGameStat,
  type PlayInviteView,
  type PlayLeaderboardPage,
  type PlayRoomView,
  type PlayStandingView,
};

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

export interface PlayWorldRepository {
  startRun(
    userId: string,
    gameKey: OnlineGameKey,
  ): Promise<{ runId: string; runToken: string; weekKey: string; startedAt: string }>;
  finishRun(
    userId: string,
    input: {
      runId: string;
      runToken?: string | undefined;
      gameKey: OnlineGameKey;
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
    gameKey: PlayLeaderboardGameKey,
    weekKey?: string,
    cursor?: string,
    limit?: number,
  ): Promise<PlayLeaderboardPage>;
  getMyHubStats(userId: string): Promise<{ weekKey: string; nextResetAt: string; myStatsByGame: Record<string, PlayHubGameStat> }>;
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

  async startRun(userId: string, gameKey: OnlineGameKey) {
    const weekKey = getIsoWeekKey();
    const startedAt = new Date();
    const row = await this.prisma.playRunSession.create({
      data: { id: crypto.randomUUID(), userId, gameKey, weekKey, status: 'ACTIVE', startedAt },
    });
    const runToken = signRunToken({
      runId: row.id,
      userId,
      gameKey,
      weekKey: row.weekKey,
      startedAtMs: row.startedAt.getTime(),
    });
    return { runId: row.id, runToken, weekKey: row.weekKey, startedAt: row.startedAt.toISOString() };
  }

  async finishRun(
    userId: string,
    input: {
      runId: string;
      runToken?: string | undefined;
      gameKey: OnlineGameKey;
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
    const tokenCheck = verifyRunToken(input.runToken, { runId: input.runId, userId, gameKey: input.gameKey });
    if (!tokenCheck.ok) throw new PlayIntegrityError(tokenCheck.reason);

    const nextResetAt = getNextWeeklyResetIso();
    const fallbackName = input.username?.trim() || `player_${userId.slice(0, 6)}`;
    const displayName = input.displayName?.trim() || fallbackName;

    return this.prisma.$transaction(async (tx) => {
      const existingByKey = await tx.playRunSession.findUnique({
        where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } },
      });
      if (existingByKey) {
        const standing = await tx.playWeeklyStanding.findUnique({
          where: { weekKey_gameKey_userId: { weekKey: existingByKey.weekKey, gameKey: input.gameKey, userId } },
        });
        const best = standing?.bestScore ?? existingByKey.score;
        const higherCount = await tx.playWeeklyStanding.count({
          where: { weekKey: existingByKey.weekKey, gameKey: input.gameKey, bestScore: { gt: best } },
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
      if (!session || session.userId !== userId || session.gameKey !== input.gameKey) {
        throw new PlayIntegrityError('Run session not found or belongs to another player');
      }
      if (session.status !== 'ACTIVE') {
        throw new PlayIntegrityError('Run session has already been finalized (replay rejected)');
      }

      const serverElapsedMs = Date.now() - session.startedAt.getTime();
      const check = validateRunIntegrity({ ...input, serverElapsedMs });
      if (!check.ok) throw new PlayIntegrityError(check.reason);

      const updated = await tx.playRunSession.updateMany({
        where: { id: session.id, userId, status: 'ACTIVE' },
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
      if (updated.count !== 1) throw new PlayIntegrityError('Concurrent replay submission rejected');

      const activeWeek = session.weekKey;
      const prevGame = await tx.playWeeklyStanding.findUnique({
        where: { weekKey_gameKey_userId: { weekKey: activeWeek, gameKey: input.gameKey, userId } },
      });
      const prevBest = prevGame?.bestScore ?? 0;
      const isNewBest = input.score > prevBest;
      const nextBest = Math.max(prevBest, input.score);
      const bestDelta = Math.max(0, nextBest - prevBest);

      await tx.playWeeklyStanding.upsert({
        where: { weekKey_gameKey_userId: { weekKey: activeWeek, gameKey: input.gameKey, userId } },
        create: {
          weekKey: activeWeek,
          gameKey: input.gameKey,
          userId,
          bestScore: nextBest,
          totalScore: input.score,
          totalCoins: input.coins,
          runsCount: 1,
          username: fallbackName,
          displayName,
          avatarUrl: input.avatarUrl ?? null,
        },
        update: {
          bestScore: nextBest,
          totalScore: { increment: input.score },
          totalCoins: { increment: input.coins },
          runsCount: { increment: 1 },
          username: fallbackName,
          displayName,
          ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
        },
      });

      const prevOverall = await tx.playWeeklyStanding.findUnique({
        where: { weekKey_gameKey_userId: { weekKey: activeWeek, gameKey: 'OVERALL', userId } },
      });
      const overallBest = (prevOverall?.bestScore ?? 0) + bestDelta;
      await tx.playWeeklyStanding.upsert({
        where: { weekKey_gameKey_userId: { weekKey: activeWeek, gameKey: 'OVERALL', userId } },
        create: {
          weekKey: activeWeek,
          gameKey: 'OVERALL',
          userId,
          bestScore: overallBest,
          totalScore: input.score,
          totalCoins: input.coins,
          runsCount: 1,
          username: fallbackName,
          displayName,
          avatarUrl: input.avatarUrl ?? null,
        },
        update: {
          bestScore: overallBest,
          totalScore: { increment: input.score },
          totalCoins: { increment: input.coins },
          runsCount: { increment: 1 },
          username: fallbackName,
          displayName,
          ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
        },
      });

      const higher = await tx.playWeeklyStanding.count({
        where: { weekKey: activeWeek, gameKey: input.gameKey, bestScore: { gt: nextBest } },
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

  getLeaderboard(userId: string, gameKey: PlayLeaderboardGameKey, requestedWeek?: string, cursor?: string, limit = 20) {
    return queryPlayLeaderboard(this.prisma, userId, gameKey, requestedWeek, cursor, limit);
  }
  getMyHubStats(userId: string) { return queryMyPlayHubStats(this.prisma, userId); }
  createRoom(userId: string, input: { realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW'; gameKey: PlayGameKey; inviteeUserId?: string | undefined; fromUsername?: string | undefined }) {
    return createPlayRoom(this.prisma, userId, input);
  }
  joinRoomByCode(userId: string, code: string) { return joinPlayRoomByCode(this.prisma, userId, code); }
  listPendingInvites(userId: string) { return listPendingPlayInvites(this.prisma, userId); }
  respondInvite(userId: string, inviteId: string, action: 'ACCEPT' | 'DECLINE') { return respondPlayInvite(this.prisma, userId, inviteId, action); }
  matchmake(userId: string, realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW', gameKey: PlayGameKey) { return matchmakePlayRoom(this.prisma, userId, realm, gameKey); }
}
