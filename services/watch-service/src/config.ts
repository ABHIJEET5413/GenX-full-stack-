import { z } from 'zod';
import { booleanFlag, loadEnv, optionalString, port } from '@genx/config';

const watchEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port().default(3008),
  WATCH_DATABASE_URL: optionalString(),
  REDIS_URL: optionalString(),
  ENABLE_LIVEKIT: booleanFlag().default(false),
  LIVEKIT_URL: optionalString(),
  LIVEKIT_API_KEY: optionalString(),
  LIVEKIT_API_SECRET: optionalString(),
});

export type WatchConfig = z.infer<typeof watchEnvSchema>;
export const readWatchConfig = (): WatchConfig => loadEnv(watchEnvSchema);
