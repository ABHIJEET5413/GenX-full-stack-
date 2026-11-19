import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { authErrorSchema, loginRequestSchema, registerRequestSchema, verifyEmailRequestSchema } from '@genx/shared-types';
import { DuplicateAccountError, type AuthRepository } from './repository.js';
import { SessionService } from './session-service.js';
import { clearRefreshCookie, readRefreshCookie, serializeRefreshCookie, TokenService } from './tokens.js';

type Dependencies = { repository: AuthRepository; sessions?: SessionService; tokens?: TokenService; secureCookies?: boolean };
const failure = (code: string, message: string, requestId: string) => ({ code, message, requestId });

export const buildApp = ({ repository, sessions, tokens, secureCookies = false }: Dependencies): FastifyInstance => {
  const app = Fastify({ logger: true, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.get('/health/live', { schema: { response: { 200: authErrorSchema } } }, async (request) => failure('LIVE', 'auth service is running', request.id));
  app.get('/health/ready', async (request, reply) => {
    if (await repository.isReady()) return failure('READY', 'auth persistence is ready', request.id);
    return reply.code(503).send(failure('NOT_READY', 'auth persistence is unavailable', request.id));
  });
  app.post('/v1/auth/register', { schema: { body: registerRequestSchema } }, async (request, reply) => {
    try { return reply.code(201).send(await repository.register(registerRequestSchema.parse(request.body))); }
    catch (error: unknown) {
      if (error instanceof DuplicateAccountError) return reply.code(409).send(failure('ACCOUNT_EXISTS', error.message, request.id));
      return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Registration is temporarily unavailable', request.id));
    }
  });
  app.post('/v1/auth/login', { schema: { body: loginRequestSchema } }, async (request, reply) => {
    if (!sessions) return reply.code(503).send(failure('AUTH_SESSIONS_UNAVAILABLE', 'Sessions are temporarily unavailable', request.id));
    const input = loginRequestSchema.parse(request.body);
    const pair = await sessions.login(input.email, input.password);
    if (!pair) return reply.code(401).send(failure('INVALID_CREDENTIALS', 'Invalid email or password', request.id));
    reply.header('set-cookie', serializeRefreshCookie(pair.refreshToken.value, secureCookies));
    return reply.code(200).send({ accessToken: pair.accessToken });
  });
  app.post('/v1/auth/refresh', async (request, reply) => {
    if (!sessions) return reply.code(503).send(failure('AUTH_SESSIONS_UNAVAILABLE', 'Sessions are temporarily unavailable', request.id));
    const refresh = readRefreshCookie(request.headers.cookie);
    if (!refresh) return reply.code(401).send(failure('REFRESH_TOKEN_REQUIRED', 'Refresh token is required', request.id));
    try {
      const pair = await sessions.refresh(decodeURIComponent(refresh));
      reply.header('set-cookie', serializeRefreshCookie(pair.refreshToken.value, secureCookies));
      return reply.code(200).send({ accessToken: pair.accessToken });
    } catch {
      reply.header('set-cookie', clearRefreshCookie(secureCookies));
      return reply.code(401).send(failure('REFRESH_TOKEN_INVALID', 'Refresh token is invalid or reused', request.id));
    }
  });
  app.post('/v1/auth/verify-email', { schema: { body: verifyEmailRequestSchema } }, async (request, reply) => {
    if (!tokens) return reply.code(503).send(failure('AUTH_VERIFICATION_UNAVAILABLE', 'Email verification is temporarily unavailable', request.id));
    try {
      await repository.verifyEmail(await tokens.verifyEmailVerificationToken(verifyEmailRequestSchema.parse(request.body).token));
      return reply.code(204).send();
    } catch { return reply.code(400).send(failure('VERIFICATION_TOKEN_INVALID', 'Verification token is invalid or expired', request.id)); }
  });
  return app;
};
