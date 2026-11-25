import { z } from 'zod';
import { hashSeed, InvalidMoveError, type GameEngine } from './types.js';

const SAFE_SQUARES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const SEAT_START = [0, 26, 13, 39] as const;

const actionSchema = z.discriminatedUnion('op', [
  z.object({ op: z.literal('ROLL') }).strict(),
  z.object({ op: z.literal('MOVE'), tokenIndex: z.number().int().min(0).max(3) }).strict(),
]);

type LudoState = {
  tokens: Record<string, number[]>;
  activeSeat: number;
  pendingRoll: number | null;
  turn: number;
};

const canTokenMove = (pos: number, roll: number): boolean =>
  (pos === -1 && roll === 6) || (pos >= 0 && pos + roll <= 57);

const toGlobalSquare = (seat: number, progress: number): number | null => {
  if (progress < 0 || progress >= 52) return null;
  return (SEAT_START[seat % 4]! + progress) % 52;
};

const parseState = (raw: Record<string, unknown>): LudoState => ({
  tokens: (typeof raw.tokens === 'object' && raw.tokens !== null ? structuredClone(raw.tokens as Record<string, number[]>) : {}),
  activeSeat: typeof raw.activeSeat === 'number' ? raw.activeSeat : 0,
  pendingRoll: typeof raw.pendingRoll === 'number' ? raw.pendingRoll : null,
  turn: typeof raw.turn === 'number' ? raw.turn : 0,
});

export const ludoEngine: GameEngine = {
  minPlayers: 2,
  maxPlayers: 4,
  initialState: (ctx): Record<string, unknown> => {
    const tokens: Record<string, number[]> = {};
    for (const id of ctx.playerIds) tokens[id] = [-1, -1, -1, -1];
    return { tokens, activeSeat: 0, pendingRoll: null, turn: 0 };
  },
  applyMove: (rawState, actorId, action, ctx) => {
    if (ctx.playerIds.length < 2) throw new InvalidMoveError('Waiting for another player');
    const parsed = actionSchema.safeParse(action);
    if (!parsed.success) throw new InvalidMoveError('Invalid Ludo action');

    const state = parseState(rawState);
    const activePlayer = ctx.playerIds[state.activeSeat % ctx.playerIds.length];
    if (actorId !== activePlayer) throw new InvalidMoveError('Not your turn');

    const tokens = { ...state.tokens };
    for (const id of ctx.playerIds) {
      if (!tokens[id]) tokens[id] = [-1, -1, -1, -1];
    }
    const myTokens = [...tokens[actorId]!];
    const nextTurn = state.turn + 1;

    if (parsed.data.op === 'ROLL') {
      if (state.pendingRoll !== null) throw new InvalidMoveError('Already rolled this turn');
      const roll = (hashSeed(`${ctx.matchId}:${state.turn}:${actorId}`) % 6) + 1;
      const anyLegal = myTokens.some((pos) => canTokenMove(pos, roll));
      const nextSeat = anyLegal ? state.activeSeat : (state.activeSeat + 1) % ctx.playerIds.length;
      return {
        nextState: { tokens, activeSeat: nextSeat, pendingRoll: anyLegal ? roll : null, turn: nextTurn },
        status: 'ACTIVE',
        winnerId: null,
        turn: nextTurn,
      };
    }

    const roll = state.pendingRoll;
    if (roll === null) throw new InvalidMoveError('Roll the dice first');
    const currentPos = myTokens[parsed.data.tokenIndex];
    if (currentPos === undefined || !canTokenMove(currentPos, roll)) {
      throw new InvalidMoveError('Selected Ludo token cannot move');
    }

    const nextPos = currentPos === -1 ? 0 : currentPos + roll;
    myTokens[parsed.data.tokenIndex] = nextPos;
    tokens[actorId] = myTokens;

    let captured = false;
    const globalSq = toGlobalSquare(state.activeSeat, nextPos);
    if (globalSq !== null && !SAFE_SQUARES.has(globalSq)) {
      ctx.playerIds.forEach((pid, seat) => {
        if (pid === actorId) return;
        tokens[pid] = tokens[pid]!.map((otherPos) =>
          toGlobalSquare(seat, otherPos) === globalSq ? ((captured = true), -1) : otherPos,
        );
      });
    }

    const allHome = myTokens.every((pos) => pos === 57);
    const bonusTurn = roll === 6 || captured || nextPos === 57;
    const nextSeat = allHome || bonusTurn ? state.activeSeat : (state.activeSeat + 1) % ctx.playerIds.length;

    return {
      nextState: { tokens, activeSeat: nextSeat, pendingRoll: null, turn: nextTurn },
      status: allHome ? 'COMPLETED' : 'ACTIVE',
      winnerId: allHome ? actorId : null,
      turn: nextTurn,
    };
  },
  redactForViewer: (state) => state,
};
