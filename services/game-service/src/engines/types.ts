export type GameKind =
  | 'TIC_TAC_TOE'
  | 'ROCK_PAPER_SCISSORS'
  | 'GUESS_THE_WORD'
  | 'CHESS'
  | 'LUDO'
  | 'FLAPPY_BIRD';

export type GameMode = 'PVP' | 'SOLO' | 'RANKED';
export type GameStatus = 'WAITING' | 'ACTIVE' | 'COMPLETED';

export type EngineContext = {
  matchId: string;
  playerIds: string[];
  mode: GameMode;
};

export type MoveOutcome = {
  nextState: Record<string, unknown>;
  status: GameStatus;
  winnerId: string | null;
  turn: number;
};

export class InvalidMoveError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidMoveError';
  }
}

export type GameEngine = {
  minPlayers: number;
  maxPlayers: number;
  initialState(ctx: EngineContext): Record<string, unknown>;
  applyMove(
    state: Record<string, unknown>,
    actorId: string,
    action: Record<string, unknown>,
    ctx: EngineContext,
  ): MoveOutcome;
  redactForViewer(state: Record<string, unknown>, viewerId: string, ctx: EngineContext): Record<string, unknown>;
};

export const hashSeed = (seed: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** Computes standard symmetric ELO deltas (K=32). */
export const computeEloUpdate = (
  ratingA: number,
  ratingB: number,
  scoreA: 1 | 0.5 | 0,
  kFactor = 32,
): { newRatingA: number; newRatingB: number; deltaA: number; deltaB: number } => {
  const expectedA = 1 / (1 + 10 ** ((ratingB - ratingA) / 400));
  const deltaA = Math.round(kFactor * (scoreA - expectedA));
  const deltaB = -deltaA;
  return {
    newRatingA: Math.max(100, ratingA + deltaA),
    newRatingB: Math.max(100, ratingB + deltaB),
    deltaA,
    deltaB,
  };
};
