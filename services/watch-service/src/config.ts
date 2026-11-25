import { z } from 'zod';
import { loadEnv, optionalString, port } from '@genx/config';

const watchEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port().default(3008),
  WATCH_DATABASE_URL: optionalString(),
});

export type WatchConfig = z.infer<typeof watchEnvSchema>;
export const readWatchConfig = (): WatchConfig => loadEnv(watchEnvSchema);
