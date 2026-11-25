import { z } from 'zod';
import { InvalidMoveError, type GameEngine } from './types.js';

const moveSchema = z.object({ index: z.number().int().min(0).max(8) }).strict();

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

type Mark = 'X' | 'O' | null;

type TicTacToeState = {
  board: Mark[];
  nextSymbol: 'X' | 'O';
  turn: number;
};

const parseState = (raw: Record<string, unknown>): TicTacToeState => {
  const board = Array.isArray(raw.board) ? (raw.board as Mark[]) : Array<Mark>(9).fill(null);
  const nextSymbol = raw.nextSymbol === 'O' ? 'O' : 'X';
  const turn = typeof raw.turn === 'number' ? raw.turn : 0;
  return { board: [...board], nextSymbol, turn };
};

export const ticTacToeEngine: GameEngine = {
  minPlayers: 2,
  maxPlayers: 2,
  initialState: (): Record<string, unknown> => ({
    board: Array<Mark>(9).fill(null),
    nextSymbol: 'X',
    turn: 0,
  }),
  applyMove: (rawState, actorId, action, ctx) => {
    if (ctx.playerIds.length < 2) throw new InvalidMoveError('Opponent has not joined yet');
    const parsed = moveSchema.safeParse(action);
    if (!parsed.success) throw new InvalidMoveError('Invalid Tic Tac Toe cell index');

    const state = parseState(rawState);
    const activePlayer = state.nextSymbol === 'X' ? ctx.playerIds[0] : ctx.playerIds[1];
    if (actorId !== activePlayer) throw new InvalidMoveError('Not your turn');
    if (state.board[parsed.data.index] !== null) throw new InvalidMoveError('Cell is already occupied');

    const board = [...state.board];
    board[parsed.data.index] = state.nextSymbol;
    const nextTurn = state.turn + 1;

    for (const [a, b, c] of WIN_LINES) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return {
          nextState: { board, nextSymbol: state.nextSymbol, turn: nextTurn, winningLine: [a, b, c] },
          status: 'COMPLETED',
          winnerId: actorId,
          turn: nextTurn,
        };
      }
    }

    const isDraw = board.every((cell) => cell !== null);
    return {
      nextState: {
        board,
        nextSymbol: state.nextSymbol === 'X' ? 'O' : 'X',
        turn: nextTurn,
      },
      status: isDraw ? 'COMPLETED' : 'ACTIVE',
      winnerId: null,
      turn: nextTurn,
    };
  },
  redactForViewer: (state) => state,
};
