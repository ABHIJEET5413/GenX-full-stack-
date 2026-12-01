import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { ZodType } from 'zod';
import {
  authAnonymousSchema,
  authCompleteAccountSchema,
  authLoginV2Schema,
  authSignupSchema,
  changePasswordSchema,
  locationVisibilitySchema,
  loginRequestSchema,
  registerRequestSchema,
  sessionParamsSchema,
  updateLocationSchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { AuthServiceClient, AuthServiceResult } from '../auth-client.js';
import { InMemoryRateLimiter } from '@genx/resilience';
import type { UserServiceClient } from '../user-client.js';
import { appendAvatarVersion } from './avatar-gw.js';
import { requireNormalUser, requirePublicPostViewer } from './helpers.js';

type AuthRouteDeps = {
  authClient: AuthServiceClient;
  accessVerifier?: AccessVerifier | undefined;
  userClient?: UserServiceClient | undefined;
  mediaUrlSigner?: { createDownload(objectKey: string): string } | undefined;
};

const applyAuthCookies = (reply: FastifyReply, result: AuthServiceResult): void => {
  if (result.setCookies && result.setCookies.length > 0) {
    reply.header('set-cookie', result.setCookies.length === 1 ? result.setCookies[0] : result.setCookies);
  } else if (result.setCookie) {
    reply.header('set-cookie', result.setCookie);
  }
};

const forwardedAuthHeaders = (request: FastifyRequest): Record<string, string | undefined> => {
  const xff = typeof request.headers['x-forwarded-for'] === 'string'
    ? request.headers['x-forwarded-for']
    : request.ip;
  return {
    cookie: request.headers.cookie,
    authorization: request.headers.authorization,
    'user-agent': typeof request.headers['user-agent'] === 'string' ? request.headers['user-agent'] : undefined,
    'x-forwarded-for': xff,
    'x-cron-secret': typeof request.headers['x-cron-secret'] === 'string' ? request.headers['x-cron-secret'] : undefined,
  };
};

export const registerAuthRoutes = (app: FastifyInstance, { authClient, accessVerifier, userClient, mediaUrlSigner }: AuthRouteDeps): void => {
  app.post('/v1/auth/register', { schema: { body: registerRequestSchema } }, async (request, reply) => {
    const input = registerRequestSchema.parse(request.body);
    try {
      const result = await authClient.register(input, request.id);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({
        code: 'AUTH_SERVICE_UNAVAILABLE',
        message: 'Authentication is temporarily unavailable',
        requestId: request.id
      });
    }
  });

  app.post('/v1/auth/login', { schema: { body: loginRequestSchema } }, async (request, reply) => {
    try {
      const result = await authClient.login(loginRequestSchema.parse(request.body), request.id);
      if (result.setCookie) reply.header('set-cookie', result.setCookie);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({
        code: 'AUTH_SERVICE_UNAVAILABLE',
        message: 'Authentication is temporarily unavailable',
        requestId: request.id
      });
    }
  });

  app.post('/v1/auth/refresh', async (request, reply) => {
    try {
      const result = authClient.forward
        ? await authClient.forward({ method: 'POST', path: '/v1/auth/refresh', requestId: request.id, headers: forwardedAuthHeaders(request) })
        : await authClient.refresh(request.headers.cookie, request.id);
      applyAuthCookies(reply, result);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({
        code: 'AUTH_SERVICE_UNAVAILABLE',
        message: 'Authentication is temporarily unavailable',
        requestId: request.id
      });
    }
  });

  const handleListSessions = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !authClient.get) {
      return reply.code(503).send({ code: 'AUTH_SESSIONS_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const result = await authClient.get('/v1/auth/sessions', identity.userId, request.id, identity.sessionId);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  };
  app.get('/v1/auth/sessions', handleListSessions);
  app.get('/auth/sessions', handleListSessions);

  const handleSocketToken = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !authClient.get) {
      return reply.code(503).send({ code: 'AUTH_SESSIONS_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requirePublicPostViewer(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const result = await authClient.get('/v1/auth/socket-token', identity.userId, request.id, identity.sessionId);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  };
  app.get('/v1/auth/socket-token', handleSocketToken);
  app.get('/auth/socket-token', handleSocketToken);

  const authenticatedAuthPost = (
    path: string,
    unavailableCode: string,
    bodySchema?: ZodType,
    paramsSchema?: ZodType,
    resolvePath?: (params: unknown) => string
  ) => {
    const schema = {
      ...(bodySchema ? { body: bodySchema } : {}),
      ...(paramsSchema ? { params: paramsSchema } : {})
    };
    app.post(path, Object.keys(schema).length > 0 ? { schema } : {}, async (request, reply) => {
      if (!accessVerifier || !authClient.authenticatedPost) {
        return reply.code(503).send({ code: unavailableCode, requestId: request.id });
      }
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const targetPath = resolvePath ? resolvePath(request.params) : path;
      try {
        const result = await authClient.authenticatedPost(targetPath, identity.userId, request.id, request.body, identity.sessionId);
        applyAuthCookies(reply, result);
        return reply.code(result.status).send(result.body);
      } catch {
        return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
      }
    });
  };

  authenticatedAuthPost(
    '/v1/auth/sessions/:sessionId/revoke',
    'AUTH_SESSIONS_UNAVAILABLE',
    undefined,
    sessionParamsSchema,
    (params) => `/v1/auth/sessions/${encodeURIComponent(sessionParamsSchema.parse(params).sessionId)}/revoke`
  );
  authenticatedAuthPost(
    '/auth/sessions/:sessionId/revoke',
    'AUTH_SESSIONS_UNAVAILABLE',
    undefined,
    sessionParamsSchema,
    (params) => `/v1/auth/sessions/${encodeURIComponent(sessionParamsSchema.parse(params).sessionId)}/revoke`
  );
  authenticatedAuthPost('/v1/auth/sessions/revoke-all', 'AUTH_SESSIONS_UNAVAILABLE');
  authenticatedAuthPost('/auth/sessions/revoke-all', 'AUTH_SESSIONS_UNAVAILABLE');
  authenticatedAuthPost('/v1/auth/password/change', 'AUTH_SERVICE_UNAVAILABLE', changePasswordSchema);
  authenticatedAuthPost('/auth/password/change', 'AUTH_SERVICE_UNAVAILABLE', changePasswordSchema);

  const forwardAuthRoute = (method: 'GET' | 'POST', path: string, bodySchema?: ZodType) => {
    app.route({
      method,
      url: path,
      ...(bodySchema ? { schema: { body: bodySchema } } : {}),
      handler: async (request, reply) => {
        if (!authClient.forward) {
          return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
        }
        try {
          const result = await authClient.forward({
            method,
            path,
            requestId: request.id,
            ...(method === 'POST' && request.body !== undefined ? { body: request.body } : {}),
            headers: forwardedAuthHeaders(request),
          });
          applyAuthCookies(reply, result);
          if (method === 'GET' && path.endsWith('/auth/me') && result.status === 200 && result.body && typeof result.body === 'object' && userClient?.get && mediaUrlSigner) {
            const payload = result.body as { user?: Record<string, unknown> };
            const meId = typeof payload.user?.id === 'string' ? payload.user.id : undefined;
            if (meId && payload.user) {
              try {
                const avRes = await userClient.get(`/v1/users/avatar-url/${encodeURIComponent(meId)}`, meId, request.id);
                if (avRes.status === 200 && avRes.body && typeof avRes.body === 'object') {
                  const av = avRes.body as { avatarObjectKey?: string | null; avatarSmallObjectKey?: string | null; avatarVersion?: number };
                  const ver = Number(av.avatarVersion ?? 0);
                  const smallKey = av.avatarSmallObjectKey ?? av.avatarObjectKey ?? null;
                  return reply.code(200).send({
                    ...payload,
                    user: {
                      ...payload.user,
                      avatarUrl: av.avatarObjectKey ? appendAvatarVersion(mediaUrlSigner.createDownload(av.avatarObjectKey), ver) : null,
                      avatarSmallUrl: smallKey ? appendAvatarVersion(mediaUrlSigner.createDownload(smallKey), ver) : null,
                    },
                  });
                }
              } catch {
                // Fall back to auth-service user payload when user-service avatar lookup is unavailable.
              }
            }
          }
          return reply.code(result.status).send(result.body);
        } catch {
          return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
        }
      },
    });
  };

  for (const prefix of ['/auth', '/v1/auth']) {
    forwardAuthRoute('POST', `${prefix}/signup`, authSignupSchema);
    forwardAuthRoute('POST', `${prefix}/anonymous`, authAnonymousSchema);
    forwardAuthRoute('POST', `${prefix}/complete-account`, authCompleteAccountSchema);
    forwardAuthRoute('POST', `${prefix}/logout`);
    forwardAuthRoute('GET', `${prefix}/me`);
  }
  forwardAuthRoute('POST', '/auth/cron/cleanup-anonymous');
  forwardAuthRoute('POST', '/auth/login', authLoginV2Schema);
  forwardAuthRoute('POST', '/auth/refresh');

  const locationLimiter = new InMemoryRateLimiter();
  const handleLocationGet = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const result = authClient.get
        ? await authClient.get('/v1/me/location', identity.userId, request.id)
        : await authClient.forward?.({ method: 'GET', path: '/v1/me/location', requestId: request.id, headers: { 'x-genx-user-id': identity.userId } });
      if (!result) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  };
  app.get('/v1/me/location', handleLocationGet);
  app.get('/me/location', handleLocationGet);

  const handleLocationUpdate = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const rate = locationLimiter.consume(`${identity.userId}:loc`, 6, 3_600_000);
    if (!rate.allowed) {
      return reply.code(429).header('retry-after', String(rate.retryAfterSeconds)).send({
        code: 'RATE_LIMITED',
        message: 'Location update limit reached. Please try again later.',
        requestId: request.id,
      });
    }
    const body = updateLocationSchema.parse(request.body);
    try {
      const result = authClient.authenticatedPost
        ? await authClient.authenticatedPost('/v1/me/location', identity.userId, request.id, body)
        : await authClient.forward?.({ method: 'POST', path: '/v1/me/location', requestId: request.id, body, headers: { 'x-genx-user-id': identity.userId } });
      if (!result) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  };
  app.post('/v1/me/location', { schema: { body: updateLocationSchema } }, handleLocationUpdate);
  app.post('/me/location', { schema: { body: updateLocationSchema } }, handleLocationUpdate);

  const handleVisibility = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const body = locationVisibilitySchema.parse(request.body);
    try {
      const result = authClient.authenticatedPost
        ? await authClient.authenticatedPost('/v1/me/location/visibility', identity.userId, request.id, body)
        : await authClient.forward?.({ method: 'POST', path: '/v1/me/location/visibility', requestId: request.id, body, headers: { 'x-genx-user-id': identity.userId } });
      if (!result) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  };
  app.post('/v1/me/location/visibility', { schema: { body: locationVisibilitySchema } }, handleVisibility);
  app.post('/me/location/visibility', { schema: { body: locationVisibilitySchema } }, handleVisibility);

  const handleLocationDelete = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const result = authClient.delete
        ? await authClient.delete('/v1/me/location', identity.userId, request.id)
        : await authClient.forward?.({ method: 'DELETE', path: '/v1/me/location', requestId: request.id, headers: { 'x-genx-user-id': identity.userId } });
      if (!result) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  };
  app.delete('/v1/me/location', handleLocationDelete);
  app.delete('/me/location', handleLocationDelete);
};
