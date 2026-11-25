import { z } from 'zod';
import { booleanFlag, loadEnv, optionalString, port } from '@genx/config';

const gameEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port().default(3009),
  GAME_DATABASE_URL: optionalString(),
  REDIS_URL: optionalString(),
  ENABLE_REDIS_GAME_STATE: booleanFlag(),
});

export type GameConfig = z.infer<typeof gameEnvSchema>;
export const readGameConfig = (): GameConfig => loadEnv(gameEnvSchema);
