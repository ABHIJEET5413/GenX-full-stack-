import { z } from 'zod';
import { InvalidMoveError, type GameEngine } from './types.js';

const choiceSchema = z.object({ choice: z.enum(['ROCK', 'PAPER', 'SCISSORS']) }).strict();
type Choice = 'ROCK' | 'PAPER' | 'SCISSORS';

type RoundHistoryItem = {
  round: number;
  choices: Record<string, Choice>;
  winnerId: string | null;
};

type RpsState = {
  round: number;
  targetWins: number;
  scores: Record<string, number>;
  pending: Record<string, Choice>;
  history: RoundHistoryItem[];
  turn: number;
};

const beats = (a: Choice, b: Choice): boolean =>
  (a === 'ROCK' && b === 'SCISSORS') ||
  (a === 'PAPER' && b === 'ROCK') ||
  (a === 'SCISSORS' && b === 'PAPER');

const parseState = (raw: Record<string, unknown>): RpsState => ({
  round: typeof raw.round === 'number' ? raw.round : 1,
  targetWins: typeof raw.targetWins === 'number' ? raw.targetWins : 2,
  scores: (typeof raw.scores === 'object' && raw.scores !== null ? { ...(raw.scores as Record<string, number>) } : {}),
  pending: (typeof raw.pending === 'object' && raw.pending !== null ? { ...(raw.pending as Record<string, Choice>) } : {}),
  history: Array.isArray(raw.history) ? [...(raw.history as RoundHistoryItem[])] : [],
  turn: typeof raw.turn === 'number' ? raw.turn : 0,
});

export const rockPaperScissorsEngine: GameEngine = {
  minPlayers: 2,
  maxPlayers: 2,
  initialState: (ctx): Record<string, unknown> => {
    const scores: Record<string, number> = {};
    for (const id of ctx.playerIds) scores[id] = 0;
    return { round: 1, targetWins: 2, scores, pending: {}, history: [], turn: 0 };
  },
  applyMove: (rawState, actorId, action, ctx) => {
    if (ctx.playerIds.length < 2) throw new InvalidMoveError('Opponent has not joined yet');
    if (!ctx.playerIds.includes(actorId)) throw new InvalidMoveError('Only players can submit choices');
    const parsed = choiceSchema.safeParse(action);
    if (!parsed.success) throw new InvalidMoveError('Choice must be ROCK, PAPER, or SCISSORS');

    const state = parseState(rawState);
    if (state.pending[actorId]) throw new InvalidMoveError('Already committed choice for this round');

    const p0 = ctx.playerIds[0]!;
    const p1 = ctx.playerIds[1]!;
    const scores = { [p0]: state.scores[p0] ?? 0, [p1]: state.scores[p1] ?? 0 };
    const pending: Record<string, Choice> = { ...state.pending, [actorId]: parsed.data.choice };
    const nextTurn = state.turn + 1;

    if (!pending[p0] || !pending[p1]) {
      return {
        nextState: { ...state, scores, pending, turn: nextTurn },
        status: 'ACTIVE',
        winnerId: null,
        turn: nextTurn,
      };
    }

    const c0 = pending[p0]!;
    const c1 = pending[p1]!;
    let roundWinner: string | null = null;
    if (beats(c0, c1)) {
      roundWinner = p0;
      scores[p0] = (scores[p0] ?? 0) + 1;
    } else if (beats(c1, c0)) {
      roundWinner = p1;
      scores[p1] = (scores[p1] ?? 0) + 1;
    }

    const history = [...state.history, { round: state.round, choices: { [p0]: c0, [p1]: c1 }, winnerId: roundWinner }];
    const matchWinner =
      (scores[p0] ?? 0) >= state.targetWins ? p0 : (scores[p1] ?? 0) >= state.targetWins ? p1 : null;

    return {
      nextState: {
        round: matchWinner ? state.round : state.round + 1,
        targetWins: state.targetWins,
        scores,
        pending: {},
        history,
        turn: nextTurn,
      },
      status: matchWinner ? 'COMPLETED' : 'ACTIVE',
      winnerId: matchWinner,
      turn: nextTurn,
    };
  },
  redactForViewer: (rawState, viewerId) => {
    const state = parseState(rawState);
    const hiddenPending: Record<string, string> = {};
    for (const [uid, val] of Object.entries(state.pending)) {
      hiddenPending[uid] = uid === viewerId ? val : 'LOCKED';
    }
    return { ...state, pending: hiddenPending };
  },
};
