import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { blockActionSchema, commentListQuerySchema, completeUploadSchema, conversationArchiveSchema, conversationMuteSchema, createCommentSchema, createConversationSchema, createPostSchema, createUploadSchema, editMessageSchema, feedListQuerySchema, loginRequestSchema, markNotificationReadSchema, messageReactionSchema, messageReceiptSchema, messageSearchQuerySchema, notificationListQuerySchema, postActionSchema, postParamsSchema, profileUpdateSchema, registerRequestSchema, relationshipActionSchema, relationshipPreferenceSchema, sendMessageSchema, unsendMessageSchema } from '@genx/shared-types';
import { AccessVerifier } from './access-verifier.js';
import type { AuthServiceClient } from './auth-client.js';
import type { ContentServiceClient } from './content-client.js';
import type { MessagingServiceClient } from './messaging-client.js';
import type { UserServiceClient } from './user-client.js';

type Dependencies = { authClient: AuthServiceClient; userClient?: UserServiceClient; contentClient?: ContentServiceClient; messagingClient?: MessagingServiceClient; accessVerifier?: AccessVerifier };
export const buildGateway = ({ authClient, userClient, contentClient, messagingClient, accessVerifier }: Dependencies): FastifyInstance => {
  const app = Fastify({ logger: true, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.get('/health/live', async () => ({ status: 'ok' }));
  app.post('/v1/auth/register', { schema: { body: registerRequestSchema } }, async (request, reply) => {
    const input = registerRequestSchema.parse(request.body);
    try {
      const result = await authClient.register(input, request.id);
      return reply.code(result.status).send(result.body);
    } catch { return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', message: 'Authentication is temporarily unavailable', requestId: request.id }); }
  });
  app.post('/v1/auth/login', { schema: { body: loginRequestSchema } }, async (request, reply) => {
    try { const result = await authClient.login(loginRequestSchema.parse(request.body), request.id); if (result.setCookie) reply.header('set-cookie', result.setCookie); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', message: 'Authentication is temporarily unavailable', requestId: request.id }); }
  });
  app.post('/v1/auth/refresh', async (request, reply) => {
    try { const result = await authClient.refresh(request.headers.cookie, request.id); if (result.setCookie) reply.header('set-cookie', result.setCookie); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', message: 'Authentication is temporarily unavailable', requestId: request.id }); }
  });
  const socialRoute = (path: string, schema: typeof profileUpdateSchema | typeof relationshipActionSchema | typeof blockActionSchema) => app.post(path, { schema: { body: schema } }, async (request, reply) => {
    if (!userClient || !accessVerifier) return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    try { const result = await userClient.request(path, userId, request.id, request.body); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id }); }
  });
  socialRoute('/v1/profiles/me', profileUpdateSchema);
  socialRoute('/v1/relationships/follow', relationshipActionSchema);
  socialRoute('/v1/relationships/block', blockActionSchema);
  socialRoute('/v1/relationships/preference', relationshipPreferenceSchema);
  const socialListRoute = (path: string) => app.get(path, async (request, reply) => {
    if (!userClient || !accessVerifier) return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    const query = new URLSearchParams(request.query as Record<string, string>).toString();
    try { const result = await userClient.get(query ? `${path}?${query}` : path, userId, request.id); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id }); }
  });
  socialListRoute('/v1/relationships/followers');
  socialListRoute('/v1/relationships/following');
  socialListRoute('/v1/profiles/me');
  app.get('/v1/profiles/:userId', async (request, reply) => {
    if (!userClient || !accessVerifier) return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    try { const result = await userClient.get(`/v1/profiles/${encodeURIComponent((request.params as { userId: string }).userId)}`, userId, request.id); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id }); }
  });
  const contentRoute = (path: string, schema: typeof createPostSchema | typeof createUploadSchema | typeof completeUploadSchema | typeof postActionSchema | typeof createCommentSchema) => app.post(path, { schema: { body: schema } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    try { const result = await contentClient.request(path, userId, request.id, request.body); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id }); }
  });
  contentRoute('/v1/media/uploads', createUploadSchema);
  contentRoute('/v1/media/uploads/complete', completeUploadSchema);
  contentRoute('/v1/posts', createPostSchema);
  contentRoute('/v1/posts/like', postActionSchema);
  contentRoute('/v1/posts/save', postActionSchema);
  contentRoute('/v1/posts/archive', postActionSchema);
  contentRoute('/v1/posts/pin', postActionSchema);
  contentRoute('/v1/comments', createCommentSchema);
  const messagingRoute = (path: string, schema: typeof createConversationSchema | typeof sendMessageSchema | typeof messageReceiptSchema | typeof editMessageSchema | typeof unsendMessageSchema | typeof messageReactionSchema | typeof conversationMuteSchema | typeof conversationArchiveSchema | typeof markNotificationReadSchema) => app.post(path, { schema: { body: schema } }, async (request, reply) => {
    if (!messagingClient || !accessVerifier) return reply.code(503).send({ code: 'MESSAGING_SERVICE_UNAVAILABLE', requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    try { const result = await messagingClient.request(path, userId, request.id, request.body); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'MESSAGING_SERVICE_UNAVAILABLE', requestId: request.id }); }
  });
  messagingRoute('/v1/conversations', createConversationSchema);
  messagingRoute('/v1/messages', sendMessageSchema);
  messagingRoute('/v1/messages/receipt', messageReceiptSchema);
  messagingRoute('/v1/messages/edit', editMessageSchema);
  messagingRoute('/v1/messages/unsend', unsendMessageSchema);
  messagingRoute('/v1/messages/reaction', messageReactionSchema);
  messagingRoute('/v1/messages/reaction/remove', messageReactionSchema);
  messagingRoute('/v1/conversations/mute', conversationMuteSchema);
  messagingRoute('/v1/conversations/archive', conversationArchiveSchema);
  messagingRoute('/v1/notifications/read', markNotificationReadSchema);
  app.get('/v1/messages/search', { schema: { querystring: messageSearchQuerySchema } }, async (request, reply) => {
    if (!messagingClient || !messagingClient.get || !accessVerifier) return reply.code(503).send({ code: 'MESSAGING_SERVICE_UNAVAILABLE', requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    const input = messageSearchQuerySchema.parse(request.query); const query = new URLSearchParams({ query: input.query, limit: String(input.limit) });
    if (input.conversationId) query.set('conversationId', input.conversationId); if (input.cursor) query.set('cursor', input.cursor);
    try { const result = await messagingClient.get(`/v1/messages/search?${query.toString()}`, userId, request.id); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'MESSAGING_SERVICE_UNAVAILABLE', requestId: request.id }); }
  });
  app.get('/v1/notifications', { schema: { querystring: notificationListQuerySchema } }, async (request, reply) => {
    if (!messagingClient || !messagingClient.get || !accessVerifier) return reply.code(503).send({ code: 'MESSAGING_SERVICE_UNAVAILABLE', requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    const input = notificationListQuerySchema.parse(request.query); const query = new URLSearchParams({ limit: String(input.limit) });
    if (input.cursor) query.set('cursor', input.cursor);
    try { const result = await messagingClient.get(`/v1/notifications?${query.toString()}`, userId, request.id); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'MESSAGING_SERVICE_UNAVAILABLE', requestId: request.id }); }
  });
  app.get('/v1/posts/me', async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    const query = new URLSearchParams(request.query as Record<string, string>).toString();
    try { const result = await contentClient.get(query ? `/v1/posts/me?${query}` : '/v1/posts/me', userId, request.id); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id }); }
  });
  app.get('/v1/feed', { schema: { querystring: feedListQuerySchema } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    const input = feedListQuerySchema.parse(request.query); const search = new URLSearchParams({ limit: String(input.limit) });
    if (input.cursor) search.set('cursor', input.cursor);
    try { const result = await contentClient.get(`/v1/feed?${search.toString()}`, userId, request.id); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id }); }
  });
  app.get('/v1/posts/:postId/comments', { schema: { params: postParamsSchema, querystring: commentListQuerySchema } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    const params = postParamsSchema.parse(request.params); const input = commentListQuerySchema.parse(request.query); const search = new URLSearchParams({ limit: String(input.limit) });
    if (input.cursor) search.set('cursor', input.cursor);
    if (input.parentCommentId) search.set('parentCommentId', input.parentCommentId);
    const query = search.toString();
    const path = `/v1/posts/${encodeURIComponent(params.postId)}/comments${query ? `?${query}` : ''}`;
    try { const result = await contentClient.get(path, userId, request.id); return reply.code(result.status).send(result.body); }
    catch { return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id }); }
  });
  return app;
};
