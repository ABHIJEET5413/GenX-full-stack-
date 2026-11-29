import { createHash, timingSafeEqual } from 'node:crypto';
import argon2 from 'argon2';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
  authAnonymousSchema,
  authCompleteAccountSchema,
  authLoginV2Schema,
  authSignupSchema,
} from '@genx/shared-types';
import { runSessionCleanupOnce } from './cleanup-job.js';
import { InMemoryRateLimiter, type RateLimiter } from '@genx/resilience';
import {
  AccountNotAnonymousError,
  AnonymousExpiredError,
  DuplicateAccountError,
  type AuthRepository,
  type AuthUserDto,
} from './repository.js';
import { extractClientMeta, extractSessionToken } from './routes-sessions.js';
import type { SessionService } from './session-service.js';
import {
  clearRefreshCookie,
  clearSessionCookie,
  readRefreshCookie,
  serializeRefreshCookie,
  serializeSessionCookie,
  type CookieSameSite,
  type TokenService,
} from './tokens.js';
import type { TotpService } from './totp.js';

const ANONYMOUS_LIFETIME_MS = 24 * 60 * 60 * 1000;
const COOKIE_REISSUE_AGE_MS = 60 * 60 * 1_000;
const ARGON2_OPTS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export type V2AuthRouteDeps = {
  repository: AuthRepository;
  sessions?: SessionService;
  tokens?: TokenService;
  totp?: TotpService;
  rateLimiter?: RateLimiter;
  cronSecret?: string;
  secureCookies: boolean;
  sameSite: CookieSameSite;
};

const errBody = (code: string, message: string, requestId: string) => ({ code, message, requestId });

const serializeUser = (user: AuthUserDto) => ({
  id: user.id,
  username: user.username,
  accountType: user.accountType,
  name: user.name,
  email: user.email,
  emailVerified: user.emailVerified,
  dob: user.dob ? user.dob.toISOString().slice(0, 10) : null,
  expiresAt: user.expiresAt ? user.expiresAt.toISOString() : null,
  createdAt: user.createdAt.toISOString(),
  isTeen: user.isTeen,
});

const safeSecretMatch = (expected: string, actual: string): boolean =>
  timingSafeEqual(createHash('sha256').update(expected).digest(), createHash('sha256').update(actual).digest());

export const registerV2AuthRoutes = (app: FastifyInstance, deps: V2AuthRouteDeps): void => {
  const { repository, sessions, tokens, totp, secureCookies, sameSite, cronSecret } = deps;
  const limiter = deps.rateLimiter ?? new InMemoryRateLimiter();

  const attachCookies = (
    reply: FastifyReply,
    accessToken: string,
    refreshToken: string,
    maxAgeSeconds?: number,
  ) => {
    reply.header('set-cookie', [
      serializeSessionCookie(accessToken, secureCookies, maxAgeSeconds, sameSite),
      serializeRefreshCookie(refreshToken, secureCookies, sameSite, maxAgeSeconds),
    ]);
  };

  const clearCookies = (reply: FastifyReply) => {
    reply.header('set-cookie', [
      clearSessionCookie(secureCookies, sameSite),
      clearRefreshCookie(secureCookies, sameSite),
    ]);
  };

  const handleSignup = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!repository.signupNormal || !sessions) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Authentication storage is unavailable', request.id));
    }
    const rate = await limiter.consume(`signup:ip:${request.ip}`, 20, 15 * 60_000);
    if (!rate.allowed) {
      reply.header('retry-after', String(rate.retryAfterSeconds));
      return reply.code(429).send(errBody('RATE_LIMITED', 'Too many signup attempts. Try again shortly.', request.id));
    }

    const input = authSignupSchema.parse(request.body);
    try {
      const passwordHash = await argon2.hash(input.password, ARGON2_OPTS);
      const user = await repository.signupNormal({
        name: input.name,
        username: input.username,
        dob: input.dob,
        email: input.email,
        passwordHash,
      });

      const issued = await sessions.issueForUser(
        {
          id: user.id,
          email: user.email ?? '',
          username: user.username,
          isTeen: user.isTeen,
          accountType: 'NORMAL',
          expiresAt: null,
        },
        extractClientMeta(request),
      );
      attachCookies(reply, issued.accessToken, issued.refreshToken.value);
      return reply.code(201).send({
        user: serializeUser(user),
        accessToken: issued.accessToken,
        expiresAt: issued.refreshToken.expiresAt.toISOString(),
      });
    } catch (error) {
      if (error instanceof DuplicateAccountError) {
        return reply.code(409).send(errBody('ACCOUNT_EXISTS', error.message, request.id));
      }
      if (error instanceof Error && error.message === 'AUTH_PERSISTENCE_UNAVAILABLE') {
        return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', error.message, request.id));
      }
      throw error;
    }
  };

  const handleAnonymous = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!repository.createAnonymousUser || !sessions) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Authentication storage is unavailable', request.id));
    }
    const rate = await limiter.consume(`anon:ip:${request.ip}`, 20, 15 * 60_000);
    if (!rate.allowed) {
      reply.header('retry-after', String(rate.retryAfterSeconds));
      return reply.code(429).send(errBody('RATE_LIMITED', 'Too many guest sessions created from this network.', request.id));
    }

    const input = authAnonymousSchema.parse(request.body);
    const expiresAt = new Date(Date.now() + ANONYMOUS_LIFETIME_MS);

    try {
      const user = await repository.createAnonymousUser({ username: input.username, expiresAt });
      const issued = await sessions.issueForUser(
        {
          id: user.id,
          email: '',
          username: user.username,
          isTeen: false,
          accountType: 'ANONYMOUS',
          expiresAt,
        },
        extractClientMeta(request),
      );
      const ttlSeconds = Math.max(1, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
      attachCookies(reply, issued.accessToken, issued.refreshToken.value, ttlSeconds);
      return reply.code(201).send({
        user: serializeUser(user),
        accessToken: issued.accessToken,
        expiresAt: expiresAt.toISOString(),
      });
    } catch (error) {
      if (error instanceof DuplicateAccountError) {
        return reply.code(409).send(errBody('USERNAME_TAKEN', error.message, request.id));
      }
      throw error;
    }
  };

  const handleLoginV2 = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!repository.authenticateIdentifier || !sessions) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Authentication storage is unavailable', request.id));
    }

    const input = authLoginV2Schema.parse(request.body);
    const normalizedId = input.identifier.trim().toLowerCase();
    const [ipRate, idRate] = await Promise.all([
      limiter.consume(`login:ip:${request.ip}`, 30, 15 * 60_000),
      limiter.consume(`login:id:${normalizedId}`, 10, 15 * 60_000),
    ]);
    if (!ipRate.allowed || !idRate.allowed) {
      const retryAfter = Math.max(ipRate.retryAfterSeconds, idRate.retryAfterSeconds);
      reply.header('retry-after', String(retryAfter));
      return reply.code(429).send(errBody('RATE_LIMITED', 'Too many sign-in attempts. Please wait and try again.', request.id));
    }

    const outcome = await repository.authenticateIdentifier(input.identifier, input.password);
    if (outcome.status !== 'OK') {
      return reply.code(401).send(errBody('INVALID_CREDENTIALS', 'Invalid credentials', request.id));
    }

    const credential = await repository.getTotpSecret(outcome.user.id);
    if (credential?.verified && (!input.totpCode || totp?.verify(credential.encryptedSecret, input.totpCode) !== true)) {
      return reply.code(401).send(errBody('SECOND_FACTOR_REQUIRED', 'A valid authenticator code is required', request.id));
    }

    const issued = await sessions.issueForUser(
      {
        id: outcome.user.id,
        email: outcome.user.email ?? '',
        username: outcome.user.username,
        isTeen: outcome.user.isTeen,
        accountType: outcome.user.accountType,
        expiresAt: outcome.user.expiresAt,
      },
      extractClientMeta(request),
    );
    const anonTtl = outcome.user.accountType === 'ANONYMOUS' && outcome.user.expiresAt
      ? Math.max(1, Math.floor((outcome.user.expiresAt.getTime() - Date.now()) / 1000))
      : undefined;
    attachCookies(reply, issued.accessToken, issued.refreshToken.value, anonTtl);
    if (repository.recordLoginAlert) {
      await repository.recordLoginAlert({
        userId: outcome.user.id,
        sessionId: issued.sessionId,
        method: 'PASSWORD',
        ...(typeof request.headers['user-agent'] === 'string' ? { userAgent: request.headers['user-agent'] } : {}),
      });
    }
    return reply.code(200).send({
      user: serializeUser(outcome.user),
      accessToken: issued.accessToken,
      expiresAt: issued.refreshToken.expiresAt.toISOString(),
    });
  };

  const handleCompleteAccount = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!repository.completeAnonymousAccount || !sessions || !tokens) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Authentication storage is unavailable', request.id));
    }

    const rawToken = extractSessionToken(request);
    if (!rawToken) {
      return reply.code(401).send(errBody('UNAUTHORIZED', 'Authentication required', request.id));
    }

    let subjectId: string;
    try {
      const claims = await tokens.verifySessionAccessToken(rawToken);
      subjectId = claims.subject;
    } catch {
      clearCookies(reply);
      return reply.code(401).send(errBody('SESSION_EXPIRED', 'Guest session expired or invalid', request.id));
    }

    const rate = await limiter.consume(`complete:user:${subjectId}`, 15, 15 * 60_000);
    if (!rate.allowed) {
      reply.header('retry-after', String(rate.retryAfterSeconds));
      return reply.code(429).send(errBody('RATE_LIMITED', 'Too many upgrade attempts. Please try again shortly.', request.id));
    }

    const input = authCompleteAccountSchema.parse(request.body);
    try {
      const passwordHash = await argon2.hash(input.password, ARGON2_OPTS);
      const upgraded = await repository.completeAnonymousAccount({
        userId: subjectId,
        name: input.name,
        dob: input.dob,
        email: input.email,
        passwordHash,
      });

      const issued = await sessions.issueForUser(
        {
          id: upgraded.id,
          email: upgraded.email ?? '',
          username: upgraded.username,
          isTeen: upgraded.isTeen,
          accountType: 'NORMAL',
          expiresAt: null,
        },
        extractClientMeta(request),
      );
      attachCookies(reply, issued.accessToken, issued.refreshToken.value);
      return reply.code(200).send({
        upgraded: true,
        user: serializeUser(upgraded),
        accessToken: issued.accessToken,
        expiresAt: issued.refreshToken.expiresAt.toISOString(),
      });
    } catch (error) {
      if (error instanceof AnonymousExpiredError) {
        clearCookies(reply);
        return reply.code(401).send(errBody('ANONYMOUS_EXPIRED', error.message, request.id));
      }
      if (error instanceof AccountNotAnonymousError) {
        return reply.code(400).send(errBody('ACCOUNT_ALREADY_NORMAL', error.message, request.id));
      }
      if (error instanceof DuplicateAccountError) {
        return reply.code(409).send(errBody('ACCOUNT_EXISTS', error.message, request.id));
      }
      throw error;
    }
  };

  const handleLogout = async (request: FastifyRequest, reply: FastifyReply) => {
    const rawToken = extractSessionToken(request);
    if (rawToken && tokens && repository.revokeSessionById) {
      const claims = await tokens.verifySessionAccessToken(rawToken).catch(() => null);
      if (claims?.sessionId) {
        await repository.revokeSessionById(claims.sessionId).catch(() => undefined);
      }
    }
    const refresh = readRefreshCookie(request.headers.cookie);
    if (refresh && tokens && repository.revokeSessionByRefreshHash) {
      await repository.revokeSessionByRefreshHash(tokens.digestRefreshToken(refresh)).catch(() => undefined);
    }
    clearCookies(reply);
    return reply.code(200).send({ ok: true });
  };

  const handleMe = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!tokens || !repository.findUserById) {
      return reply.code(503).send(errBody('AUTH_PERSISTENCE_UNAVAILABLE', 'Authentication storage is unavailable', request.id));
    }

    const rawToken = extractSessionToken(request);
    if (!rawToken) {
      return reply.code(401).send(errBody('UNAUTHORIZED', 'Not authenticated', request.id));
    }

    try {
      const claims = await tokens.verifySessionAccessToken(rawToken);
      let user: AuthUserDto | null = null;
      if (repository.validateAndTouchSession) {
        const checked = await repository.validateAndTouchSession(claims.sessionId, extractClientMeta(request));
        if (checked.status !== 'VALID') {
          clearCookies(reply);
          return reply.code(401).send(errBody(checked.reason, 'Session expired or invalid', request.id));
        }
        user = checked.user;
        if (user.accountType === 'NORMAL' && Date.now() - claims.issuedAtMs >= COOKIE_REISSUE_AGE_MS) {
          const freshAccess = await tokens.issueAccessToken({
            subject: user.id,
            sessionId: checked.sessionId,
            isTeen: user.isTeen,
            accountType: 'NORMAL',
            expiresAt: null,
          });
          reply.header('set-cookie', serializeSessionCookie(freshAccess, secureCookies, undefined, sameSite));
        }
      } else {
        user = await repository.findUserById(claims.subject);
      }
      if (!user) {
        clearCookies(reply);
        return reply.code(401).send(errBody('UNAUTHORIZED', 'Account no longer exists', request.id));
      }
      if (user.accountType === 'ANONYMOUS' && (!user.expiresAt || user.expiresAt.getTime() <= Date.now())) {
        clearCookies(reply);
        return reply.code(401).send(errBody('ANONYMOUS_EXPIRED', 'Guest account has expired', request.id));
      }
      return reply.code(200).send({ user: serializeUser(user) });
    } catch {
      clearCookies(reply);
      return reply.code(401).send(errBody('SESSION_EXPIRED', 'Session expired or invalid', request.id));
    }
  };

  const handleCronCleanup = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!cronSecret) {
      return reply.code(503).send(errBody('CRON_NOT_CONFIGURED', 'Cron secret not configured', request.id));
    }
    const header = typeof request.headers['x-cron-secret'] === 'string' ? request.headers['x-cron-secret'].trim() : '';
    if (!header || !safeSecretMatch(cronSecret, header)) {
      return reply.code(401).send(errBody('UNAUTHORIZED', 'Invalid cron secret', request.id));
    }
    const res = await runSessionCleanupOnce(repository);
    return reply.code(200).send({ ok: true, deletedCount: res.deletedUsers, deletedSessionsCount: res.deletedSessions });
  };

  for (const prefix of ['/auth', '/v1/auth']) {
    app.post(`${prefix}/signup`, { schema: { body: authSignupSchema } }, handleSignup);
    app.post(`${prefix}/anonymous`, { schema: { body: authAnonymousSchema } }, handleAnonymous);
    app.post(`${prefix}/complete-account`, { schema: { body: authCompleteAccountSchema } }, handleCompleteAccount);
    app.post(`${prefix}/logout`, handleLogout);
    app.get(`${prefix}/me`, handleMe);
  }
  app.post('/auth/login', { schema: { body: authLoginV2Schema } }, handleLoginV2);
  app.post('/auth/cron/cleanup-anonymous', handleCronCleanup);
};