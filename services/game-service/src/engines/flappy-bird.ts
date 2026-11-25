import { z } from 'zod';
import { hashSeed, InvalidMoveError, type GameEngine } from './types.js';

const submitRunSchema = z.object({
  tapTicks: z.array(z.number().int().min(0).max(5_000)).max(1_000),
}).strict();

type RunSummary = { score: number; ticksSurvived: number };
type FlappyState = {
  seed: number;
  runs: Record<string, RunSummary>;
  turn: number;
};

/** Deterministic physics simulation verifying submitted flap ticks server-side. */
export const simulateFlappyRun = (seed: number, tapTicks: number[]): RunSummary => {
  const tapSet = new Set(tapTicks);
  const pipeSpacing = 36;
  const pipeWidth = 5;
  const gapSize = 30;
  const gravity = 0.65;
  const flapVelocity = -4.8;

  let y = 50;
  let velocity = 0;
  let score = 0;

  for (let tick = 0; tick < 2_500; tick += 1) {
    if (tapSet.has(tick)) velocity = flapVelocity;
    velocity += gravity;
    y += velocity;

    if (y <= 0 || y >= 100) {
      return { score, ticksSurvived: tick };
    }

    const pipeIndex = Math.floor((tick - 20) / pipeSpacing);
    if (tick >= 20 && pipeIndex >= 0) {
      const localX = (tick - 20) % pipeSpacing;
      if (localX < pipeWidth) {
        const gapCenter = 25 + (hashSeed(`${seed}:pipe:${pipeIndex}`) % 50);
        if (y < gapCenter - gapSize / 2 || y > gapCenter + gapSize / 2) {
          return { score, ticksSurvived: tick };
        }
      } else if (localX === pipeWidth) {
        score += 1;
      }
    }
  }
  return { score, ticksSurvived: 2_500 };
};

const parseState = (raw: Record<string, unknown>, matchId: string): FlappyState => ({
  seed: typeof raw.seed === 'number' ? raw.seed : hashSeed(matchId),
  runs: (typeof raw.runs === 'object' && raw.runs !== null ? { ...(raw.runs as Record<string, RunSummary>) } : {}),
  turn: typeof raw.turn === 'number' ? raw.turn : 0,
});

export const flappyBirdEngine: GameEngine = {
  minPlayers: 1,
  maxPlayers: 2,
  initialState: (ctx): Record<string, unknown> => ({
    seed: hashSeed(ctx.matchId),
    runs: {},
    turn: 0,
  }),
  applyMove: (rawState, actorId, action, ctx) => {
    if (!ctx.playerIds.includes(actorId)) throw new InvalidMoveError('Only match players can submit runs');
    const parsed = submitRunSchema.safeParse(action);
    if (!parsed.success) throw new InvalidMoveError('Invalid Flappy Bird tap ticks');

    const state = parseState(rawState, ctx.matchId);
    if (state.runs[actorId]) throw new InvalidMoveError('Run already submitted for this match');

    const summary = simulateFlappyRun(state.seed, parsed.data.tapTicks);
    const runs: Record<string, RunSummary> = { ...state.runs, [actorId]: summary };
    const nextTurn = state.turn + 1;

    const needed = ctx.mode === 'SOLO' ? 1 : Math.max(2, ctx.playerIds.length);
    const finished = ctx.playerIds.length >= needed && ctx.playerIds.every((id) => Boolean(runs[id]));

    let winnerId: string | null = null;
    if (finished) {
      if (ctx.mode === 'SOLO') {
        winnerId = actorId;
      } else {
        const [p0, p1] = ctx.playerIds;
        if (p0 && p1 && runs[p0] && runs[p1]) {
          if (runs[p0].score > runs[p1].score) winnerId = p0;
          else if (runs[p1].score > runs[p0].score) winnerId = p1;
          else if (runs[p0].ticksSurvived > runs[p1].ticksSurvived) winnerId = p0;
          else if (runs[p1].ticksSurvived > runs[p0].ticksSurvived) winnerId = p1;
        }
      }
    }

    return {
      nextState: { seed: state.seed, runs, turn: nextTurn },
      status: finished ? 'COMPLETED' : 'ACTIVE',
      winnerId,
      turn: nextTurn,
    };
  },
  redactForViewer: (state) => state,
};
