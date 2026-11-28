import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
  activityStatusSchema,
  exploreNearbyQuerySchema,
  locationVisibilitySchema,
  updateLocationSchema,
} from '@genx/shared-types';
import type { ActivityStatusService } from './activity-status.js';
import {
  AnonymousForbiddenError,
  LocationRateLimitError,
  ViewerNotFoundError,
  type LocationNearbyService,
} from './location-nearby.js';
import type { TokenService } from './tokens.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const resolveCaller = async (
  request: FastifyRequest,
  reply: FastifyReply,
  tokens?: TokenService,
): Promise<string | undefined> => {
  if (request.headers['x-genx-account-type'] === 'ANONYMOUS') {
    reply.code(403).send({
      code: 'NORMAL_ACCOUNT_REQUIRED',
      message: 'Complete your account to see people near you',
      requestId: request.id,
    });
    return undefined;
  }
  const forwarded = request.headers['x-genx-user-id'];
  if (typeof forwarded === 'string' && UUID_RE.test(forwarded)) return forwarded;
  const authHeader = request.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ') && tokens) {
    try {
      const claims = await tokens.verifySessionAccessToken(authHeader.slice(7).trim());
      if (claims.accountType === 'ANONYMOUS') {
        reply.code(403).send({
          code: 'NORMAL_ACCOUNT_REQUIRED',
          message: 'Complete your account to see people near you',
          requestId: request.id,
        });
        return undefined;
      }
      return claims.subject;
    } catch {
      reply.code(401).send({ code: 'UNAUTHENTICATED', message: 'Invalid access token', requestId: request.id });
      return undefined;
    }
  }
  reply.code(401).send({ code: 'UNAUTHENTICATED', message: 'Authentication is required', requestId: request.id });
  return undefined;
};

const sendError = (error: unknown, reply: FastifyReply, requestId: string) => {
  if (error instanceof AnonymousForbiddenError) {
    return reply.code(403).send({ code: 'NORMAL_ACCOUNT_REQUIRED', message: error.message, requestId });
  }
  if (error instanceof ViewerNotFoundError) {
    return reply.code(404).send({ code: 'USER_NOT_FOUND', message: error.message, requestId });
  }
  if (error instanceof LocationRateLimitError) {
    reply.header('retry-after', String(error.retryAfterSeconds));
    return reply.code(429).send({ code: 'RATE_LIMITED', message: error.message, requestId });
  }
  return reply.code(503).send({
    code: 'LOCATION_SERVICE_UNAVAILABLE',
    message: 'Location service is temporarily unavailable',
    requestId,
  });
};

export const registerLocationNearbyRoutes = (
  app: FastifyInstance,
  deps: {
    locationService?: LocationNearbyService | undefined;
    activityService?: ActivityStatusService | undefined;
    tokens?: TokenService | undefined;
  },
): void => {
  const unavailable = (reply: FastifyReply, requestId: string) =>
    reply.code(503).send({ code: 'LOCATION_SERVICE_UNAVAILABLE', message: 'Location service is unavailable', requestId });

  const registerBoth = (
    method: 'get' | 'post' | 'delete',
    v1Path: string,
    aliasPath: string,
    schemaOpts: Record<string, unknown> | undefined,
    handler: (userId: string, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>,
  ) => {
    const wrapped = async (request: FastifyRequest, reply: FastifyReply) => {
      const userId = await resolveCaller(request, reply, deps.tokens);
      if (!userId) return reply;
      if (!deps.locationService) return unavailable(reply, request.id);
      try {
        return await handler(userId, request, reply);
      } catch (error: unknown) {
        return sendError(error, reply, request.id);
      }
    };
    const opts = schemaOpts ? { schema: schemaOpts } : {};
    app[method](v1Path, opts, wrapped);
    app[method](aliasPath, opts, wrapped);
  };

  registerBoth('get', '/v1/me/location', '/me/location', undefined, async (userId) =>
    deps.locationService!.getStatus(userId),
  );

  registerBoth('post', '/v1/me/location', '/me/location', { body: updateLocationSchema }, async (userId, request) => {
    const body = updateLocationSchema.parse(request.body);
    return deps.locationService!.updateLocation(userId, body.lat, body.lng);
  });

  registerBoth(
    'post',
    '/v1/me/location/visibility',
    '/me/location/visibility',
    { body: locationVisibilitySchema },
    async (userId, request) => {
      const body = locationVisibilitySchema.parse(request.body);
      return deps.locationService!.setVisibility(userId, body.showNearby);
    },
  );

  registerBoth('delete', '/v1/me/location', '/me/location', undefined, async (userId) =>
    deps.locationService!.clearLocation(userId),
  );

  registerBoth(
    'get',
    '/v1/explore/nearby',
    '/explore/nearby',
    { querystring: exploreNearbyQuerySchema },
    async (userId, request) => {
      const query = exploreNearbyQuerySchema.parse(request.query);
      return deps.locationService!.listNearby(userId, query.limit);
    },
  );

  for (const [v1Path, aliasPath] of [
    ['/v1/me/activity-status', '/me/activity-status'] as const,
  ]) {
    const getHandler = async (request: FastifyRequest, reply: FastifyReply) => {
      const userId = await resolveCaller(request, reply, deps.tokens);
      if (!userId) return reply;
      if (!deps.activityService) return unavailable(reply, request.id);
      try {
        return await deps.activityService.getStatus(userId);
      } catch (error: unknown) {
        return sendError(error, reply, request.id);
      }
    };
    const postHandler = async (request: FastifyRequest, reply: FastifyReply) => {
      const userId = await resolveCaller(request, reply, deps.tokens);
      if (!userId) return reply;
      if (!deps.activityService) return unavailable(reply, request.id);
      const body = activityStatusSchema.parse(request.body);
      try {
        return await deps.activityService.updateStatus(userId, body.showActivityStatus);
      } catch (error: unknown) {
        return sendError(error, reply, request.id);
      }
    };
    app.get(v1Path, getHandler);
    app.get(aliasPath, getHandler);
    app.post(v1Path, { schema: { body: activityStatusSchema } }, postHandler);
    app.post(aliasPath, { schema: { body: activityStatusSchema } }, postHandler);
  }
};
