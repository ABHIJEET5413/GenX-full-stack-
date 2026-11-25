import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  chessEngine,
  computeEloUpdate,
  ENGINE_REGISTRY,
  flappyBirdEngine,
  guessTheWordEngine,
  ludoEngine,
  rockPaperScissorsEngine,
  scoreWordGuess,
  simulateFlappyRun,
  ticTacToeEngine,
  type GameKind,
} from './engines/index.js';

const P1 = '11111111-1111-4111-8111-111111111111';
const P2 = '22222222-2222-4222-8222-222222222222';
const MATCH_ID = '33333333-3333-4333-8333-333333333333';

describe('game engines property-based & invariant tests', () => {
  it('Tic Tac Toe never panics on random cell sequences and conserves symbol parity', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 8 }), { minLength: 1, maxLength: 20 }), (indices) => {
        const ctx = { matchId: MATCH_ID, playerIds: [P1, P2], mode: 'PVP' as const };
        let state = ticTacToeEngine.initialState(ctx);
        let status: 'WAITING' | 'ACTIVE' | 'COMPLETED' = 'ACTIVE';
        let turn = 0;

        for (const index of indices) {
          if (status === 'COMPLETED') break;
          const actor = turn % 2 === 0 ? P1 : P2;
          try {
            const out = ticTacToeEngine.applyMove(state, actor, { index }, ctx);
            state = out.nextState;
            status = out.status;
            turn = out.turn;
          } catch {
            // Invalid move (occupied cell) must preserve unchanged state
          }
        }
        const board = state.board as Array<'X' | 'O' | null>;
        const xCount = board.filter((c) => c === 'X').length;
        const oCount = board.filter((c) => c === 'O').length;
        expect(xCount - oCount).toBeGreaterThanOrEqual(0);
        expect(xCount - oCount).toBeLessThanOrEqual(1);
        expect(xCount + oCount).toBe(turn);
      }),
    );
  });

  it('Rock Paper Scissors redacts hidden commits until both players submit', () => {
    const ctx = { matchId: MATCH_ID, playerIds: [P1, P2], mode: 'PVP' as const };
    const s0 = rockPaperScissorsEngine.initialState(ctx);
    const r1 = rockPaperScissorsEngine.applyMove(s0, P1, { choice: 'ROCK' }, ctx);
    expect(r1.status).toBe('ACTIVE');

    const redactedForP2 = rockPaperScissorsEngine.redactForViewer(r1.nextState, P2, ctx);
    expect((redactedForP2.pending as Record<string, string>)[P1]).toBe('LOCKED');

    const r2 = rockPaperScissorsEngine.applyMove(r1.nextState, P2, { choice: 'SCISSORS' }, ctx);
    expect((r2.nextState.scores as Record<string, number>)[P1]).toBe(1);
  });

  it('Guess the Word redacts secret word before game completion and checks duplicate letter multiplicity', () => {
    expect(scoreWordGuess('CRANE', 'EERIE')).toEqual(['ABSENT', 'ABSENT', 'PRESENT', 'ABSENT', 'CORRECT']);
    const ctx = { matchId: MATCH_ID, playerIds: [P1], mode: 'SOLO' as const };
    const s0 = guessTheWordEngine.initialState(ctx);
    const view = guessTheWordEngine.redactForViewer(s0, P1, ctx);
    expect(view.target).toBeUndefined();
    const solved = guessTheWordEngine.applyMove(s0, P1, { word: String(s0.target).toLowerCase() }, ctx);
    expect(solved.status).toBe('COMPLETED');
    expect(solved.winnerId).toBe(P1);
  });

  it('Chess rejects illegal jumps, prevents moving into check, and detects Fool’s Mate checkmate', () => {
    const ctx = { matchId: MATCH_ID, playerIds: [P1, P2], mode: 'RANKED' as const };
    let s = chessEngine.initialState(ctx);
    expect(() => chessEngine.applyMove(s, P1, { from: 'e2', to: 'e5' }, ctx)).toThrow();
    s = chessEngine.applyMove(s, P1, { from: 'f2', to: 'f3' }, ctx).nextState;
    s = chessEngine.applyMove(s, P2, { from: 'e7', to: 'e5' }, ctx).nextState;
    s = chessEngine.applyMove(s, P1, { from: 'g2', to: 'g4' }, ctx).nextState;
    const mate = chessEngine.applyMove(s, P2, { from: 'd8', to: 'h4' }, ctx);
    expect(mate.status).toBe('COMPLETED');
    expect(mate.winnerId).toBe(P2);
  });

  it('Ludo enforces server-deterministic rolls without allowing forged actions', () => {
    const ctx = { matchId: MATCH_ID, playerIds: [P1, P2], mode: 'PVP' as const };
    const s0 = ludoEngine.initialState(ctx);
    expect(() => ludoEngine.applyMove(s0, P1, { op: 'MOVE', tokenIndex: 0 }, ctx)).toThrow();
    const rolled = ludoEngine.applyMove(s0, P1, { op: 'ROLL' }, ctx);
    expect(rolled.turn).toBe(1);
    expect(rolled.status).toBe('ACTIVE');
  });

  it('Flappy Bird simulation is strictly deterministic for any seed and tap sequence', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1_000_000 }),
        fc.array(fc.integer({ min: 0, max: 400 }), { maxLength: 30 }),
        (seed, tapTicks) => {
          const a = simulateFlappyRun(seed, tapTicks);
          const b = simulateFlappyRun(seed, tapTicks);
          expect(a).toEqual(b);
          expect(a.score).toBeGreaterThanOrEqual(0);
          expect(a.ticksSurvived).toBeGreaterThanOrEqual(0);
        },
      ),
    );
    const ctx = { matchId: MATCH_ID, playerIds: [P1], mode: 'SOLO' as const };
    const s0 = flappyBirdEngine.initialState(ctx);
    const out = flappyBirdEngine.applyMove(s0, P1, { tapTicks: [5, 14, 23, 32] }, ctx);
    expect(out.status).toBe('COMPLETED');
    expect(out.winnerId).toBe(P1);
  });

  it('ELO update is zero-sum when above floor rating and supports all 6 registered engines', () => {
    expect(Object.keys(ENGINE_REGISTRY).sort()).toEqual([
      'CHESS',
      'FLAPPY_BIRD',
      'GUESS_THE_WORD',
      'LUDO',
      'ROCK_PAPER_SCISSORS',
      'TIC_TAC_TOE',
    ] satisfies GameKind[]);

    fc.assert(
      fc.property(
        fc.integer({ min: 800, max: 2400 }),
        fc.integer({ min: 800, max: 2400 }),
        fc.constantFrom<1 | 0.5 | 0>(1, 0.5, 0),
        (ra, rb, scoreA) => {
          const updated = computeEloUpdate(ra, rb, scoreA);
          expect(updated.deltaA + updated.deltaB).toBe(0);
          expect(updated.newRatingA + updated.newRatingB).toBe(ra + rb);
        },
      ),
    );
  });
});
