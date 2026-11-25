import { z } from 'zod';
import { booleanFlag, loadEnv, optionalString, port } from '@genx/config';

const communityEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port().default(3011),
  COMMUNITY_DATABASE_URL: optionalString(),
  ENABLE_MARKETPLACE_LITE: booleanFlag(),
});

export type CommunityConfig = z.infer<typeof communityEnvSchema>;
export const readCommunityConfig = (): CommunityConfig => loadEnv(communityEnvSchema);
