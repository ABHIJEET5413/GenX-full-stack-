import { z } from 'zod';
import { hashSeed, InvalidMoveError, type GameEngine } from './types.js';

const WORD_BANK = [
  'CRANE', 'PULSE', 'SPARK', 'NEXUS', 'PRISM',
  'CLOUD', 'FRAME', 'GRAPH', 'LIGHT', 'QUEST',
  'STONE', 'TRAIL', 'VIVID', 'ORBIT', 'SCALE',
] as const;

const guessSchema = z.object({ word: z.string().trim().regex(/^[A-Za-z]{5}$/) }).strict();
type LetterMark = 'CORRECT' | 'PRESENT' | 'ABSENT';
type GuessEntry = { actorId: string; word: string; marks: LetterMark[] };

type WordState = {
  target: string;
  maxAttempts: number;
  guesses: GuessEntry[];
  turn: number;
};

export const scoreWordGuess = (target: string, guess: string): LetterMark[] => {
  const t = target.split('');
  const g = guess.split('');
  const marks: LetterMark[] = Array<LetterMark>(5).fill('ABSENT');
  const remaining: Record<string, number> = {};

  for (let i = 0; i < 5; i += 1) {
    if (g[i] === t[i]) {
      marks[i] = 'CORRECT';
    } else {
      const ch = t[i]!;
      remaining[ch] = (remaining[ch] ?? 0) + 1;
    }
  }
  for (let i = 0; i < 5; i += 1) {
    if (marks[i] === 'CORRECT') continue;
    const ch = g[i]!;
    if ((remaining[ch] ?? 0) > 0) {
      marks[i] = 'PRESENT';
      remaining[ch] = (remaining[ch] ?? 0) - 1;
    }
  }
  return marks;
};

const parseState = (raw: Record<string, unknown>): WordState => ({
  target: typeof raw.target === 'string' ? raw.target : 'CRANE',
  maxAttempts: typeof raw.maxAttempts === 'number' ? raw.maxAttempts : 6,
  guesses: Array.isArray(raw.guesses) ? [...(raw.guesses as GuessEntry[])] : [],
  turn: typeof raw.turn === 'number' ? raw.turn : 0,
});

export const guessTheWordEngine: GameEngine = {
  minPlayers: 1,
  maxPlayers: 2,
  initialState: (ctx): Record<string, unknown> => ({
    target: WORD_BANK[hashSeed(ctx.matchId) % WORD_BANK.length]!,
    maxAttempts: 6,
    guesses: [],
    turn: 0,
  }),
  applyMove: (rawState, actorId, action, ctx) => {
    if (!ctx.playerIds.includes(actorId)) throw new InvalidMoveError('Only match players can guess');
    const parsed = guessSchema.safeParse(action);
    if (!parsed.success) throw new InvalidMoveError('Guess must be a 5-letter English word');

    const state = parseState(rawState);
    if (state.guesses.length >= state.maxAttempts) throw new InvalidMoveError('No guesses remaining');

    const word = parsed.data.word.toUpperCase();
    const marks = scoreWordGuess(state.target, word);
    const guesses = [...state.guesses, { actorId, word, marks }];
    const nextTurn = state.turn + 1;
    const solved = word === state.target;
    const exhausted = guesses.length >= state.maxAttempts;

    return {
      nextState: { ...state, guesses, turn: nextTurn },
      status: solved || exhausted ? 'COMPLETED' : 'ACTIVE',
      winnerId: solved ? actorId : null,
      turn: nextTurn,
    };
  },
  redactForViewer: (rawState) => {
    const state = parseState(rawState);
    const won = state.guesses.some((g) => g.word === state.target);
    const done = won || state.guesses.length >= state.maxAttempts;
    return done
      ? state
      : { maxAttempts: state.maxAttempts, guesses: state.guesses, turn: state.turn };
  },
};
