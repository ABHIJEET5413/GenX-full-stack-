import type { FastifyInstance } from 'fastify';
import {
  blockActionSchema,
  followRequestRespondSchema,
  preferenceListQuerySchema,
  presenceVisibilitySchema,
  profileParamsSchema,
  profileUpdateSchema,
  relationshipActionSchema,
  relationshipListQuerySchema,
  relationshipPreferenceSchema,
  verificationRequestSchema
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { UserServiceClient } from '../user-client.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost } from './helpers.js';

type UserRouteDeps = {
  userClient?: UserServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

const UNAVAILABLE = 'USER_SERVICE_UNAVAILABLE';

export const registerUserRoutes = (app: FastifyInstance, { userClient, accessVerifier }: UserRouteDeps): void => {
  app.post('/v1/profiles/me', { schema: { body: profileUpdateSchema } }, async (request, reply) => {
    if (!userClient || !accessVerifier) {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
    const identity = await accessVerifier.identity(request.headers.authorization);
    if (!identity) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    try {
      const result = await userClient.request(
        '/v1/profiles/me',
        identity.userId,
        request.id,
        request.body,
        identity.isTeen
      );
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  });

  registerProtectedPost(app, '/v1/profiles/verification-request', verificationRequestSchema, userClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/profiles/presence-visibility', presenceVisibilitySchema, userClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/relationships/follow', relationshipActionSchema, userClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/relationships/unfollow', relationshipActionSchema, userClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/relationships/block', blockActionSchema, userClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/relationships/unblock', blockActionSchema, userClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/relationships/preference', relationshipPreferenceSchema, userClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/relationships/preference/remove', relationshipPreferenceSchema, userClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/relationships/requests/respond', followRequestRespondSchema, userClient, accessVerifier, UNAVAILABLE);

  const registerSocialList = (path: string) =>
    registerProtectedGet(app, path, userClient, accessVerifier, UNAVAILABLE, (request) => {
      const query = new URLSearchParams(request.query as Record<string, string>).toString();
      return query ? `${path}?${query}` : path;
    });

  registerSocialList('/v1/relationships/followers');
  registerSocialList('/v1/relationships/following');
  registerSocialList('/v1/profiles/me');
  registerSocialList('/v1/profiles/suggestions');

  registerProtectedGet(
    app,
    '/v1/relationships/requests',
    userClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => `/v1/relationships/requests?${buildCursorQuery(relationshipListQuerySchema.parse(request.query))}`,
    { querystring: relationshipListQuerySchema }
  );

  registerProtectedGet(
    app,
    '/v1/relationships/preferences',
    userClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => {
      const input = preferenceListQuerySchema.parse(request.query);
      const query = new URLSearchParams({ preference: input.preference, limit: String(input.limit) });
      if (input.cursor) query.set('cursor', input.cursor);
      return `/v1/relationships/preferences?${query.toString()}`;
    },
    { querystring: preferenceListQuerySchema }
  );

  registerProtectedGet(
    app,
    '/v1/profiles/presence-visibility/:userId',
    userClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => `/v1/profiles/presence-visibility/${encodeURIComponent(profileParamsSchema.parse(request.params).userId)}`,
    { params: profileParamsSchema }
  );

  registerProtectedGet(
    app,
    '/v1/profiles/:userId',
    userClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => `/v1/profiles/${encodeURIComponent((request.params as { userId: string }).userId)}`
  );
};
