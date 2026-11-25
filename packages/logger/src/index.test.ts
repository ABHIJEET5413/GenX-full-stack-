import { PassThrough } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { correlationId, createLogger, withCorrelationId } from './index.js';

describe('@genx/logger', () => {
  it('returns a logger with expected logging methods', () => {
    const logger = createLogger({ service: 'test-service' });

    expect(typeof logger.info).toBe('function');
    expect(typeof logger.error).toBe('function');
    expect(typeof logger.warn).toBe('function');
    expect(typeof logger.debug).toBe('function');
    expect(typeof logger.child).toBe('function');
  });

  it('logs JSON with service label, correlation ID, and redacted sensitive fields', () => {
    const chunks: string[] = [];
    const destination = new PassThrough();
    destination.on('data', (chunk: Buffer) => {
      chunks.push(chunk.toString('utf8'));
    });

    const logger = createLogger({ service: 'auth-service', level: 'debug', destination });
    const reqId = correlationId();
    const child = withCorrelationId(logger, reqId);

    child.info(
      {
        password: 'plain-password',
        token: 'jwt-token',
        secret: 'top-secret',
        authorization: 'Bearer abc',
        cookie: 'session=xyz',
        safe: 'ok',
      },
      'request handled',
    );

    expect(reqId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    const entry = JSON.parse(chunks.join('').trim()) as Record<string, unknown>;
    expect(entry['service']).toBe('auth-service');
    expect(entry['requestId']).toBe(reqId);
    expect(entry['level']).toBe('info');
    expect(entry['msg']).toBe('request handled');
    expect(entry['password']).toBe('[REDACTED]');
    expect(entry['token']).toBe('[REDACTED]');
    expect(entry['secret']).toBe('[REDACTED]');
    expect(entry['authorization']).toBe('[REDACTED]');
    expect(entry['cookie']).toBe('[REDACTED]');
    expect(entry['safe']).toBe('ok');
  });
});
