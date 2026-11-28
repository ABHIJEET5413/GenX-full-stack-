import { z } from 'zod';
import { booleanFlag, loadEnv, optionalString, port } from '@genx/config';

const searchEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: port().default(3005),
  SEARCH_DATABASE_URL: optionalString(),
  ENABLE_MEILISEARCH: booleanFlag(),
  MEILISEARCH_URL: z.string().url().default('http://localhost:7700'),
  MEILISEARCH_API_KEY: optionalString(),
  ENABLE_OBJECT_STORAGE: booleanFlag(),
  OBJECT_STORAGE_ENDPOINT: optionalString(),
  OBJECT_STORAGE_BUCKET: optionalString(),
  OBJECT_STORAGE_ACCESS_KEY: optionalString(),
  OBJECT_STORAGE_SECRET_KEY: optionalString(),
  OBJECT_STORAGE_REGION: optionalString(),
});

export type SearchConfig = z.infer<typeof searchEnvSchema>;
export const readSearchConfig = (): SearchConfig => loadEnv(searchEnvSchema);
