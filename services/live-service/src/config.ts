import { z } from 'zod';
import { loadEnv, optionalString, port } from '@genx/config';

const liveEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port().default(3007),
  LIVE_DATABASE_URL: optionalString(),
  LIVEKIT_URL: z.string().default('ws://localhost:7880'),
  LIVEKIT_API_KEY: z.string().default('devkey'),
  LIVEKIT_API_SECRET: z.string().default('devsecret-at-least-32-characters-long'),
  EGRESS_BASE_URL: z.string().url().default('http://localhost:4566/genx-media/replays'),
});

export type LiveConfig = z.infer<typeof liveEnvSchema>;
export const readLiveConfig = (): LiveConfig => loadEnv(liveEnvSchema);
