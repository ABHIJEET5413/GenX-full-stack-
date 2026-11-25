import type { FastifyInstance } from 'fastify';
import {
  conversationArchiveSchema,
  conversationListQuerySchema,
  conversationMessagesQuerySchema,
  conversationMuteSchema,
  conversationParamsSchema,
  createConversationSchema,
  createMessageRequestSchema,
  editMessageSchema,
  forwardMessageSchema,
  linkPreviewRequestSchema,
  markNotificationReadSchema,
  messagePinSchema,
  messageReactionSchema,
  messageReceiptSchema,
  messageRequestListQuerySchema,
  messageSearchQuerySchema,
  messageStarSchema,
  notificationListQuerySchema,
  presenceQuerySchema,
  presenceUpdateSchema,
  respondMessageRequestSchema,
  sendMessageSchema,
  unsendMessageSchema
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { MessagingServiceClient } from '../messaging-client.js';
import type { UserServiceClient } from '../user-client.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost } from './helpers.js';

type MessagingRouteDeps = {
  messagingClient?: MessagingServiceClient | undefined;
  userClient?: UserServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

const UNAVAILABLE = 'MESSAGING_SERVICE_UNAVAILABLE';
const interactionAllowed = (value: unknown): value is { allowed: boolean } =>
  typeof value === 'object' && value !== null && 'allowed' in value && typeof value.allowed === 'boolean';

export const registerMessagingRoutes = (
  app: FastifyInstance,
  { messagingClient, userClient, accessVerifier }: MessagingRouteDeps
): void => {
  registerProtectedPost(app, '/v1/conversations', createConversationSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/messages', sendMessageSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/messages/forward', forwardMessageSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/messages/star', messageStarSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/messages/link-preview', linkPreviewRequestSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/messages/receipt', messageReceiptSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/messages/edit', editMessageSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/messages/unsend', unsendMessageSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/messages/reaction', messageReactionSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/messages/reaction/remove', messageReactionSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/messages/pin', messagePinSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/message-requests/respond', respondMessageRequestSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/conversations/mute', conversationMuteSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/conversations/archive', conversationArchiveSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/notifications/read', markNotificationReadSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/presence', presenceUpdateSchema, messagingClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/presence/query', presenceQuerySchema, messagingClient, accessVerifier, UNAVAILABLE);

  app.post('/v1/message-requests', { schema: { body: createMessageRequestSchema } }, async (request, reply) => {
    if (!messagingClient || !userClient || !accessVerifier) {
      return reply.code(503).send({ code: 'MESSAGE_REQUESTS_UNAVAILABLE', requestId: request.id });
    }
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    const input = createMessageRequestSchema.parse(request.body);
    try {
      const policy = await userClient.get(`/v1/relationships/can-interact/${input.recipientId}`, userId, request.id);
      if (policy.status !== 200 || !interactionAllowed(policy.body)) {
        return reply.code(503).send({ code: 'USER_POLICY_UNAVAILABLE', requestId: request.id });
      }
      if (!policy.body.allowed) return reply.code(403).send({ code: 'RELATIONSHIP_BLOCKED', requestId: request.id });
      const result = await messagingClient.request('/v1/message-requests', userId, request.id, input);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: 'MESSAGE_REQUESTS_UNAVAILABLE', requestId: request.id });
    }
  });

  registerProtectedGet(
    app,
    '/v1/conversations',
    messagingClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => {
      const input = conversationListQuerySchema.parse(request.query);
      const query = new URLSearchParams({ limit: String(input.limit) });
      if (input.cursor) query.set('cursor', input.cursor);
      if (input.includeArchived !== undefined) query.set('includeArchived', String(input.includeArchived));
      return `/v1/conversations?${query.toString()}`;
    },
    { querystring: conversationListQuerySchema }
  );

  registerProtectedGet(
    app,
    '/v1/conversations/:conversationId/messages',
    messagingClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => {
      const params = conversationParamsSchema.parse(request.params);
      const query = buildCursorQuery(conversationMessagesQuerySchema.parse(request.query));
      return `/v1/conversations/${encodeURIComponent(params.conversationId)}/messages?${query}`;
    },
    { params: conversationParamsSchema, querystring: conversationMessagesQuerySchema }
  );

  registerProtectedGet(
    app,
    '/v1/messages/starred',
    messagingClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => `/v1/messages/starred?${buildCursorQuery(conversationMessagesQuerySchema.parse(request.query))}`,
    { querystring: conversationMessagesQuerySchema }
  );

  registerProtectedGet(
    app,
    '/v1/message-requests',
    messagingClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => `/v1/message-requests?${buildCursorQuery(messageRequestListQuerySchema.parse(request.query))}`,
    { querystring: messageRequestListQuerySchema }
  );

  registerProtectedGet(
    app,
    '/v1/messages/search',
    messagingClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => {
      const input = messageSearchQuerySchema.parse(request.query);
      const query = new URLSearchParams({ query: input.query, limit: String(input.limit) });
      if (input.conversationId) query.set('conversationId', input.conversationId);
      if (input.cursor) query.set('cursor', input.cursor);
      return `/v1/messages/search?${query.toString()}`;
    },
    { querystring: messageSearchQuerySchema }
  );

  registerProtectedGet(
    app,
    '/v1/notifications',
    messagingClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => `/v1/notifications?${buildCursorQuery(notificationListQuerySchema.parse(request.query))}`,
    { querystring: notificationListQuerySchema }
  );
};
