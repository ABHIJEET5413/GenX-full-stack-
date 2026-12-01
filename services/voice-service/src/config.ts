import { z } from 'zod';
import { booleanFlag, loadEnv, optionalString, port } from '@genx/config';

const schema = z.object({
  PORT: port().default(3014),
  ENABLE_VOICE_ROOMS: booleanFlag(),
  VOICE_DATABASE_URL: optionalString(),
  REDIS_URL: optionalString(),
  ENABLE_LIVEKIT: booleanFlag(),
  LIVEKIT_URL: optionalString(),
  LIVEKIT_API_KEY: optionalString(),
  LIVEKIT_API_SECRET: optionalString(),
  VOICE_ECONOMY_CONFIG_JSON: optionalString(),
});

export type VoiceServiceConfig = z.infer<typeof schema>;

export const readVoiceConfig = (): VoiceServiceConfig => loadEnv(schema);
