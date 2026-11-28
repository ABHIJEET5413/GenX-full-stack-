import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  authErrorSchema,
  loginRequestSchema,
  registerRequestSchema,
  sessionParamsSchema,
  totpVerifySchema,
} from '@genx/shared-types';
import { DuplicateAccountError, type AuthRepository } from './repository.js';
import { SessionService, type SessionPair } from './session-service.js';
import { clearRefreshCookie, readRefreshCookie, serializeRefreshCookie, TokenService } from './tokens.js';
import { TotpService } from './totp.js';
import { InMemoryRateLimiter, type RateLimiter } from './rate-limit.js';
import type { ActivityStatusService } from './activity-status.js';
import type { LocationNearbyService } from './location-nearby.js';
import { registerLocationNearbyRoutes } from './routes-location.js';
import { registerV2AuthRoutes } from './routes-v2.js';

type Dependencies = {
  repository: AuthRepository;
  sessions?: SessionService;
  tokens?: TokenService;
  totp?: TotpService;
  rateLimiter?: RateLimiter;
  locationService?: LocationNearbyService;
  activityService?: ActivityStatusService;
  publicUrl?: string;
  secureCookies?: boolean;
  sameSite?: 'lax' | 'strict' | 'none';
  cronSecret?: string;
};

const failure = (code: string, message: string, requestId: string) => ({ code, message, requestId });
const caller = (userId: string | string[] | undefined): string | undefined =>
  typeof userId === 'string' && /^[0-9a-f-]{36}$/i.test(userId) ? userId : undefined;
const readUserAgent = (header: string | string[] | undefined): string | undefined => {
  if (typeof header !== 'string') return undefined;
  const trimmed = header.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 256) : undefined;
};
const emitLoginAlert = async (
  repository: AuthRepository,
  pair: SessionPair,
  method: 'PASSWORD',
  userAgentHeader: string | string[] | undefined
): Promise<void> => {
  const userAgent = readUserAgent(userAgentHeader);
  await repository.recordLoginAlert?.({
    userId: pair.userId,
    sessionId: pair.sessionId,
    method,
    ...(userAgent ? { userAgent } : {})
  });
};

export const buildApp = ({
  repository,
  sessions,
  tokens,
  totp,
  rateLimiter,
  locationService,
  activityService,
  secureCookies = false,
  sameSite,
  cronSecret,
}: Dependencies): FastifyInstance => {
  const effectiveSameSite = sameSite ?? (secureCookies ? 'none' : 'lax');
  const effectiveLimiter = rateLimiter ?? new InMemoryRateLimiter();
  const effectiveCronSecret = cronSecret ?? process.env.CRON_SECRET;
  const app = Fastify({ logger: true, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', { schema: { response: { 200: authErrorSchema } } }, async (request) =>
    failure('LIVE', 'auth service is running', request.id)
  );
  app.get('/health/ready', async (request, reply) => {
    if (await repository.isReady()) return failure('READY', 'auth persistence is ready', request.id);
    return reply.code(503).send(failure('NOT_READY', 'auth persistence is unavailable', request.id));
  });

  app.post('/v1/auth/register', { schema: { body: registerRequestSchema } }, async (request, reply) => {
    let user;
    try {
      user = await repository.register(registerRequestSchema.parse(request.body));
    } catch (error: unknown) {
      if (error instanceof DuplicateAccountError) return reply.code(409).send(failure('ACCOUNT_EXISTS', error.message, request.id));
      return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Registration is temporarily unavailable', request.id));
    }
    return reply.code(201).send(user);
  });

  app.post('/v1/auth/login', { schema: { body: loginRequestSchema } }, async (request, reply) => {
    if (!sessions) return reply.code(503).send(failure('AUTH_SESSIONS_UNAVAILABLE', 'Sessions are temporarily unavailable', request.id));
    const input = loginRequestSchema.parse(request.body);
    let pair: SessionPair | null;
    try {
      pair = await sessions.login(input.email, input.password, async (user) => {
        const credential = await repository.getTotpSecret(user.id);
        return !credential?.verified || (!!input.totpCode && totp?.verify(credential.encryptedSecret, input.totpCode) === true);
      });
    } catch {
      return reply.code(401).send(failure('SECOND_FACTOR_REQUIRED', 'A valid authenticator code is required', request.id));
    }
    if (!pair) return reply.code(401).send(failure('INVALID_CREDENTIALS', 'Invalid email or password', request.id));
    try { await emitLoginAlert(repository, pair, 'PASSWORD', request.headers['user-agent']); }
    catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Login audit persistence is unavailable', request.id)); }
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

  app.post('/v1/auth/totp/enroll', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send(failure('UNAUTHENTICATED', 'Authentication is required', request.id));
    if (!totp) return reply.code(503).send(failure('TOTP_UNAVAILABLE', 'Authenticator setup is temporarily unavailable', request.id));
    try {
      const secret = totp.createSecret();
      await repository.saveTotpSecret(userId, totp.encrypt(secret));
      return { secret, otpauthUrl: `otpauth://totp/GenX:${userId}?secret=${secret}&issuer=GenX&algorithm=SHA1&digits=6&period=30` };
    } catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Authenticator setup is temporarily unavailable', request.id)); }
  });

  app.post('/v1/auth/totp/verify', { schema: { body: totpVerifySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send(failure('UNAUTHENTICATED', 'Authentication is required', request.id));
    if (!totp) return reply.code(503).send(failure('TOTP_UNAVAILABLE', 'Authenticator verification is temporarily unavailable', request.id));
    try {
      const credential = await repository.getTotpSecret(userId);
      if (!credential || !totp.verify(credential.encryptedSecret, totpVerifySchema.parse(request.body).code)) {
        return reply.code(400).send(failure('TOTP_CODE_INVALID', 'Authenticator code is invalid', request.id));
      }
      await repository.verifyTotp(userId);
      return reply.code(204).send();
    } catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Authenticator verification is temporarily unavailable', request.id)); }
  });

  app.get('/v1/auth/sessions', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send(failure('UNAUTHENTICATED', 'Authentication is required', request.id));
    try { return { items: await repository.listSessions(userId) }; }
    catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Sessions are temporarily unavailable', request.id)); }
  });

  app.post('/v1/auth/sessions/:sessionId/revoke', { schema: { params: sessionParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send(failure('UNAUTHENTICATED', 'Authentication is required', request.id));
    try {
      return await repository.revokeSession(userId, sessionParamsSchema.parse(request.params).sessionId)
        ? reply.code(204).send()
        : reply.code(404).send(failure('SESSION_NOT_FOUND', 'Session was not found', request.id));
    } catch { return reply.code(503).send(failure('AUTH_PERSISTENCE_UNAVAILABLE', 'Sessions are temporarily unavailable', request.id)); }
  });

  registerV2AuthRoutes(app, {
    repository,
    rateLimiter: effectiveLimiter,
    secureCookies,
    sameSite: effectiveSameSite,
    ...(sessions ? { sessions } : {}),
    ...(tokens ? { tokens } : {}),
    ...(totp ? { totp } : {}),
    ...(effectiveCronSecret ? { cronSecret: effectiveCronSecret } : {}),
  });

  registerLocationNearbyRoutes(app, {
    ...(locationService ? { locationService } : {}),
    ...(activityService ? { activityService } : {}),
    ...(tokens ? { tokens } : {}),
  });

  return app;
};
