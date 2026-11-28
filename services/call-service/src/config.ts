import { z } from 'zod';
import { booleanFlag, loadEnv, optionalString, port } from '@genx/config';

const callEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port().default(3006),
  CALL_DATABASE_URL: optionalString(),
  STUN_URLS: z.string().default('stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302'),
  TURN_URL: optionalString(),
  TURN_USERNAME: optionalString(),
  TURN_CREDENTIAL: optionalString(),
  TURN_URLS: z.string().default('turn:localhost:3478?transport=udp,turn:localhost:3478?transport=tcp'),
  TURN_SHARED_SECRET: z.string().min(16).default('genx-local-coturn-shared-secret'),
  TURN_TTL_SECONDS: z.coerce.number().int().min(60).max(86400).default(3600),
  ENABLE_LIVEKIT: booleanFlag(),
  LIVEKIT_URL: z.string().default('ws://localhost:7880'),
  LIVEKIT_API_KEY: z.string().default('devkey'),
  LIVEKIT_API_SECRET: z.string().default('devsecret-at-least-32-characters-long'),
});

export type CallConfig = z.infer<typeof callEnvSchema>;
export const readCallConfig = (): CallConfig => loadEnv(callEnvSchema);
