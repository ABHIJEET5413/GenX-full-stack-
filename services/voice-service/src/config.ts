import { z } from 'zod';
import { booleanFlag, loadEnv, optionalString, port } from '@genx/config';

const schema = z.object({
  PORT: port().default(3014),
  ENABLE_VOICE_ROOMS: optionalString(),
  VOICE_DATABASE_URL: optionalString(),
  WATCH_DATABASE_URL: optionalString(),
  DATABASE_URL: optionalString(),
  REDIS_URL: optionalString(),
  ENABLE_LIVEKIT: booleanFlag(),
  LIVEKIT_URL: optionalString(),
  LIVEKIT_API_KEY: optionalString(),
  LIVEKIT_API_SECRET: optionalString(),
  VOICE_ECONOMY_CONFIG_JSON: optionalString(),
});

export type VoiceServiceConfig = Omit<z.infer<typeof schema>, 'ENABLE_VOICE_ROOMS'> & {
  ENABLE_VOICE_ROOMS: boolean;
  RESOLVED_VOICE_DATABASE_URL: string | undefined;
};

function withVoiceSchema(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const u = new URL(rawUrl);
    u.searchParams.set('schema', 'voice');
    return u.toString();
  } catch {
    return rawUrl;
  }
}

export const readVoiceConfig = (): VoiceServiceConfig => {
  const raw = loadEnv(schema);
  return {
    ...raw,
    ENABLE_VOICE_ROOMS: raw.ENABLE_VOICE_ROOMS !== 'false',
    RESOLVED_VOICE_DATABASE_URL:
      raw.VOICE_DATABASE_URL ?? withVoiceSchema(raw.WATCH_DATABASE_URL ?? raw.DATABASE_URL),
  };
};
