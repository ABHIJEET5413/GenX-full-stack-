import { z } from 'zod';

const booleanFlag = z.enum(['true', 'false']).transform((value) => value === 'true');

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  DATABASE_URL: z.string().url().optional(),
  AUTH_DATABASE_URL: z.string().url().optional(),
  JWT_SECRET: z.string().min(32).optional(),
  AUTH_JWT_SECRET: z.string().min(32).optional(),
  AUTH_EMAIL_ENDPOINT: z.string().url().optional(),
  AUTH_EMAIL_AUTHORIZATION: z.string().min(1).optional(),
  AUTH_EMAIL_FROM: z.string().min(1).optional(),
  AUTH_EMAIL_MODE: z.enum(['http', 'mailpit', 'disabled']).optional(),
  MAILPIT_ENDPOINT: z.string().url().optional(),
  AUTH_PUBLIC_URL: z.string().url().default('http://localhost:3000'),
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
  GOOGLE_OAUTH_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_OAUTH_CLIENT_SECRET: z.string().min(1).optional(),
  GITHUB_OAUTH_CLIENT_ID: z.string().min(1).optional(),
  GITHUB_OAUTH_CLIENT_SECRET: z.string().min(1).optional(),
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
  CRON_SECRET: z.string().min(1).optional(),
  AUTH_COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).optional(),
  ENABLE_MOCK_OAUTH: booleanFlag.optional(),
  ENABLE_WEBAUTHN: booleanFlag.optional()
});

export type AuthConfig = z.infer<typeof environmentSchema>;
export const readConfig = (env: NodeJS.ProcessEnv): AuthConfig => environmentSchema.parse(env);
