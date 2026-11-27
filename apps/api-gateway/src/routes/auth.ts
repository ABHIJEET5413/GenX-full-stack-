import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { ZodType } from 'zod';
import {
  authAnonymousSchema,
  authCompleteAccountSchema,
  authLoginV2Schema,
  authSignupSchema,
  loginRequestSchema,
  registerRequestSchema,
  sessionParamsSchema,
  totpVerifySchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { AuthServiceClient, AuthServiceResult } from '../auth-client.js';
import { requireNormalUser } from './helpers.js';

type AuthRouteDeps = {
  authClient: AuthServiceClient;
  accessVerifier?: AccessVerifier | undefined;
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

export const registerAuthRoutes = (app: FastifyInstance, { authClient, accessVerifier }: AuthRouteDeps): void => {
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
      const result = await authClient.refresh(request.headers.cookie, request.id);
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

  app.get('/v1/auth/sessions', async (request, reply) => {
    if (!accessVerifier || !authClient.get) {
      return reply.code(503).send({ code: 'AUTH_SESSIONS_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const result = await authClient.get('/v1/auth/sessions', identity.userId, request.id);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  });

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
        const result = await authClient.authenticatedPost(targetPath, identity.userId, request.id, request.body);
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
  authenticatedAuthPost('/v1/auth/totp/enroll', 'TOTP_UNAVAILABLE');
  authenticatedAuthPost('/v1/auth/totp/verify', 'TOTP_UNAVAILABLE', totpVerifySchema);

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
};
