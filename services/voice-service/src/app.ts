import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify';
import { serializerCompiler, validatorCompiler } from '@fastify/type-provider-zod';
import { correlationId, createLogger } from '@genx/logger';
import type { VoiceLiveKitTokenService } from './livekit.js';
import type { VoiceRateLimiter } from './rate-limit.js';
import { VoiceError, type VoiceRepository } from './repository.js';
import { registerVoiceProfileAndEconomyRoutes } from './routes-profile.js';
import { registerVoiceRoomRoutes } from './routes-rooms.js';

export type VoiceAppDeps = {
  repository: VoiceRepository;
  rateLimiter: VoiceRateLimiter;
  livekit?: VoiceLiveKitTokenService | undefined;
  enabled?: boolean;
};

export const buildApp = ({ repository, rateLimiter, livekit, enabled = false }: VoiceAppDeps): FastifyInstance => {
  const logger = createLogger({ service: 'voice-service' });
  const app = Fastify({ logger: true, genReqId: () => correlationId() });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok', service: 'voice-service', enabled }));
  app.get('/health/ready', async (_req, reply) => {
    const ok = await repository.ready();
    return reply.code(ok ? 200 : 503).send({ status: ok ? 'ready' : 'unavailable', service: 'voice-service', enabled });
  });

  const requireVoiceActor = (
    request: FastifyRequest,
    reply: FastifyReply,
  ): { userId: string; accountAgeYears: number | null } | null => {
    if (!enabled) {
      reply.code(404).send({ code: 'VOICE_ROOMS_DISABLED', message: 'Voice Rooms is not enabled on this environment.' });
      return null;
    }
    const userId = request.headers['x-genx-user-id'];
    if (typeof userId !== 'string' || !userId.trim()) {
      reply.code(401).send({ code: 'UNAUTHENTICATED', message: 'Sign in required.' });
      return null;
    }
    const acctType = request.headers['x-genx-account-type'];
    if (acctType === 'ANONYMOUS') {
      reply.code(403).send({ code: 'VOICE_ROOMS_GUEST_FORBIDDEN', message: 'Guest accounts cannot enter Voice Rooms. Complete your account first.' });
      return null;
    }
    if (request.headers['x-genx-is-teen'] === 'true') {
      reply.code(403).send({ code: 'VOICE_ROOMS_UNDER_18', message: 'Voice Rooms is strictly 18+.' });
      return null;
    }
    const rawAge = request.headers['x-genx-account-age-years'];
    const parsedAge = typeof rawAge === 'string' && rawAge.trim() ? Number(rawAge) : NaN;
    const accountAgeYears = Number.isInteger(parsedAge) && parsedAge > 0 && parsedAge <= 120 ? parsedAge : null;
    if (accountAgeYears !== null && accountAgeYears < 18) {
      reply.code(403).send({ code: 'VOICE_ROOMS_UNDER_18', message: 'Voice Rooms is strictly 18+.' });
      return null;
    }
    return { userId: userId.trim(), accountAgeYears };
  };

  const handleVoiceErr = (reply: FastifyReply, err: unknown): FastifyReply => {
    if (err instanceof VoiceError) {
      if (err.retryAfterSeconds) reply.header('retry-after', String(err.retryAfterSeconds));
      return reply.code(err.statusCode).send({
        code: err.code,
        message: err.message,
        ...(err.retryAfterSeconds ? { retryAfterSeconds: err.retryAfterSeconds } : {}),
      });
    }
    requestErrorLog(logger, err);
    return reply.code(500).send({ code: 'VOICE_INTERNAL_ERROR', message: 'Unexpected Voice Rooms error.' });
  };

  const helpers = { requireVoiceActor, handleVoiceErr };
  registerVoiceProfileAndEconomyRoutes(app, repository, rateLimiter, helpers);
  registerVoiceRoomRoutes(app, repository, rateLimiter, livekit, helpers);

  return app;
};

function requestErrorLog(logger: ReturnType<typeof createLogger>, err: unknown): void {
  logger.error({ err }, 'voice-service unhandled error');
}
