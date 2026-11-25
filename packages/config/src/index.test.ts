import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import {
  EnvValidationError,
  booleanFlag,
  loadEnv,
  optionalString,
  port,
  requiredString,
  requiredUrl,
} from './index.js';

describe('@genx/config loadEnv', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('parses valid environment variables with helpers', () => {
    vi.stubEnv('APP_NAME', 'genx');
    vi.stubEnv('API_URL', 'https://api.genx.dev');
    vi.stubEnv('PORT', '4000');
    vi.stubEnv('ENABLE_METRICS', 'true');

    const schema = z.object({
      APP_NAME: requiredString('APP_NAME'),
      OPTIONAL_NOTE: optionalString(),
      API_URL: requiredUrl('API_URL'),
      PORT: port(),
      ENABLE_METRICS: booleanFlag(),
      ENABLE_DEBUG: booleanFlag(),
    });

    const env = loadEnv(schema);

    expect(env).toEqual({
      APP_NAME: 'genx',
      OPTIONAL_NOTE: undefined,
      API_URL: 'https://api.genx.dev',
      PORT: 4000,
      ENABLE_METRICS: true,
      ENABLE_DEBUG: false,
    });
  });

  it('throws a structured error listing all invalid fields on failure', () => {
    vi.stubEnv('APP_NAME', '');
    vi.stubEnv('API_URL', 'not-a-url');
    vi.stubEnv('PORT', '99999');
    vi.stubEnv('ENABLE_METRICS', 'yes');

    const schema = z.object({
      APP_NAME: requiredString('APP_NAME'),
      MISSING_SECRET: requiredString('MISSING_SECRET'),
      API_URL: requiredUrl('API_URL'),
      PORT: port(),
      ENABLE_METRICS: booleanFlag(),
    });

    let caught: unknown;
    try {
      loadEnv(schema);
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(EnvValidationError);
    const err = caught as EnvValidationError;
    const fieldPaths = err.fields.map((f) => f.path);
    expect(fieldPaths).toEqual(
      expect.arrayContaining(['APP_NAME', 'MISSING_SECRET', 'API_URL', 'PORT', 'ENABLE_METRICS']),
    );
    expect(err.message).toContain('APP_NAME');
    expect(err.message).toContain('MISSING_SECRET');
    expect(err.message).toContain('API_URL');
    expect(err.message).toContain('PORT');
    expect(err.message).toContain('ENABLE_METRICS');
  });
});
