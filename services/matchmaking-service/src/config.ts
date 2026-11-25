import { z } from 'zod';
import { booleanFlag, loadEnv, optionalString, port } from '@genx/config';

const matchmakingEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port().default(3010),
  MATCHMAKING_DATABASE_URL: optionalString(),
  REDIS_URL: optionalString(),
  ENABLE_REDIS_MATCHMAKING: booleanFlag(),
});

export type MatchmakingConfig = z.infer<typeof matchmakingEnvSchema>;
export const readMatchmakingConfig = (): MatchmakingConfig => loadEnv(matchmakingEnvSchema);
