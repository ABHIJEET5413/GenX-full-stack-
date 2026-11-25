import type { FastifyInstance } from 'fastify';
import {
  communityListQuerySchema,
  communityMemberParamsSchema,
  communityParamsSchema,
  createCommunitySchema,
  createCreatorPageSchema,
  createEventSchema,
  createListingSchema,
  createModerationItemSchema,
  eventParamsSchema,
  joinCommunitySchema,
  moderationParamsSchema,
  pageParamsSchema,
  recordPageInsightSchema,
  resolveModerationSchema,
  rsvpEventSchema,
  updateMemberRoleSchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { ServiceResult } from '../http-utils.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost, type ServiceForwardClient } from './helpers.js';

export type CommunityClients = {
  communityClient?: ServiceForwardClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

const postDynamic = (
  app: FastifyInstance,
  path: string,
  client: ServiceForwardClient | undefined,
  accessVerifier: AccessVerifier | undefined,
  unavailableCode: string,
  buildUpstream: (req: { params: unknown }) => string,
  schema: { params?: unknown; body?: unknown },
) => {
  app.post(path, { schema } as Record<string, unknown>, async (request, reply) => {
    if (!client || !accessVerifier) return reply.code(503).send({ code: unavailableCode, requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    try {
      const result: ServiceResult = await client.request(buildUpstream(request), userId, request.id, request.body);
      return reply.code(result.status).send(result.body);
    } catch { return reply.code(503).send({ code: unavailableCode, requestId: request.id }); }
  });
};

export const registerCommunityRoutes = (
  app: FastifyInstance,
  { communityClient, accessVerifier }: CommunityClients,
): void => {
  const DOWN = 'COMMUNITY_SERVICE_UNAVAILABLE';

  registerProtectedPost(app, '/v1/communities', createCommunitySchema, communityClient, accessVerifier, DOWN);
  registerProtectedGet(
    app,
    '/v1/communities',
    communityClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/communities${buildCursorQuery(communityListQuerySchema.parse(req.query))}`,
    { querystring: communityListQuerySchema },
  );
  postDynamic(
    app,
    '/v1/communities/:communityId/join',
    communityClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/communities/${communityParamsSchema.parse(req.params).communityId}/join`,
    { params: communityParamsSchema, body: joinCommunitySchema },
  );
  postDynamic(
    app,
    '/v1/communities/:communityId/members/:memberId/role',
    communityClient,
    accessVerifier,
    DOWN,
    (req) => {
      const p = communityMemberParamsSchema.parse(req.params);
      return `/v1/communities/${p.communityId}/members/${p.memberId}/role`;
    },
    { params: communityMemberParamsSchema, body: updateMemberRoleSchema },
  );
  postDynamic(
    app,
    '/v1/communities/:communityId/moderation',
    communityClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/communities/${communityParamsSchema.parse(req.params).communityId}/moderation`,
    { params: communityParamsSchema, body: createModerationItemSchema },
  );
  registerProtectedGet(
    app,
    '/v1/communities/:communityId/moderation',
    communityClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/communities/${communityParamsSchema.parse(req.params).communityId}/moderation${buildCursorQuery(communityListQuerySchema.parse(req.query))}`,
    { params: communityParamsSchema, querystring: communityListQuerySchema },
  );
  postDynamic(
    app,
    '/v1/communities/:communityId/moderation/:itemId/resolve',
    communityClient,
    accessVerifier,
    DOWN,
    (req) => {
      const p = moderationParamsSchema.parse(req.params);
      return `/v1/communities/${p.communityId}/moderation/${p.itemId}/resolve`;
    },
    { params: moderationParamsSchema, body: resolveModerationSchema },
  );
  registerProtectedPost(app, '/v1/pages', createCreatorPageSchema, communityClient, accessVerifier, DOWN);
  postDynamic(
    app,
    '/v1/pages/:pageId/insights',
    communityClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/pages/${pageParamsSchema.parse(req.params).pageId}/insights`,
    { params: pageParamsSchema, body: recordPageInsightSchema },
  );
  registerProtectedPost(app, '/v1/events', createEventSchema, communityClient, accessVerifier, DOWN);
  registerProtectedGet(
    app,
    '/v1/events',
    communityClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/events${buildCursorQuery(communityListQuerySchema.parse(req.query))}`,
    { querystring: communityListQuerySchema },
  );
  postDynamic(
    app,
    '/v1/events/:eventId/rsvp',
    communityClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/events/${eventParamsSchema.parse(req.params).eventId}/rsvp`,
    { params: eventParamsSchema, body: rsvpEventSchema },
  );
  registerProtectedPost(app, '/v1/marketplace/listings', createListingSchema, communityClient, accessVerifier, DOWN);
  registerProtectedGet(
    app,
    '/v1/marketplace/listings',
    communityClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/marketplace/listings${buildCursorQuery(communityListQuerySchema.parse(req.query))}`,
    { querystring: communityListQuerySchema },
  );
};
