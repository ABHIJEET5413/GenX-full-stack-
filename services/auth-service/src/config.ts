import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  AUTH_DATABASE_URL: z.string().url().optional(),
  AUTH_JWT_SECRET: z.string().min(32).optional()
});

export type AuthConfig = z.infer<typeof environmentSchema>;
export const readConfig = (env: NodeJS.ProcessEnv): AuthConfig => environmentSchema.parse(env);
