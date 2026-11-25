import type { FastifyInstance } from 'fastify';
import { z, type ZodType } from 'zod';
import {
  loginRequestSchema,
  oauthCallbackQuerySchema,
  passkeyLoginFinishSchema,
  passkeyLoginStartSchema,
  passkeyRegisterFinishSchema,
  registerRequestSchema,
  sessionParamsSchema,
  totpVerifySchema,
  verifyEmailRequestSchema
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { AuthServiceClient } from '../auth-client.js';

type AuthRouteDeps = {
  authClient: AuthServiceClient;
  accessVerifier?: AccessVerifier | undefined;
};

const oauthProviderParamsSchema = z.object({ provider: z.string().trim().min(1).max(32) }).strict();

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

  app.get(
    '/v1/auth/oauth/:provider/start',
    { schema: { params: oauthProviderParamsSchema } },
    async (request, reply) => {
      if (!authClient.getPublic) return reply.code(503).send({ code: 'OAUTH_UNAVAILABLE', requestId: request.id });
      const { provider } = oauthProviderParamsSchema.parse(request.params);
      try {
        const result = await authClient.getPublic(`/v1/auth/oauth/${encodeURIComponent(provider)}/start`, request.id);
        if (result.location && result.status >= 300 && result.status < 400) {
          return reply.code(result.status).header('location', result.location).send();
        }
        return reply.code(result.status).send(result.body);
      } catch {
        return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
      }
    }
  );

  app.get(
    '/v1/auth/oauth/:provider/callback',
    { schema: { params: oauthProviderParamsSchema, querystring: oauthCallbackQuerySchema } },
    async (request, reply) => {
      if (!authClient.oauthCallback && !authClient.getPublic) {
        return reply.code(503).send({ code: 'OAUTH_UNAVAILABLE', requestId: request.id });
      }
      const { provider } = oauthProviderParamsSchema.parse(request.params);
      const query = oauthCallbackQuerySchema.parse(request.query);
      try {
        const result = authClient.oauthCallback
          ? await authClient.oauthCallback(provider, query, request.id)
          : await authClient.getPublic!(
              `/v1/auth/oauth/${encodeURIComponent(provider)}/callback?${new URLSearchParams({ code: query.code, state: query.state }).toString()}`,
              request.id
            );
        if (result.setCookie) reply.header('set-cookie', result.setCookie);
        return reply.code(result.status).send(result.body);
      } catch {
        return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
      }
    }
  );

  app.post('/v1/auth/verify-email', { schema: { body: verifyEmailRequestSchema } }, async (request, reply) => {
    if (!authClient.postPublic) {
      return reply.code(503).send({ code: 'AUTH_VERIFICATION_UNAVAILABLE', requestId: request.id });
    }
    try {
      const result = await authClient.postPublic(
        '/v1/auth/verify-email',
        request.id,
        verifyEmailRequestSchema.parse(request.body)
      );
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  });

  app.post('/v1/auth/passkeys/login/start', { schema: { body: passkeyLoginStartSchema.optional() } }, async (request, reply) => {
    if (!authClient.postPublic) return reply.code(503).send({ code: 'WEBAUTHN_UNAVAILABLE', requestId: request.id });
    try {
      const payload = passkeyLoginStartSchema.parse(request.body ?? {});
      const result = await authClient.postPublic('/v1/auth/passkeys/login/start', request.id, payload);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  });

  app.post('/v1/auth/passkeys/login/finish', { schema: { body: passkeyLoginFinishSchema } }, async (request, reply) => {
    if (!authClient.postPublic) return reply.code(503).send({ code: 'WEBAUTHN_UNAVAILABLE', requestId: request.id });
    try {
      const result = await authClient.postPublic(
        '/v1/auth/passkeys/login/finish',
        request.id,
        passkeyLoginFinishSchema.parse(request.body)
      );
      if (result.setCookie) reply.header('set-cookie', result.setCookie);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  });

  app.get('/v1/auth/sessions', async (request, reply) => {
    if (!accessVerifier || !authClient.get) {
      return reply.code(503).send({ code: 'AUTH_SESSIONS_UNAVAILABLE', requestId: request.id });
    }
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    try {
      const result = await authClient.get('/v1/auth/sessions', userId, request.id);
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
      const userId = await accessVerifier.subject(request.headers.authorization);
      if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
      const targetPath = resolvePath ? resolvePath(request.params) : path;
      try {
        const result = await authClient.authenticatedPost(targetPath, userId, request.id, request.body);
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
  authenticatedAuthPost('/v1/auth/passkeys/register/start', 'WEBAUTHN_UNAVAILABLE');
  authenticatedAuthPost('/v1/auth/passkeys/register/finish', 'WEBAUTHN_UNAVAILABLE', passkeyRegisterFinishSchema);
};
