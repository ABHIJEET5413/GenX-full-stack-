import type { CursorPage } from '@genx/cursor';
import type { GameKind, GameMode, GameStatus } from './engines/index.js';

export type GameParticipantView = {
  userId: string;
  role: 'PLAYER' | 'SPECTATOR';
  seat: number;
};

export type GameMatchView = {
  id: string;
  kind: GameKind;
  mode: GameMode;
  status: GameStatus;
  creatorId: string;
  winnerId: string | null;
  rematchOfId: string | null;
  turn: number;
  eloDelta: number;
  state: Record<string, unknown>;
  participants: GameParticipantView[];
  presenceUserIds: string[];
  createdAt: string;
};

export type LeaderboardEntry = {
  userId: string;
  kind: GameKind;
  elo: number;
  wins: number;
  losses: number;
  draws: number;
  gamesPlayed: number;
};

export class MatchNotFoundError extends Error {
  constructor() {
    super('Game match not found');
    this.name = 'MatchNotFoundError';
  }
}

export class MatchAccessError extends Error {
  constructor(message = 'Not allowed to act in this match') {
    super(message);
    this.name = 'MatchAccessError';
  }
}

export class TurnConflictError extends Error {
  constructor() {
    super('Expected turn does not match current match turn');
    this.name = 'TurnConflictError';
  }
}

export type GameRepository = {
  isReady(): Promise<boolean>;
  createMatch(
    userId: string,
    input: { kind: GameKind; mode: GameMode; opponentId?: string | undefined; idempotencyKey: string },
  ): Promise<GameMatchView>;
  listMatches(userId: string, kind: GameKind | undefined, cursor: string | undefined, limit: number): Promise<CursorPage<GameMatchView>>;
  getMatch(viewerId: string, matchId: string): Promise<GameMatchView>;
  joinMatch(
    userId: string,
    matchId: string,
    input: { role: 'PLAYER' | 'SPECTATOR'; idempotencyKey: string },
  ): Promise<GameMatchView>;
  submitMove(
    userId: string,
    matchId: string,
    input: { action: Record<string, unknown>; expectedTurn?: number | undefined; idempotencyKey: string },
  ): Promise<GameMatchView>;
  rematch(userId: string, matchId: string, idempotencyKey: string): Promise<GameMatchView>;
  leaderboard(kind: GameKind, cursor: string | undefined, limit: number): Promise<CursorPage<LeaderboardEntry>>;
};
