import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { conversationArchiveSchema, conversationMuteSchema, createConversationSchema, editMessageSchema, markNotificationReadSchema, messageReactionSchema, messageReceiptSchema, messageSearchQuerySchema, notificationListQuerySchema, sendMessageSchema, unsendMessageSchema } from '@genx/shared-types';
import type { NotificationInbox } from './notification-inbox.js';
import { ConversationAccessError, MessageOwnerError, MessageUnavailableError, ReplyTargetError, type MessagingRepository } from './repository.js';

const caller = (value: string | string[] | undefined): string | undefined => typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;
export const buildApp = ({ repository, inbox }: { repository: MessagingRepository; inbox?: NotificationInbox }): FastifyInstance => {
  const app = Fastify({ logger: true, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler); app.setSerializerCompiler(serializerCompiler);
  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_request, reply) => (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));
  app.post('/v1/conversations', { schema: { body: createConversationSchema } }, async (request, reply) => {
    const creatorId = caller(request.headers['x-genx-user-id']); if (!creatorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(201).send(await repository.createConversation(creatorId, createConversationSchema.parse(request.body))); }
    catch { return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.post('/v1/messages', { schema: { body: sendMessageSchema } }, async (request, reply) => {
    const senderId = caller(request.headers['x-genx-user-id']); if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(201).send(await repository.send(senderId, sendMessageSchema.parse(request.body))); }
    catch (error: unknown) { if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' }); if (error instanceof ReplyTargetError) return reply.code(409).send({ code: 'REPLY_TARGET_UNAVAILABLE' }); return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.get('/v1/messages/search', { schema: { querystring: messageSearchQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']); if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return await repository.search(userId, messageSearchQuerySchema.parse(request.query)); }
    catch (error: unknown) { if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' }); return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.get('/v1/notifications', { schema: { querystring: notificationListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']); if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!inbox) return reply.code(503).send({ code: 'NOTIFICATION_SERVICE_UNAVAILABLE' });
    try { return await inbox.list(userId, notificationListQuerySchema.parse(request.query)); }
    catch { return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.post('/v1/notifications/read', { schema: { body: markNotificationReadSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']); if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!inbox) return reply.code(503).send({ code: 'NOTIFICATION_SERVICE_UNAVAILABLE' });
    try { await inbox.markRead(userId, markNotificationReadSchema.parse(request.body)); return reply.code(204).send(); }
    catch { return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.post('/v1/messages/receipt', { schema: { body: messageReceiptSchema } }, async (request, reply) => {
    const readerId = caller(request.headers['x-genx-user-id']); if (!readerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(200).send(await repository.markReceipt(readerId, messageReceiptSchema.parse(request.body))); }
    catch (error: unknown) { if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' }); return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.post('/v1/messages/edit', { schema: { body: editMessageSchema } }, async (request, reply) => {
    const senderId = caller(request.headers['x-genx-user-id']); if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(200).send(await repository.edit(senderId, editMessageSchema.parse(request.body))); }
    catch (error: unknown) { if (error instanceof MessageOwnerError) return reply.code(403).send({ code: 'MESSAGE_OWNER_REQUIRED' }); if (error instanceof MessageUnavailableError) return reply.code(409).send({ code: 'MESSAGE_UNAVAILABLE' }); return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.post('/v1/messages/unsend', { schema: { body: unsendMessageSchema } }, async (request, reply) => {
    const senderId = caller(request.headers['x-genx-user-id']); if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(200).send(await repository.unsend(senderId, unsendMessageSchema.parse(request.body))); }
    catch (error: unknown) { if (error instanceof MessageOwnerError) return reply.code(403).send({ code: 'MESSAGE_OWNER_REQUIRED' }); if (error instanceof MessageUnavailableError) return reply.code(409).send({ code: 'MESSAGE_UNAVAILABLE' }); return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' }); }
  });
  const reaction = (path: string, remove: boolean) => app.post(path, { schema: { body: messageReactionSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']); if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { await (remove ? repository.removeReaction(userId, messageReactionSchema.parse(request.body)) : repository.addReaction(userId, messageReactionSchema.parse(request.body))); return reply.code(204).send(); }
    catch (error: unknown) { if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' }); if (error instanceof MessageUnavailableError) return reply.code(409).send({ code: 'MESSAGE_UNAVAILABLE' }); return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' }); }
  });
  reaction('/v1/messages/reaction', false);
  reaction('/v1/messages/reaction/remove', true);
  const preference = (path: string, action: 'mute' | 'archive') => app.post(path, { schema: { body: action === 'mute' ? conversationMuteSchema : conversationArchiveSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']); if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { if (action === 'mute') await repository.setMute(userId, conversationMuteSchema.parse(request.body)); else await repository.setArchive(userId, conversationArchiveSchema.parse(request.body)); return reply.code(204).send(); }
    catch (error: unknown) { if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' }); return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' }); }
  });
  preference('/v1/conversations/mute', 'mute');
  preference('/v1/conversations/archive', 'archive');
  return app;
};
