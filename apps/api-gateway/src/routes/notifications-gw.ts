import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
  followRequestIdParamsSchema,
  notificationIdParamsSchema,
  notificationPreferencesSchema,
  relationshipListQuerySchema,
} from '@genx/shared-types';
import type { InternalNotificationEvent } from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { MessagingServiceClient } from '../messaging-client.js';
import type { UserServiceClient } from '../user-client.js';
import { resolveSignedUrl, type MediaUrlSigner } from './dm-sign.js';
import { buildCursorQuery, registerProtectedGet, requireNormalUser } from './helpers.js';

export type NotificationGatewayDeps = {
  messagingClient?: MessagingServiceClient | undefined;
  userClient?: UserServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
  mediaUrlSigner?: MediaUrlSigner | undefined;
};

const isRec = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export const emitNotificationEvent = async (
  messagingClient: MessagingServiceClient | undefined,
  userId: string,
  requestId: string,
  event: InternalNotificationEvent,
): Promise<void> => {
  if (!messagingClient) return;
  await messagingClient.request('/internal/notifications/events', userId, requestId, event).catch(() => undefined);
};

export const signNotificationsPage = (body: unknown, signer: MediaUrlSigner | undefined): unknown => {
  if (!isRec(body) || !Array.isArray(body.items)) return body;
  return {
    ...body,
    items: body.items.map((raw) => {
      if (!isRec(raw)) return raw;
      const actor = isRec(raw.actor)
        ? { ...raw.actor, avatarUrl: resolveSignedUrl(signer, raw.avatarObjectKey, raw.actor.avatarUrl) }
        : raw.actor;
      const target = isRec(raw.target)
        ? { ...raw.target, thumbnailUrl: resolveSignedUrl(signer, raw.thumbnailObjectKey, raw.target.thumbnailUrl) }
        : raw.target;
      const { avatarObjectKey: _a, thumbnailObjectKey: _t, ...rest } = raw;
      return { ...rest, actor, target };
    }),
  };
};

export const signFollowRequestsPage = (body: unknown, signer: MediaUrlSigner | undefined): unknown => {
  if (!isRec(body) || !Array.isArray(body.items)) return body;
  return {
    ...body,
    items: body.items.map((raw) => {
      if (!isRec(raw)) return raw;
      const avatarUrl = resolveSignedUrl(signer, raw.avatarObjectKey, raw.avatarUrl);
      const { avatarObjectKey: _a, ...rest } = raw;
      return { ...rest, avatarUrl };
    }),
  };
};

export const registerNotificationGatewayRoutes = (
  app: FastifyInstance,
  { messagingClient, userClient, accessVerifier, mediaUrlSigner }: NotificationGatewayDeps,
): void => {
  const NOTIF_DOWN = 'NOTIFICATION_SERVICE_UNAVAILABLE';
  const USER_DOWN = 'USER_SERVICE_UNAVAILABLE';

  registerProtectedGet(app, '/v1/notifications/unread-count', messagingClient, accessVerifier, NOTIF_DOWN, () => '/v1/notifications/unread-count');
  registerProtectedGet(app, '/v1/notifications/preferences', messagingClient, accessVerifier, NOTIF_DOWN, () => '/v1/notifications/preferences');

  app.post('/v1/notifications/preferences', { schema: { body: notificationPreferencesSchema } }, async (request, reply) => {
    if (!messagingClient || !accessVerifier) return reply.code(503).send({ code: NOTIF_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const res = await messagingClient.request('/v1/notifications/preferences', identity.userId, request.id, request.body);
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: NOTIF_DOWN, requestId: request.id }); }
  });

  app.post('/v1/notifications/read-all', async (request, reply) => {
    if (!messagingClient || !accessVerifier) return reply.code(503).send({ code: NOTIF_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const res = await messagingClient.request('/v1/notifications/read-all', identity.userId, request.id, {});
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: NOTIF_DOWN, requestId: request.id }); }
  });

  app.post('/v1/notifications/:id/read', { schema: { params: notificationIdParamsSchema } }, async (request, reply) => {
    if (!messagingClient || !accessVerifier) return reply.code(503).send({ code: NOTIF_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { id } = notificationIdParamsSchema.parse(request.params);
    try {
      const res = await messagingClient.request(`/v1/notifications/${encodeURIComponent(id)}/read`, identity.userId, request.id, {});
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: NOTIF_DOWN, requestId: request.id }); }
  });

  app.delete('/v1/notifications/:id', { schema: { params: notificationIdParamsSchema } }, async (request, reply) => {
    if (!messagingClient?.delete || !accessVerifier) return reply.code(503).send({ code: NOTIF_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { id } = notificationIdParamsSchema.parse(request.params);
    try {
      const res = await messagingClient.delete(`/v1/notifications/${encodeURIComponent(id)}`, identity.userId, request.id);
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: NOTIF_DOWN, requestId: request.id }); }
  });

  const getFollowRequestsCount = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!userClient?.get || !accessVerifier) return reply.code(503).send({ code: USER_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const res = await userClient.get('/v1/follow-requests/count', identity.userId, request.id);
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: USER_DOWN, requestId: request.id }); }
  };
  app.get('/follow-requests/count', getFollowRequestsCount);
  app.get('/v1/follow-requests/count', getFollowRequestsCount);

  const getFollowRequests = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!userClient?.get || !accessVerifier) return reply.code(503).send({ code: USER_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const query = buildCursorQuery(relationshipListQuerySchema.parse(request.query));
    try {
      const res = await userClient.get(`/v1/follow-requests?${query}`, identity.userId, request.id);
      const body = res.status >= 200 && res.status < 300 ? signFollowRequestsPage(res.body, mediaUrlSigner) : res.body;
      return reply.code(res.status).send(body);
    } catch { return reply.code(503).send({ code: USER_DOWN, requestId: request.id }); }
  };
  app.get('/follow-requests', { schema: { querystring: relationshipListQuerySchema } }, getFollowRequests);
  app.get('/v1/follow-requests', { schema: { querystring: relationshipListQuerySchema } }, getFollowRequests);

  const handleFollowRequestAction = (action: 'accept' | 'decline') => {
    const handler = async (request: FastifyRequest, reply: FastifyReply) => {
      if (!userClient || !accessVerifier) return reply.code(503).send({ code: USER_DOWN, requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const { id } = followRequestIdParamsSchema.parse(request.params);
      try {
        const res = await userClient.request(`/v1/follow-requests/${encodeURIComponent(id)}/${action}`, identity.userId, request.id, {});
        if (res.status >= 200 && res.status < 300 && isRec(res.body) && typeof res.body.requesterId === 'string') {
          await emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind: action === 'accept' ? 'FOLLOW_REQUEST_ACCEPTED' : 'FOLLOW_REQUEST_DECLINED',
            recipientId: action === 'accept' ? res.body.requesterId : identity.userId,
            actorId: action === 'accept' ? identity.userId : res.body.requesterId,
            followRequestId: id,
          });
        }
        return reply.code(res.status).send(res.body);
      } catch { return reply.code(503).send({ code: USER_DOWN, requestId: request.id }); }
    };
    app.post(`/follow-requests/:id/${action}`, { schema: { params: followRequestIdParamsSchema } }, handler);
    app.post(`/v1/follow-requests/:id/${action}`, { schema: { params: followRequestIdParamsSchema } }, handler);
  };
  handleFollowRequestAction('accept');
  handleFollowRequestAction('decline');
};
