import { randomUUID } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
  blockActionSchema,
  followRequestRespondSchema,
  preferenceListQuerySchema,
  presenceVisibilitySchema,
  profileParamsSchema,
  profileUpdateSchema,
  relationshipActionSchema,
  relationshipListQuerySchema,
  relationshipPreferenceSchema
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { MessagingServiceClient } from '../messaging-client.js';
import type { UserServiceClient } from '../user-client.js';
import { emitNotificationEvent } from './notifications-gw.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost, requireNormalUser } from './helpers.js';

type UserRouteDeps = {
  userClient?: UserServiceClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

const UNAVAILABLE = 'USER_SERVICE_UNAVAILABLE';

export const registerUserRoutes = (app: FastifyInstance, { userClient, messagingClient, accessVerifier }: UserRouteDeps): void => {
  app.post('/v1/profiles/me', { schema: { body: profileUpdateSchema } }, async (request, reply) => {
    if (!userClient || !accessVerifier) {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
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

  registerProtectedPost(app, '/v1/profiles/presence-visibility', presenceVisibilitySchema, userClient, accessVerifier, UNAVAILABLE);

  const emitFollowResultNotification = async (
    viewerId: string,
    targetUserId: string,
    requestId: string,
    body: unknown,
  ) => {
    if (typeof body !== 'object' || body === null) return;
    const b = body as { status?: string; state?: string; followRequestId?: string };
    if (b.status === 'FOLLOWING' || b.state === 'FOLLOWING') {
      await emitNotificationEvent(messagingClient, viewerId, requestId, {
        kind: 'FOLLOW',
        recipientId: targetUserId,
        actorId: viewerId,
      });
    } else if (b.status === 'PENDING' || b.state === 'REQUESTED') {
      await emitNotificationEvent(messagingClient, viewerId, requestId, {
        kind: 'FOLLOW_REQUEST',
        recipientId: targetUserId,
        actorId: viewerId,
        ...(typeof b.followRequestId === 'string' ? { followRequestId: b.followRequestId } : {}),
      });
    }
  };

  const followUserByParam = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!userClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { userId: targetUserId } = profileParamsSchema.parse(request.params);
    const bodyObj = request.body && typeof request.body === 'object' ? (request.body as { idempotencyKey?: unknown }) : {};
    const idempotencyKey = typeof bodyObj.idempotencyKey === 'string' ? bodyObj.idempotencyKey : randomUUID();
    try {
      const result = await userClient.request(`/v1/users/${encodeURIComponent(targetUserId)}/follow`, identity.userId, request.id, {
        idempotencyKey,
      });
      if (result.status >= 200 && result.status < 300) {
        await emitFollowResultNotification(identity.userId, targetUserId, request.id, result.body);
      }
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  };

  app.post('/users/:userId/follow', { schema: { params: profileParamsSchema } }, followUserByParam);
  app.post('/v1/users/:userId/follow', { schema: { params: profileParamsSchema } }, followUserByParam);

  const unfollowUserByParam = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!userClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { userId: targetUserId } = profileParamsSchema.parse(request.params);
    try {
      const result = userClient.delete
        ? await userClient.delete(`/v1/users/${encodeURIComponent(targetUserId)}/follow`, identity.userId, request.id)
        : await userClient.request('/v1/relationships/unfollow', identity.userId, request.id, {
            targetUserId,
            idempotencyKey: randomUUID(),
          });
      if (result.status >= 200 && result.status < 300) {
        const body = (result.body && typeof result.body === 'object' ? result.body : {}) as {
          canceledRequest?: boolean;
          canceledFollowRequestId?: string;
        };
        if (body.canceledRequest) {
          await emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind: 'FOLLOW_REQUEST_CANCEL',
            recipientId: targetUserId,
            actorId: identity.userId,
            ...(typeof body.canceledFollowRequestId === 'string' ? { followRequestId: body.canceledFollowRequestId } : {}),
          });
        } else {
          await emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind: 'UNFOLLOW',
            recipientId: targetUserId,
            actorId: identity.userId,
          });
        }
      }
      return reply.code(result.status === 204 ? 200 : result.status).send(
        result.body ?? {
          state: 'NONE',
          status: 'NONE',
          targetIsPrivate: false,
          followsMe: false,
          viewerRelationship: 'NONE',
          unfollowed: true,
          canceledRequest: false,
        },
      );
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  };

  app.delete('/users/:userId/follow', { schema: { params: profileParamsSchema } }, unfollowUserByParam);
  app.delete('/v1/users/:userId/follow', { schema: { params: profileParamsSchema } }, unfollowUserByParam);

  app.post('/v1/relationships/follow', { schema: { body: relationshipActionSchema } }, async (request, reply) => {
    if (!userClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = relationshipActionSchema.parse(request.body);
    try {
      const result = await userClient.request('/v1/relationships/follow', identity.userId, request.id, input);
      if (result.status >= 200 && result.status < 300) {
        await emitFollowResultNotification(identity.userId, input.targetUserId, request.id, result.body);
      }
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  });

  app.post('/v1/relationships/unfollow', { schema: { body: relationshipActionSchema } }, async (request, reply) => {
    if (!userClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = relationshipActionSchema.parse(request.body);
    try {
      const result = userClient.delete
        ? await userClient.delete(`/v1/users/${encodeURIComponent(input.targetUserId)}/follow`, identity.userId, request.id)
        : await userClient.request('/v1/relationships/unfollow', identity.userId, request.id, input);
      if (result.status >= 200 && result.status < 300) {
        const body = (result.body && typeof result.body === 'object' ? result.body : {}) as {
          canceledRequest?: boolean;
          canceledFollowRequestId?: string;
        };
        if (body.canceledRequest) {
          await emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind: 'FOLLOW_REQUEST_CANCEL',
            recipientId: input.targetUserId,
            actorId: identity.userId,
            ...(typeof body.canceledFollowRequestId === 'string' ? { followRequestId: body.canceledFollowRequestId } : {}),
          });
        } else {
          await emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind: 'UNFOLLOW',
            recipientId: input.targetUserId,
            actorId: identity.userId,
          });
        }
        return reply.code(204).send();
      }
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  });

  app.post('/v1/relationships/block', { schema: { body: blockActionSchema } }, async (request, reply) => {
    if (!userClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = blockActionSchema.parse(request.body);
    try {
      const result = await userClient.request('/v1/relationships/block', identity.userId, request.id, input);
      if (result.status >= 200 && result.status < 300) {
        await emitNotificationEvent(messagingClient, identity.userId, request.id, {
          kind: 'BLOCK_CLEANUP',
          recipientId: identity.userId,
          actorId: input.targetUserId,
        });
      }
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  });

  registerProtectedPost(app, '/v1/relationships/unblock', blockActionSchema, userClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/relationships/preference', relationshipPreferenceSchema, userClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/relationships/preference/remove', relationshipPreferenceSchema, userClient, accessVerifier, UNAVAILABLE);

  app.post('/v1/relationships/requests/respond', { schema: { body: followRequestRespondSchema } }, async (request, reply) => {
    if (!userClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = followRequestRespondSchema.parse(request.body);
    try {
      const result = await userClient.request('/v1/relationships/requests/respond', identity.userId, request.id, input);
      if (result.status >= 200 && result.status < 300) {
        await emitNotificationEvent(messagingClient, identity.userId, request.id, {
          kind: input.action === 'ACCEPT' ? 'FOLLOW_REQUEST_ACCEPTED' : 'FOLLOW_REQUEST_DECLINED',
          recipientId: input.action === 'ACCEPT' ? input.requesterId : identity.userId,
          actorId: input.action === 'ACCEPT' ? identity.userId : input.requesterId,
        });
      }
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  });

  const registerSocialList = (path: string) =>
    registerProtectedGet(app, path, userClient, accessVerifier, UNAVAILABLE, (request) => {
      const query = new URLSearchParams(request.query as Record<string, string>).toString();
      return query ? `${path}?${query}` : path;
    });

  registerSocialList('/v1/relationships/followers');
  registerSocialList('/v1/relationships/following');
  registerSocialList('/v1/profiles/me');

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

  app.get('/v1/profiles/suggestions', (_req, reply) => reply.code(404).send({ code: 'NOT_FOUND' }));

  registerProtectedGet(
    app,
    '/v1/profiles/:userId',
    userClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => `/v1/profiles/${encodeURIComponent(profileParamsSchema.parse(request.params).userId)}`,
    { params: profileParamsSchema }
  );
};
