import { chessEngine } from './chess.js';
import { flappyBirdEngine } from './flappy-bird.js';
import { guessTheWordEngine } from './guess-the-word.js';
import { ludoEngine } from './ludo.js';
import { rockPaperScissorsEngine } from './rock-paper-scissors.js';
import { ticTacToeEngine } from './tic-tac-toe.js';
import type { GameEngine, GameKind } from './types.js';

export { chessEngine } from './chess.js';
export { flappyBirdEngine } from './flappy-bird.js';
export { guessTheWordEngine } from './guess-the-word.js';
export { ludoEngine } from './ludo.js';
export { rockPaperScissorsEngine } from './rock-paper-scissors.js';
export { ticTacToeEngine } from './tic-tac-toe.js';

export const ENGINE_REGISTRY: Record<GameKind, GameEngine> = {
  TIC_TAC_TOE: ticTacToeEngine,
  ROCK_PAPER_SCISSORS: rockPaperScissorsEngine,
  GUESS_THE_WORD: guessTheWordEngine,
  CHESS: chessEngine,
  LUDO: ludoEngine,
  FLAPPY_BIRD: flappyBirdEngine,
};

export * from './types.js';
export { scoreWordGuess } from './guess-the-word.js';
export { simulateFlappyRun } from './flappy-bird.js';
