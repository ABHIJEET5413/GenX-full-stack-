import { z } from 'zod';
import { booleanFlag, loadEnv, optionalString, port } from '@genx/config';

const recEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port().default(3012),
  RECOMMENDATION_DATABASE_URL: optionalString(),
  ENABLE_CREATOR_MONETIZATION: booleanFlag(),
  ENABLE_EXPERIMENT_RERANK: booleanFlag(),
});

export type RecommendationConfig = z.infer<typeof recEnvSchema>;
export const readRecommendationConfig = (): RecommendationConfig => loadEnv(recEnvSchema);
