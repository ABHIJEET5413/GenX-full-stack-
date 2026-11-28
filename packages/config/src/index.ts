import { z, type ZodType } from 'zod';

export interface EnvFieldError {
  path: string;
  message: string;
}

export class EnvValidationError extends Error {
  readonly fields: readonly EnvFieldError[];

  constructor(fields: readonly EnvFieldError[]) {
    const details = fields.map((f) => `  - ${f.path}: ${f.message}`).join('\n');
    super(`Invalid environment configuration:\n${details}`);
    this.name = 'EnvValidationError';
    this.fields = fields;
  }
}

export function loadEnv<T>(schema: ZodType<T>): T {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => ({
      path: issue.path.length > 0 ? issue.path.join('.') : '<root>',
      message: issue.message,
    }));
    throw new EnvValidationError(fields);
  }
  return parsed.data;
}

export function requiredString(name?: string) {
  return name
    ? z.string({ error: `${name} is required` }).min(1, `${name} must not be empty`)
    : z.string().min(1);
}

export function optionalString() {
  return z.string().optional();
}

export function requiredUrl(name?: string) {
  return name
    ? z.string({ error: `${name} is required` }).url(`${name} must be a valid URL`)
    : z.string().url();
}

export function port() {
  return z.coerce.number().int().min(1).max(65535);
}

export function booleanFlag() {
  return z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true');
}

export { S3DownloadUrlSigner, type MediaUrlSignerConfig } from './s3-presign.js';
