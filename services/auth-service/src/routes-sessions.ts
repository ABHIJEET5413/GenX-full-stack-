import argon2 from 'argon2';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { changePasswordSchema, sessionParamsSchema } from '@genx/shared-types';
import type { AuthRepository } from './repository.js';
import type { SessionService } from './session-service.js';
import {
  clearRefreshCookie,
  clearSessionCookie,
  readRefreshCookie,
  readSessionCookie,
  serializeRefreshCookie,
  serializeSessionCookie,
  type CookieSameSite,
  type TokenService,
} from './tokens.js';

const COOKIE_REISSUE_AGE_MS = 60 * 60 * 1_000;
const TOUCH_THROTTLE_MS = 10 * 60 * 1_000;
const ARGON2_OPTS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

const validateBodySchema = z.object({
  sessionId: z.string().uuid(),
  issuedAtMs: z.number().optional(),
  userAgent: z.string().max(256).optional(),
  ip: z.string().max(128).optional(),
}).strict();

export type SessionRouteDeps = {
  repository: AuthRepository;
  sessions?: SessionService;
  tokens?: TokenService;
  secureCookies: boolean;
  sameSite: CookieSameSite;
};

export const extractClientMeta = (request: FastifyRequest): { userAgent?: string; ip?: string } => {
  const uaRaw = typeof request.headers['user-agent'] === 'string' ? request.headers['user-agent'].trim().slice(0, 256) : '';
  const xff = typeof request.headers['x-forwarded-for'] === 'string'
    ? request.headers['x-forwarded-for'].split(',')[0]?.trim().slice(0, 128)
    : request.ip?.slice(0, 128);
  return {
    ...(uaRaw ? { userAgent: uaRaw } : {}),
    ...(xff ? { ip: xff } : {}),
  };
};

export const extractSessionToken = (request: FastifyRequest): string | undefined => {
  const auth = request.headers.authorization;
  if (auth?.startsWith('Bearer ')) return auth.slice(7).trim();
  return readSessionCookie(request.headers.cookie);
};

export const registerSessionLifecycleRoutes = (app: FastifyInstance, deps: SessionRouteDeps): void => {
  const { repository, sessions, tokens, secureCookies, sameSite } = deps;

  const setSlidingCookies = (reply: FastifyReply, accessToken: string, refreshToken?: string) => {
    const cookies = [serializeSessionCookie(accessToken, secureCookies, undefined, sameSite)];
    if (refreshToken) cookies.push(serializeRefreshCookie(refreshToken, secureCookies, sameSite));
    reply.header('set-cookie', cookies);
  };

  const clearAuthCookies = (reply: FastifyReply) => {
    reply.header('set-cookie', [
      clearSessionCookie(secureCookies, sameSite),
      clearRefreshCookie(secureCookies, sameSite),
    ]);
  };

  const resolveCaller = async (request: FastifyRequest, reply: FastifyReply): Promise<{ userId: string; sessionId: string; accountType: 'NORMAL' | 'ANONYMOUS' } | null> => {
    const headerUser = typeof request.headers['x-genx-user-id'] === 'string' ? request.headers['x-genx-user-id'] : undefined;
    const headerSession = typeof request.headers['x-genx-session-id'] === 'string' ? request.headers['x-genx-session-id'] : undefined;
    if (headerUser) {
      return { userId: headerUser, sessionId: headerSession ?? '', accountType: 'NORMAL' };
    }
    const rawToken = extractSessionToken(request);
    if (!rawToken || !tokens) {
      reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
      return null;
    }
    try {
      const claims = await tokens.verifySessionAccessToken(rawToken);
      if (repository.validateAndTouchSession) {
        const res = await repository.validateAndTouchSession(claims.sessionId, { ...extractClientMeta(request), touchThrottleMs: TOUCH_THROTTLE_MS });
        if (res.status !== 'VALID') {
          clearAuthCookies(reply);
          reply.code(401).send({ code: res.reason, requestId: request.id });
          return null;
        }
      }
      return { userId: claims.subject, sessionId: claims.sessionId, accountType: claims.accountType };
    } catch {
      clearAuthCookies(reply);
      reply.code(401).send({ code: 'SESSION_EXPIRED', requestId: request.id });
      return null;
    }
  };

  // Gateway internal validation + 10m activity throttling + 1h sliding cookie re-issue
  app.post('/internal/sessions/validate', { schema: { body: validateBodySchema } }, async (request, reply) => {
    if (!repository.validateAndTouchSession || !tokens) {
      return reply.code(200).send({ valid: true });
    }
    const input = validateBodySchema.parse(request.body);
    const check = await repository.validateAndTouchSession(input.sessionId, {
      userAgent: input.userAgent,
      ip: input.ip,
      touchThrottleMs: TOUCH_THROTTLE_MS,
    });
    if (check.status !== 'VALID') {
      return reply.code(401).send({ valid: false, code: check.reason });
    }
    let setCookies: string[] | undefined;
    if (check.user.accountType === 'NORMAL' && input.issuedAtMs && Date.now() - input.issuedAtMs >= COOKIE_REISSUE_AGE_MS) {
      const freshAccess = await tokens.issueAccessToken({
        subject: check.user.id,
        sessionId: check.sessionId,
        isTeen: check.user.isTeen,
        accountType: 'NORMAL',
        expiresAt: null,
      });
      setCookies = [serializeSessionCookie(freshAccess, secureCookies, undefined, sameSite)];
    }
    return reply.code(200).send({ valid: true, ...(setCookies ? { setCookies } : {}) });
  });

  const handleRefresh = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!sessions) return reply.code(503).send({ code: 'AUTH_SESSIONS_UNAVAILABLE', requestId: request.id });
    const rawRefresh = readRefreshCookie(request.headers.cookie);
    if (!rawRefresh) return reply.code(401).send({ code: 'REFRESH_TOKEN_REQUIRED', requestId: request.id });
    try {
      const pair = await sessions.refresh(rawRefresh, extractClientMeta(request));
      setSlidingCookies(reply, pair.accessToken, pair.refreshToken.value);
      return reply.code(200).send({ ok: true, expiresAt: pair.refreshToken.expiresAt.toISOString() });
    } catch {
      clearAuthCookies(reply);
      return reply.code(401).send({ code: 'REFRESH_TOKEN_INVALID', requestId: request.id });
    }
  };
  app.post('/auth/refresh', handleRefresh);
  app.post('/v1/auth/refresh', handleRefresh);

  const handleSocketToken = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!tokens) return reply.code(503).send({ code: 'AUTH_SESSIONS_UNAVAILABLE', requestId: request.id });
    const caller = await resolveCaller(request, reply);
    if (!caller) return;
    if (caller.accountType === 'ANONYMOUS') {
      return reply.code(403).send({ code: 'NORMAL_ACCOUNT_REQUIRED', requestId: request.id });
    }
    const token = await tokens.issueAccessToken({
      subject: caller.userId,
      sessionId: caller.sessionId,
      accountType: 'NORMAL',
      purpose: 'socket',
    });
    return reply.code(200).send({ socketToken: token });
  };
  app.get('/auth/socket-token', handleSocketToken);
  app.get('/v1/auth/socket-token', handleSocketToken);

  const handleListSessions = async (request: FastifyRequest, reply: FastifyReply) => {
    const caller = await resolveCaller(request, reply);
    if (!caller) return;
    const rows = await repository.listSessions(caller.userId);
    return {
      items: rows.map((row) => ({
        id: row.id,
        userAgent: row.userAgent,
        ip: row.ip,
        createdAt: row.createdAt.toISOString(),
        lastActiveAt: row.lastActiveAt.toISOString(),
        expiresAt: row.expiresAt.toISOString(),
        revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
        isCurrent: Boolean(caller.sessionId && caller.sessionId === row.id),
      })),
    };
  };
  app.get('/auth/sessions', handleListSessions);
  app.get('/v1/auth/sessions', handleListSessions);

  const handleRevokeOne = async (request: FastifyRequest, reply: FastifyReply) => {
    const caller = await resolveCaller(request, reply);
    if (!caller) return;
    const { sessionId } = sessionParamsSchema.parse(request.params);
    const ok = await repository.revokeSession(caller.userId, sessionId);
    if (!ok) return reply.code(404).send({ code: 'SESSION_NOT_FOUND', requestId: request.id });
    if (caller.sessionId && caller.sessionId === sessionId) clearAuthCookies(reply);
    return reply.code(204).send();
  };
  app.post('/auth/sessions/:sessionId/revoke', { schema: { params: sessionParamsSchema } }, handleRevokeOne);
  app.post('/v1/auth/sessions/:sessionId/revoke', { schema: { params: sessionParamsSchema } }, handleRevokeOne);

  const handleRevokeAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const caller = await resolveCaller(request, reply);
    if (!caller) return;
    if (!repository.revokeAllSessions) return reply.code(503).send({ code: 'AUTH_SESSIONS_UNAVAILABLE', requestId: request.id });
    const revokedCount = await repository.revokeAllSessions(caller.userId);
    clearAuthCookies(reply);
    return reply.code(200).send({ revokedCount });
  };
  app.post('/auth/sessions/revoke-all', handleRevokeAll);
  app.post('/v1/auth/sessions/revoke-all', handleRevokeAll);

  const handleChangePassword = async (request: FastifyRequest, reply: FastifyReply) => {
    const caller = await resolveCaller(request, reply);
    if (!caller) return;
    if (!repository.changePassword) return reply.code(503).send({ code: 'AUTH_PERSISTENCE_UNAVAILABLE', requestId: request.id });
    const input = changePasswordSchema.parse(request.body);
    const nextHash = await argon2.hash(input.newPassword, ARGON2_OPTS);
    const ok = await repository.changePassword(caller.userId, input.currentPassword, nextHash, caller.sessionId || undefined);
    if (!ok) return reply.code(401).send({ code: 'INVALID_CREDENTIALS', message: 'Current password is incorrect', requestId: request.id });
    return reply.code(200).send({ ok: true });
  };
  app.post('/auth/password/change', { schema: { body: changePasswordSchema } }, handleChangePassword);
  app.post('/v1/auth/password/change', { schema: { body: changePasswordSchema } }, handleChangePassword);
};
