import type { FastifyInstance, FastifyReply } from 'fastify';
import {
  conversationMessagesQuerySchema,
  conversationParamsSchema,
  dmDirectSendSchema,
  dmIdParamsSchema,
  dmReactBodySchema,
  dmSendMessageBodySchema,
  sharePostBodySchema,
  shareRecipientsQuerySchema,
} from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import type { DmReadService } from './dm-read-queries.js';
import type { DmMutationService, SentDmEventPayload } from './dm-service.js';
import { listShareRecipients, sendPostShareBatch } from './share-service.js';
import type { DmCallCoordinator } from './call-realtime.js';
import { z } from 'zod';
import {
  BlockedInteractionError,
  DmRateLimitError,
  InvalidRecipientError,
  RequestCooldownError,
  SharedPostNotFoundError,
  type DmMessageView,
} from './dm-types.js';
import {
  ConversationAccessError,
  InvalidCursorError,
  MessageOwnerError,
  MessageRequestPendingError,
  MessageUnavailableError,
  ReplyTargetError,
} from './repository.js';

export type DmRealtimeHooks = {
  onDmSent?: ((payload: SentDmEventPayload) => void) | undefined;
  onDmUnsent?: ((payload: { messageId: string; conversationId: string; memberIds: string[]; unsentAt: string }) => void) | undefined;
  onDmReaction?: ((payload: { messageId: string; conversationId: string; userId: string; emoji: string; memberIds: string[]; reactions: Array<{ userId: string; emoji: string; createdAt: string }> }) => void) | undefined;
  onDmRead?: ((payload: { conversationId: string; userId: string; memberIds: string[]; readAt: string }) => void) | undefined;
  onDmAccepted?: ((payload: { conversationId: string; acceptedBy: string; memberIds: string[]; systemMessage: DmMessageView }) => void) | undefined;
};

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const handleDmError = (error: unknown, reply: FastifyReply) => {
  if (error instanceof BlockedInteractionError) return reply.code(403).send({ code: 'RELATIONSHIP_BLOCKED', message: error.message });
  if (error instanceof RequestCooldownError) return reply.code(403).send({ code: 'REQUEST_COOLDOWN', message: error.message });
  if (error instanceof InvalidRecipientError) return reply.code(400).send({ code: 'INVALID_RECIPIENT', message: error.message });
  if (error instanceof SharedPostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND', message: error.message });
  if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
  if (error instanceof MessageRequestPendingError) return reply.code(409).send({ code: 'MESSAGE_REQUEST_PENDING', message: 'Request sent. You can send more after they accept.' });
  if (error instanceof ReplyTargetError) return reply.code(409).send({ code: 'REPLY_TARGET_UNAVAILABLE' });
  if (error instanceof MessageOwnerError) return reply.code(403).send({ code: 'MESSAGE_OWNER_REQUIRED' });
  if (error instanceof MessageUnavailableError) return reply.code(409).send({ code: 'MESSAGE_UNAVAILABLE' });
  if (error instanceof InvalidCursorError) return reply.code(400).send({ code: 'INVALID_CURSOR' });
  if (error instanceof DmRateLimitError) {
    reply.header('retry-after', String(error.retryAfterSeconds));
    return reply.code(429).send({ code: 'RATE_LIMITED', message: error.message });
  }
  console.error('[dm-route-error]', error);
  return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
};

export const registerDmRoutes = (
  app: FastifyInstance,
  deps: { prisma?: PrismaClient | undefined; dmReader?: DmReadService | undefined; dmMutations?: DmMutationService | undefined; hooks?: DmRealtimeHooks; callCoordinator?: DmCallCoordinator | undefined },
): void => {
  const { prisma, dmReader, dmMutations, hooks, callCoordinator } = deps;

  const callSyncSchema = z.object({ callId: z.string().uuid(), actorId: z.string().uuid().optional() }).strict();
  app.post('/internal/calls/sync', { schema: { body: callSyncSchema } }, async (request, reply) => {
    const actor = caller(request.headers['x-genx-user-id']);
    if (!actor) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!callCoordinator) return reply.code(200).send({ ok: false });
    const body = callSyncSchema.parse(request.body);
    return reply.code(200).send(await callCoordinator.syncExternalEvent(body.callId, body.actorId ?? actor));
  });

  app.get('/v1/conversations/:conversationId', { schema: { params: conversationParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmReader) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const params = conversationParamsSchema.parse(request.params);
    try { return await dmReader.getConversationDetail(userId, params.conversationId); }
    catch (error: unknown) { return handleDmError(error, reply); }
  });

  app.post('/v1/conversations/direct', { schema: { body: dmDirectSendSchema } }, async (request, reply) => {
    const senderId = caller(request.headers['x-genx-user-id']);
    if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmMutations) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const input = dmDirectSendSchema.parse(request.body);
    try {
      const payload = await dmMutations.sendMessage(senderId, input);
      hooks?.onDmSent?.(payload);
      return reply.code(201).send(payload.message);
    } catch (error: unknown) {
      return handleDmError(error, reply);
    }
  });

  app.post('/v1/conversations/:conversationId/messages', { schema: { params: conversationParamsSchema, body: dmSendMessageBodySchema } }, async (request, reply) => {
    const senderId = caller(request.headers['x-genx-user-id']);
    if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmMutations) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const params = conversationParamsSchema.parse(request.params);
    const input = dmSendMessageBodySchema.parse(request.body);
    try {
      const payload = await dmMutations.sendMessage(senderId, { ...input, conversationId: params.conversationId });
      hooks?.onDmSent?.(payload);
      return reply.code(201).send(payload.message);
    } catch (error: unknown) {
      return handleDmError(error, reply);
    }
  });

  app.post('/v1/conversations/:conversationId/read', { schema: { params: conversationParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmMutations) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const params = conversationParamsSchema.parse(request.params);
    try {
      const res = await dmMutations.markRead(userId, params.conversationId);
      if (res.emitSeen) hooks?.onDmRead?.({ conversationId: params.conversationId, userId, memberIds: res.memberIds, readAt: res.readAt });
      return reply.code(200).send({ readAt: res.readAt, seenEmitted: res.emitSeen });
    } catch (error: unknown) {
      return handleDmError(error, reply);
    }
  });

  app.post('/v1/conversations/:conversationId/unread', { schema: { params: conversationParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmMutations) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const params = conversationParamsSchema.parse(request.params);
    try { await dmMutations.markUnread(userId, params.conversationId); return reply.code(204).send(); }
    catch (error: unknown) { return handleDmError(error, reply); }
  });

  app.post('/v1/conversations/:conversationId/accept', { schema: { params: conversationParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmMutations) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const params = conversationParamsSchema.parse(request.params);
    try {
      const res = await dmMutations.acceptRequest(userId, params.conversationId);
      hooks?.onDmAccepted?.({ conversationId: params.conversationId, acceptedBy: userId, memberIds: res.memberIds, systemMessage: res.systemMessage });
      return reply.code(200).send({ accepted: true, systemMessage: res.systemMessage });
    } catch (error: unknown) {
      return handleDmError(error, reply);
    }
  });

  app.delete('/v1/conversations/:conversationId', { schema: { params: conversationParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmMutations) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const params = conversationParamsSchema.parse(request.params);
    try { return reply.code(200).send(await dmMutations.deleteConversation(userId, params.conversationId)); }
    catch (error: unknown) { return handleDmError(error, reply); }
  });

  app.get('/v1/conversations/:conversationId/media', { schema: { params: conversationParamsSchema, querystring: conversationMessagesQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmReader) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const params = conversationParamsSchema.parse(request.params);
    const query = conversationMessagesQuerySchema.parse(request.query);
    try { return await dmReader.listSharedMedia(userId, params.conversationId, query.cursor, query.limit); }
    catch (error: unknown) { return handleDmError(error, reply); }
  });

  app.post('/v1/messages/:id/unsend', { schema: { params: dmIdParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmMutations) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const params = dmIdParamsSchema.parse(request.params);
    try {
      const res = await dmMutations.unsendById(userId, params.id);
      hooks?.onDmUnsent?.({ messageId: params.id, conversationId: res.conversationId, memberIds: res.memberIds, unsentAt: res.unsentAt });
      return reply.code(200).send({ id: params.id, conversationId: res.conversationId, unsentAt: res.unsentAt });
    } catch (error: unknown) {
      return handleDmError(error, reply);
    }
  });

  app.post('/v1/messages/:id/react', { schema: { params: dmIdParamsSchema, body: dmReactBodySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmMutations) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const params = dmIdParamsSchema.parse(request.params);
    const body = dmReactBodySchema.parse(request.body);
    try {
      const res = await dmMutations.toggleReactionById(userId, params.id, body.emoji);
      hooks?.onDmReaction?.({
        messageId: params.id,
        conversationId: res.conversationId,
        userId,
        emoji: body.emoji,
        memberIds: res.memberIds,
        reactions: res.reactions,
      });
      return reply.code(200).send({ messageId: params.id, reactions: res.reactions });
    } catch (error: unknown) {
      return handleDmError(error, reply);
    }
  });

  app.get('/v1/share/recipients', { schema: { querystring: shareRecipientsQuerySchema } }, async (request, reply) => {
    const viewerId = caller(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!prisma || !dmReader) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const { query } = shareRecipientsQuerySchema.parse(request.query);
    try {
      return await listShareRecipients(prisma, dmReader, viewerId, query);
    } catch (error: unknown) {
      return handleDmError(error, reply);
    }
  });

  const shareSendSchema = sharePostBodySchema.extend({ postId: z.string().uuid() }).strict();
  app.post('/v1/share/send', { schema: { body: shareSendSchema } }, async (request, reply) => {
    const senderId = caller(request.headers['x-genx-user-id']);
    if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!dmMutations) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const body = shareSendSchema.parse(request.body);
    try {
      return await sendPostShareBatch(dmMutations, senderId, body, hooks?.onDmSent);
    } catch (error: unknown) {
      return handleDmError(error, reply);
    }
  });
};
