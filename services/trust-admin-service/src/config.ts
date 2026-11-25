import { z } from 'zod';
import { loadEnv, optionalString, port } from '@genx/config';

const trustEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port().default(3013),
  TRUST_DATABASE_URL: optionalString(),
});

export type TrustConfig = z.infer<typeof trustEnvSchema>;
export const readTrustConfig = (): TrustConfig => loadEnv(trustEnvSchema);
