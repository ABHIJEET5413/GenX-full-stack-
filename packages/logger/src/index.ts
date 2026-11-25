import { randomUUID } from 'node:crypto';
import pino, { type DestinationStream, type Logger as PinoLogger } from 'pino';

export type Logger = PinoLogger;

export interface LoggerOptions {
  service?: string;
  level?: string;
  requestId?: string;
  redact?: string[];
  destination?: DestinationStream;
}

const DEFAULT_REDACT_FIELDS = [
  'password',
  'token',
  'secret',
  'authorization',
  'cookie',
] as const;

export function correlationId(): string {
  return randomUUID();
}

export function createLogger(options: LoggerOptions = {}): Logger {
  const level = options.level ?? process.env['LOG_LEVEL'] ?? 'info';
  const service = options.service ?? 'genx';
  const base: Record<string, string> = { service };

  if (options.requestId) {
    base['requestId'] = options.requestId;
  }

  const redactPaths = [
    ...DEFAULT_REDACT_FIELDS,
    ...DEFAULT_REDACT_FIELDS.map((field) => `*.${field}`),
    ...(options.redact ?? []),
  ];

  const pinoOptions = {
    level,
    base,
    formatters: {
      level: (label: string) => ({ level: label }),
    },
    redact: {
      paths: redactPaths,
      censor: '[REDACTED]',
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  };

  return options.destination
    ? pino(pinoOptions, options.destination)
    : pino(pinoOptions);
}

export function withCorrelationId(logger: Logger, requestId = correlationId()): Logger {
  return logger.child({ requestId });
}
