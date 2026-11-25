import { z } from 'zod';
import { InvalidMoveError, type GameEngine } from './types.js';

const moveSchema = z.object({
  from: z.string().regex(/^[a-h][1-8]$/),
  to: z.string().regex(/^[a-h][1-8]$/),
  promotion: z.enum(['Q', 'R', 'B', 'N']).optional(),
}).strict();

type Piece = string | null;
type Color = 'w' | 'b';
type CastlingRights = { K: boolean; Q: boolean; k: boolean; q: boolean };
type ChessState = {
  board: Piece[];
  activeColor: Color;
  castling: CastlingRights;
  enPassant: number | null;
  turn: number;
  halfmove: number;
  inCheck: boolean;
  lastMove?: string | undefined;
};

const INITIAL_BOARD: Piece[] = [
  'r', 'n', 'b', 'q', 'k', 'b', 'n', 'r',
  'p', 'p', 'p', 'p', 'p', 'p', 'p', 'p',
  null, null, null, null, null, null, null, null,
  null, null, null, null, null, null, null, null,
  null, null, null, null, null, null, null, null,
  null, null, null, null, null, null, null, null,
  'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P',
  'R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R',
];

const sqToIdx = (sq: string): number => (8 - Number(sq[1])) * 8 + (sq.charCodeAt(0) - 97);
const pieceColor = (p: Piece): Color | null => (p ? (p === p.toUpperCase() ? 'w' : 'b') : null);
const rankOf = (idx: number): number => Math.floor(idx / 8);
const fileOf = (idx: number): number => idx % 8;

const isAttacked = (board: Piece[], target: number, byColor: Color): boolean => {
  const tr = rankOf(target);
  const tf = fileOf(target);

  // Pawns
  const pawnDir = byColor === 'w' ? 1 : -1;
  const pawnPiece = byColor === 'w' ? 'P' : 'p';
  for (const df of [-1, 1]) {
    const r = tr + pawnDir;
    const f = tf + df;
    if (r >= 0 && r < 8 && f >= 0 && f < 8 && board[r * 8 + f] === pawnPiece) return true;
  }

  // Knights
  const knight = byColor === 'w' ? 'N' : 'n';
  for (const [dr, df] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]] as const) {
    const r = tr + dr;
    const f = tf + df;
    if (r >= 0 && r < 8 && f >= 0 && f < 8 && board[r * 8 + f] === knight) return true;
  }

  // Orthogonal (Rook / Queen) + King
  const rook = byColor === 'w' ? 'R' : 'r';
  const queen = byColor === 'w' ? 'Q' : 'q';
  const bishop = byColor === 'w' ? 'B' : 'b';
  const king = byColor === 'w' ? 'K' : 'k';

  for (const [dr, df] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
    let r = tr + dr;
    let f = tf + df;
    let step = 1;
    while (r >= 0 && r < 8 && f >= 0 && f < 8) {
      const p = board[r * 8 + f];
      if (p) {
        if (p === rook || p === queen || (step === 1 && p === king)) return true;
        break;
      }
      r += dr;
      f += df;
      step += 1;
    }
  }

  // Diagonal (Bishop / Queen) + King
  for (const [dr, df] of [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
    let r = tr + dr;
    let f = tf + df;
    let step = 1;
    while (r >= 0 && r < 8 && f >= 0 && f < 8) {
      const p = board[r * 8 + f];
      if (p) {
        if (p === bishop || p === queen || (step === 1 && p === king)) return true;
        break;
      }
      r += dr;
      f += df;
      step += 1;
    }
  }

  return false;
};

const findKing = (board: Piece[], color: Color): number =>
  board.findIndex((p) => p === (color === 'w' ? 'K' : 'k'));

const generatePseudoTargets = (state: ChessState, from: number): number[] => {
  const piece = state.board[from];
  if (!piece) return [];
  const color = pieceColor(piece)!;
  const enemy: Color = color === 'w' ? 'b' : 'w';
  const fr = rankOf(from);
  const ff = fileOf(from);
  const targets: number[] = [];
  const type = piece.toUpperCase();

  const slide = (dirs: ReadonlyArray<readonly [number, number]>) => {
    for (const [dr, df] of dirs) {
      let r = fr + dr;
      let f = ff + df;
      while (r >= 0 && r < 8 && f >= 0 && f < 8) {
        const idx = r * 8 + f;
        const occupant = state.board[idx] ?? null;
        if (!occupant) {
          targets.push(idx);
        } else {
          if (pieceColor(occupant) === enemy) targets.push(idx);
          break;
        }
        r += dr;
        f += df;
      }
    }
  };

  if (type === 'P') {
    const dir = color === 'w' ? -1 : 1;
    const startRank = color === 'w' ? 6 : 1;
    const one = (fr + dir) * 8 + ff;
    if (fr + dir >= 0 && fr + dir < 8 && !state.board[one]) {
      targets.push(one);
      const two = (fr + 2 * dir) * 8 + ff;
      if (fr === startRank && !state.board[two]) targets.push(two);
    }
    for (const df of [-1, 1]) {
      const f = ff + df;
      const r = fr + dir;
      if (r >= 0 && r < 8 && f >= 0 && f < 8) {
        const capIdx = r * 8 + f;
        const occ = state.board[capIdx] ?? null;
        if ((occ && pieceColor(occ) === enemy) || capIdx === state.enPassant) targets.push(capIdx);
      }
    }
  } else if (type === 'N') {
    for (const [dr, df] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]] as const) {
      const r = fr + dr;
      const f = ff + df;
      if (r >= 0 && r < 8 && f >= 0 && f < 8) {
        const idx = r * 8 + f;
        if (pieceColor(state.board[idx] ?? null) !== color) targets.push(idx);
      }
    }
  } else if (type === 'B') {
    slide([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
  } else if (type === 'R') {
    slide([[-1, 0], [1, 0], [0, -1], [0, 1]]);
  } else if (type === 'Q') {
    slide([[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]);
  } else if (type === 'K') {
    for (const dr of [-1, 0, 1]) {
      for (const df of [-1, 0, 1]) {
        if (dr === 0 && df === 0) continue;
        const r = fr + dr;
        const f = ff + df;
        if (r >= 0 && r < 8 && f >= 0 && f < 8) {
          const idx = r * 8 + f;
          if (pieceColor(state.board[idx] ?? null) !== color) targets.push(idx);
        }
      }
    }
    if (color === 'w' && from === 60 && !isAttacked(state.board, 60, 'b')) {
      if (state.castling.K && !state.board[61] && !state.board[62] && !isAttacked(state.board, 61, 'b') && !isAttacked(state.board, 62, 'b')) targets.push(62);
      if (state.castling.Q && !state.board[59] && !state.board[58] && !state.board[57] && !isAttacked(state.board, 59, 'b') && !isAttacked(state.board, 58, 'b')) targets.push(58);
    }
    if (color === 'b' && from === 4 && !isAttacked(state.board, 4, 'w')) {
      if (state.castling.k && !state.board[5] && !state.board[6] && !isAttacked(state.board, 5, 'w') && !isAttacked(state.board, 6, 'w')) targets.push(6);
      if (state.castling.q && !state.board[3] && !state.board[2] && !state.board[1] && !isAttacked(state.board, 3, 'w') && !isAttacked(state.board, 2, 'w')) targets.push(2);
    }
  }
  return targets;
};

const applyUnchecked = (
  state: ChessState,
  from: number,
  to: number,
  promotion?: 'Q' | 'R' | 'B' | 'N',
): ChessState => {
  const board = [...state.board];
  const piece = board[from]!;
  const color = pieceColor(piece)!;
  const type = piece.toUpperCase();
  const captured = board[to] ?? null;

  board[from] = null;
  board[to] = piece;

  // En passant capture
  if (type === 'P' && to === state.enPassant && !captured) {
    const capSq = color === 'w' ? to + 8 : to - 8;
    board[capSq] = null;
  }

  // Promotion
  if (type === 'P' && (rankOf(to) === 0 || rankOf(to) === 7)) {
    const promo = promotion ?? 'Q';
    board[to] = color === 'w' ? promo : promo.toLowerCase();
  }

  // Castling rook move
  if (type === 'K' && Math.abs(fileOf(to) - fileOf(from)) === 2) {
    if (to === 62) { board[61] = board[63] ?? null; board[63] = null; }
    else if (to === 58) { board[59] = board[56] ?? null; board[56] = null; }
    else if (to === 6) { board[5] = board[7] ?? null; board[7] = null; }
    else if (to === 2) { board[3] = board[0] ?? null; board[0] = null; }
  }

  const castling = { ...state.castling };
  if (from === 60) { castling.K = false; castling.Q = false; }
  if (from === 4) { castling.k = false; castling.q = false; }
  if (from === 63 || to === 63) castling.K = false;
  if (from === 56 || to === 56) castling.Q = false;
  if (from === 7 || to === 7) castling.k = false;
  if (from === 0 || to === 0) castling.q = false;

  const enPassant = type === 'P' && Math.abs(rankOf(to) - rankOf(from)) === 2 ? (from + to) / 2 : null;
  const nextColor: Color = color === 'w' ? 'b' : 'w';
  const nextKing = findKing(board, nextColor);

  return {
    board,
    activeColor: nextColor,
    castling,
    enPassant,
    turn: state.turn + 1,
    halfmove: type === 'P' || captured ? 0 : state.halfmove + 1,
    inCheck: nextKing >= 0 ? isAttacked(board, nextKing, color) : false,
  };
};

const hasAnyLegalMove = (state: ChessState): boolean => {
  const color = state.activeColor;
  const enemy: Color = color === 'w' ? 'b' : 'w';
  for (let from = 0; from < 64; from += 1) {
    if (pieceColor(state.board[from] ?? null) !== color) continue;
    for (const to of generatePseudoTargets(state, from)) {
      const next = applyUnchecked(state, from, to);
      const kingIdx = findKing(next.board, color);
      if (kingIdx >= 0 && !isAttacked(next.board, kingIdx, enemy)) return true;
    }
  }
  return false;
};

const parseState = (raw: Record<string, unknown>): ChessState => ({
  board: Array.isArray(raw.board) ? [...(raw.board as Piece[])] : [...INITIAL_BOARD],
  activeColor: raw.activeColor === 'b' ? 'b' : 'w',
  castling: (typeof raw.castling === 'object' && raw.castling !== null
    ? { ...(raw.castling as CastlingRights) }
    : { K: true, Q: true, k: true, q: true }),
  enPassant: typeof raw.enPassant === 'number' ? raw.enPassant : null,
  turn: typeof raw.turn === 'number' ? raw.turn : 0,
  halfmove: typeof raw.halfmove === 'number' ? raw.halfmove : 0,
  inCheck: Boolean(raw.inCheck),
});

export const chessEngine: GameEngine = {
  minPlayers: 2,
  maxPlayers: 2,
  initialState: (): Record<string, unknown> => ({
    board: [...INITIAL_BOARD],
    activeColor: 'w',
    castling: { K: true, Q: true, k: true, q: true },
    enPassant: null,
    turn: 0,
    halfmove: 0,
    inCheck: false,
  }),
  applyMove: (rawState, actorId, action, ctx) => {
    if (ctx.playerIds.length < 2) throw new InvalidMoveError('Opponent has not joined yet');
    const parsed = moveSchema.safeParse(action);
    if (!parsed.success) throw new InvalidMoveError('Invalid chess square notation');

    const state = parseState(rawState);
    const activePlayer = state.activeColor === 'w' ? ctx.playerIds[0] : ctx.playerIds[1];
    if (actorId !== activePlayer) throw new InvalidMoveError('Not your turn');

    const from = sqToIdx(parsed.data.from);
    const to = sqToIdx(parsed.data.to);
    const piece = state.board[from] ?? null;
    if (!piece || pieceColor(piece) !== state.activeColor) {
      throw new InvalidMoveError('No movable piece at source square');
    }

    const targets = generatePseudoTargets(state, from);
    if (!targets.includes(to)) throw new InvalidMoveError('Illegal chess move');

    const next = applyUnchecked(state, from, to, parsed.data.promotion);
    const enemy: Color = state.activeColor === 'w' ? 'b' : 'w';
    const kingIdx = findKing(next.board, state.activeColor);
    if (kingIdx < 0 || isAttacked(next.board, kingIdx, enemy)) {
      throw new InvalidMoveError('Move leaves king in check');
    }

    const legalFollowup = hasAnyLegalMove(next);
    const isCheckmate = !legalFollowup && next.inCheck;
    const isStalemate = !legalFollowup && !next.inCheck;

    return {
      nextState: { ...next, lastMove: `${parsed.data.from}${parsed.data.to}` },
      status: isCheckmate || isStalemate ? 'COMPLETED' : 'ACTIVE',
      winnerId: isCheckmate ? actorId : null,
      turn: next.turn,
    };
  },
  redactForViewer: (state) => state,
};
