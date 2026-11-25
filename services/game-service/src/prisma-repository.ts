import { randomUUID } from 'node:crypto';
import { buildCursorPage, decodeCursor, type CursorPage } from '@genx/cursor';
import {
  computeEloUpdate,
  ENGINE_REGISTRY,
  InvalidMoveError,
  type GameKind,
  type GameMode,
  type GameStatus,
} from './engines/index.js';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import {
  MatchAccessError,
  MatchNotFoundError,
  TurnConflictError,
  type GameMatchView,
  type GameRepository,
  type LeaderboardEntry,
} from './repository.js';
import type { GameStateStore } from './state-store.js';

type MatchCursor = { createdAt: string; id: string };
type RatingCursor = { elo: number; userId: string };

const matchInclude = { players: { orderBy: { seat: 'asc' as const } } };
type MatchWithPlayers = Prisma.GameMatchGetPayload<{ include: typeof matchInclude }>;

export class PrismaGameRepository implements GameRepository {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly stateStore: GameStateStore,
  ) {}

  async isReady(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return this.stateStore.isHealthy();
    } catch {
      return false;
    }
  }

  private toView(row: MatchWithPlayers, viewerId: string, presenceUserIds: string[]): GameMatchView {
    const kind = row.kind as GameKind;
    const mode = row.mode as GameMode;
    const playerIds = row.players.filter((p) => p.role === 'PLAYER').map((p) => p.userId);
    const engine = ENGINE_REGISTRY[kind];
    const redacted = engine.redactForViewer(row.state as Record<string, unknown>, viewerId, {
      matchId: row.id,
      playerIds,
      mode,
    });
    return {
      id: row.id,
      kind,
      mode,
      status: row.status as GameStatus,
      creatorId: row.creatorId,
      winnerId: row.winnerId,
      rematchOfId: row.rematchOfId,
      turn: row.turn,
      eloDelta: row.eloDelta,
      state: redacted,
      participants: row.players.map((p) => ({
        userId: p.userId,
        role: p.role as 'PLAYER' | 'SPECTATOR',
        seat: p.seat,
      })),
      presenceUserIds,
      createdAt: row.createdAt.toISOString(),
    };
  }

  private async syncRedis(row: MatchWithPlayers, actorId: string): Promise<string[]> {
    const playerIds = row.players.filter((p) => p.role === 'PLAYER').map((p) => p.userId);
    const spectatorIds = row.players.filter((p) => p.role === 'SPECTATOR').map((p) => p.userId);
    await this.stateStore.saveSnapshot({
      matchId: row.id,
      status: row.status as GameStatus,
      turn: row.turn,
      winnerId: row.winnerId,
      playerIds,
      spectatorIds,
      state: row.state as Record<string, unknown>,
    });
    return this.stateStore.markPresence(row.id, actorId);
  }

  async createMatch(
    userId: string,
    input: { kind: GameKind; mode: GameMode; opponentId?: string | undefined; idempotencyKey: string },
  ): Promise<GameMatchView> {
    const created = await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.gameOperation.findUnique({
        where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } },
      });
      if (prior) return db.gameMatch.findUniqueOrThrow({ where: { id: prior.matchId }, include: matchInclude });

      const matchId = randomUUID();
      const playerIds = input.opponentId && input.opponentId !== userId ? [userId, input.opponentId] : [userId];
      const engine = ENGINE_REGISTRY[input.kind];
      const status: GameStatus = input.mode === 'SOLO' || playerIds.length >= engine.minPlayers ? 'ACTIVE' : 'WAITING';
      const initialState = engine.initialState({ matchId, playerIds, mode: input.mode });

      const row = await db.gameMatch.create({
        data: {
          id: matchId,
          kind: input.kind,
          mode: input.mode,
          status,
          creatorId: userId,
          state: initialState as Prisma.InputJsonValue,
          players: {
            createMany: {
              data: playerIds.map((pid, idx) => ({ userId: pid, role: 'PLAYER', seat: idx })),
            },
          },
        },
        include: matchInclude,
      });

      await db.gameOperation.create({
        data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, matchId, action: 'CREATE' },
      });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'games.match.created.v1',
          payload: {
            matchId,
            kind: input.kind,
            creatorId: userId,
            mode: input.mode,
            idempotencyKey: input.idempotencyKey,
          } as Prisma.InputJsonValue,
        },
      });
      return row;
    });

    const presence = await this.syncRedis(created, userId);
    return this.toView(created, userId, presence);
  }

  async listMatches(
    userId: string,
    kind: GameKind | undefined,
    cursor: string | undefined,
    limit: number,
  ): Promise<CursorPage<GameMatchView>> {
    const key = cursor ? decodeCursor<MatchCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.gameMatch.findMany({
      where: {
        ...(kind ? { kind } : {}),
        ...(key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      include: matchInclude,
    });
    const page = buildCursorPage(rows, limit, (r) => ({ createdAt: r.createdAt.toISOString(), id: r.id }));
    const items = page.items.map((row) => this.toView(row, userId, []));
    return { items, nextCursor: page.nextCursor };
  }

  async getMatch(viewerId: string, matchId: string): Promise<GameMatchView> {
    const row = await this.prisma.gameMatch.findUnique({ where: { id: matchId }, include: matchInclude });
    if (!row) throw new MatchNotFoundError();
    const presence = await this.stateStore.markPresence(matchId, viewerId);
    return this.toView(row, viewerId, presence);
  }

  async joinMatch(
    userId: string,
    matchId: string,
    input: { role: 'PLAYER' | 'SPECTATOR'; idempotencyKey: string },
  ): Promise<GameMatchView> {
    const row = await this.stateStore.withMatchLock(matchId, () =>
      this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
        const prior = await db.gameOperation.findUnique({
          where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } },
        });
        if (prior) return db.gameMatch.findUniqueOrThrow({ where: { id: prior.matchId }, include: matchInclude });

        const match = await db.gameMatch.findUnique({ where: { id: matchId }, include: matchInclude });
        if (!match) throw new MatchNotFoundError();

        const existing = match.players.find((p) => p.userId === userId);
        if (!existing) {
          const players = match.players.filter((p) => p.role === 'PLAYER');
          const engine = ENGINE_REGISTRY[match.kind as GameKind];
          if (input.role === 'PLAYER' && (match.status !== 'WAITING' || players.length >= engine.maxPlayers)) {
            throw new InvalidMoveError('Match has no open player slots');
          }
          const seat = input.role === 'PLAYER' ? players.length : match.players.length;
          await db.gameParticipant.create({ data: { matchId, userId, role: input.role, seat } });

          if (input.role === 'PLAYER') {
            const nextPlayerIds = [...players.map((p) => p.userId), userId];
            if (nextPlayerIds.length >= engine.minPlayers) {
              const refreshedState =
                match.turn === 0
                  ? engine.initialState({ matchId, playerIds: nextPlayerIds, mode: match.mode as GameMode })
                  : (match.state as Record<string, unknown>);
              await db.gameMatch.update({
                where: { id: matchId },
                data: { status: 'ACTIVE', state: refreshedState as Prisma.InputJsonValue },
              });
            }
          }
        }

        await db.gameOperation.create({
          data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, matchId, action: `JOIN_${input.role}` },
        });
        return db.gameMatch.findUniqueOrThrow({ where: { id: matchId }, include: matchInclude });
      }),
    );

    const presence = await this.syncRedis(row, userId);
    return this.toView(row, userId, presence);
  }

  async submitMove(
    userId: string,
    matchId: string,
    input: { action: Record<string, unknown>; expectedTurn?: number | undefined; idempotencyKey: string },
  ): Promise<GameMatchView> {
    const row = await this.stateStore.withMatchLock(matchId, () =>
      this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
        const replayed = await db.gameMove.findUnique({
          where: { matchId_idempotencyKey: { matchId, idempotencyKey: input.idempotencyKey } },
        });
        if (replayed) return db.gameMatch.findUniqueOrThrow({ where: { id: matchId }, include: matchInclude });

        const match = await db.gameMatch.findUnique({ where: { id: matchId }, include: matchInclude });
        if (!match) throw new MatchNotFoundError();
        if (match.status !== 'ACTIVE') throw new InvalidMoveError('Match is not active');
        if (input.expectedTurn !== undefined && match.turn !== input.expectedTurn) throw new TurnConflictError();

        const playerIds = match.players.filter((p) => p.role === 'PLAYER').map((p) => p.userId);
        if (!playerIds.includes(userId)) throw new MatchAccessError('Spectators cannot submit game moves');

        const kind = match.kind as GameKind;
        const mode = match.mode as GameMode;
        const engine = ENGINE_REGISTRY[kind];
        const outcome = engine.applyMove(match.state as Record<string, unknown>, userId, input.action, {
          matchId,
          playerIds,
          mode,
        });

        let appliedDelta = 0;
        if (outcome.status === 'COMPLETED' && playerIds.length >= 2) {
          const [p0, p1] = [playerIds[0]!, playerIds[1]!];
          const r0 = await db.playerRating.upsert({
            where: { userId_kind: { userId: p0, kind } },
            create: { userId: p0, kind, elo: 1200 },
            update: {},
          });
          const r1 = await db.playerRating.upsert({
            where: { userId_kind: { userId: p1, kind } },
            create: { userId: p1, kind, elo: 1200 },
            update: {},
          });
          const scoreA: 1 | 0.5 | 0 = outcome.winnerId === null ? 0.5 : outcome.winnerId === p0 ? 1 : 0;
          const elo = computeEloUpdate(r0.elo, r1.elo, scoreA);
          appliedDelta = Math.abs(elo.deltaA);

          await db.playerRating.update({
            where: { userId_kind: { userId: p0, kind } },
            data: {
              elo: elo.newRatingA,
              wins: r0.wins + (scoreA === 1 ? 1 : 0),
              losses: r0.losses + (scoreA === 0 ? 1 : 0),
              draws: r0.draws + (scoreA === 0.5 ? 1 : 0),
              gamesPlayed: r0.gamesPlayed + 1,
            },
          });
          await db.playerRating.update({
            where: { userId_kind: { userId: p1, kind } },
            data: {
              elo: elo.newRatingB,
              wins: r1.wins + (scoreA === 0 ? 1 : 0),
              losses: r1.losses + (scoreA === 1 ? 1 : 0),
              draws: r1.draws + (scoreA === 0.5 ? 1 : 0),
              gamesPlayed: r1.gamesPlayed + 1,
            },
          });
        }

        await db.gameMove.create({
          data: {
            id: randomUUID(),
            matchId,
            actorId: userId,
            idempotencyKey: input.idempotencyKey,
            turn: outcome.turn,
            action: input.action as Prisma.InputJsonValue,
            resultState: outcome.nextState as Prisma.InputJsonValue,
          },
        });

        const updated = await db.gameMatch.update({
          where: { id: matchId },
          data: {
            status: outcome.status,
            winnerId: outcome.winnerId,
            turn: outcome.turn,
            eloDelta: appliedDelta,
            state: outcome.nextState as Prisma.InputJsonValue,
          },
          include: matchInclude,
        });

        if (outcome.status === 'COMPLETED') {
          await db.outboxEvent.create({
            data: {
              id: randomUUID(),
              topic: 'games.match.completed.v1',
              payload: {
                matchId,
                kind,
                winnerId: outcome.winnerId,
                playerIds,
                eloDelta: appliedDelta,
                idempotencyKey: input.idempotencyKey,
              } as Prisma.InputJsonValue,
            },
          });
        }

        return updated;
      }),
    );

    const presence = await this.syncRedis(row, userId);
    return this.toView(row, userId, presence);
  }

  async rematch(userId: string, matchId: string, idempotencyKey: string): Promise<GameMatchView> {
    const created = await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.gameOperation.findUnique({
        where: { userId_idempotencyKey: { userId, idempotencyKey } },
      });
      if (prior) return db.gameMatch.findUniqueOrThrow({ where: { id: prior.matchId }, include: matchInclude });

      const prev = await db.gameMatch.findUnique({ where: { id: matchId }, include: matchInclude });
      if (!prev) throw new MatchNotFoundError();
      const prevPlayers = prev.players.filter((p) => p.role === 'PLAYER').map((p) => p.userId);
      if (!prevPlayers.includes(userId)) throw new MatchAccessError('Only players can initiate a rematch');

      const flipped = prevPlayers.length >= 2 ? [prevPlayers[1]!, prevPlayers[0]!, ...prevPlayers.slice(2)] : prevPlayers;
      const newMatchId = randomUUID();
      const kind = prev.kind as GameKind;
      const mode = prev.mode as GameMode;
      const engine = ENGINE_REGISTRY[kind];
      const initialState = engine.initialState({ matchId: newMatchId, playerIds: flipped, mode });

      const row = await db.gameMatch.create({
        data: {
          id: newMatchId,
          kind,
          mode,
          status: mode === 'SOLO' || flipped.length >= engine.minPlayers ? 'ACTIVE' : 'WAITING',
          creatorId: userId,
          rematchOfId: matchId,
          state: initialState as Prisma.InputJsonValue,
          players: {
            createMany: { data: flipped.map((pid, idx) => ({ userId: pid, role: 'PLAYER', seat: idx })) },
          },
        },
        include: matchInclude,
      });
      await db.gameOperation.create({
        data: { id: randomUUID(), userId, idempotencyKey, matchId: newMatchId, action: 'REMATCH' },
      });
      return row;
    });

    const presence = await this.syncRedis(created, userId);
    return this.toView(created, userId, presence);
  }

  async leaderboard(kind: GameKind, cursor: string | undefined, limit: number): Promise<CursorPage<LeaderboardEntry>> {
    const key = cursor ? decodeCursor<RatingCursor>(cursor) : undefined;
    const rows = await this.prisma.playerRating.findMany({
      where: {
        kind,
        ...(key ? { OR: [{ elo: { lt: key.elo } }, { elo: key.elo, userId: { gt: key.userId } }] } : {}),
      },
      orderBy: [{ elo: 'desc' }, { userId: 'asc' }],
      take: limit + 1,
    });
    const page = buildCursorPage(rows, limit, (r) => ({ elo: r.elo, userId: r.userId }));
    const items: LeaderboardEntry[] = page.items.map((r) => ({
      userId: r.userId,
      kind: r.kind as GameKind,
      elo: r.elo,
      wins: r.wins,
      losses: r.losses,
      draws: r.draws,
      gamesPlayed: r.gamesPlayed,
    }));
    return { items, nextCursor: page.nextCursor };
  }
}
