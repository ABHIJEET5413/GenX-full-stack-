import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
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
  messagePinSchema,
  messageReactionSchema,
  messageReceiptSchema,
  messageRequestListQuerySchema,
  messageSearchQuerySchema,
  messageStarSchema,
  presenceQuerySchema,
  presenceUpdateSchema,
  respondMessageRequestSchema,
  sendMessageSchema,
  unsendMessageSchema,
} from '@genx/shared-types';
import {
  assertSafePreviewUrl,
  LinkPreviewDisabledError,
  LinkPreviewFetchError,
  UnsafeLinkPreviewError,
  type LinkPreviewFetcher,
} from './link-preview.js';
import type { NotificationInbox } from './notification-inbox.js';
import type { NotificationService } from './notification-v2.js';
import type { DmReadService } from './dm-read-queries.js';
import type { DmMutationService } from './dm-service.js';
import type { DmCallCoordinator } from './call-realtime.js';
import { BlockedInteractionError } from './dm-types.js';
import { registerDmRoutes, type DmRealtimeHooks } from './routes-dm.js';
import { registerNotificationRoutes } from './routes-notifications.js';
import { registerWatchInternalRoutes, type WatchInternalHooks } from './routes-watch-internal.js';
import { registerVoiceInternalRoutes, type VoiceBroadcastHook } from './routes-voice-internal.js';
import type { PostRealtimeEventType } from './post-realtime.js';
import type { PrismaClient } from './generated/prisma/index.js';
import type { PresenceRecord, PresenceStore, PresenceVisibilityCheck } from './presence.js';
import {
  ConversationAccessError,
  InvalidCursorError,
  MessageOwnerError,
  MessageRequestAccessError,
  MessageRequestPendingError,
  MessageUnavailableError,
  ReplyTargetError,
  type MessageRecord,
  type MessagingRepository,
} from './repository.js';

export type AppDependencies = {
  repository: MessagingRepository;
  prisma?: PrismaClient | undefined;
  inbox?: NotificationInbox | undefined;
  notifications?: NotificationService | undefined;
  dmReader?: DmReadService | undefined;
  dmMutations?: DmMutationService | undefined;
  dmHooks?: DmRealtimeHooks | undefined;
  watchHooks?: WatchInternalHooks | undefined;
  onVoiceBroadcast?: VoiceBroadcastHook | undefined;
  callCoordinator?: DmCallCoordinator | undefined;
  onMessageSent?: ((message: MessageRecord) => void) | undefined;
  onPostEvent?: ((event: { type: PostRealtimeEventType; postId: string; payload: Record<string, unknown> }) => void) | undefined;
  linkPreviewFetcher?: LinkPreviewFetcher | undefined;
  presenceStore?: PresenceStore | undefined;
  presenceVisibilityCheck?: PresenceVisibilityCheck | undefined;
  onPresenceUpdated?: ((record: PresenceRecord) => void) | undefined;
};

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

export const buildApp = ({
  repository,
  prisma,
  inbox,
  notifications,
  dmReader,
  dmMutations,
  dmHooks, watchHooks, onVoiceBroadcast, callCoordinator, onMessageSent, onPostEvent, linkPreviewFetcher, presenceStore, presenceVisibilityCheck, onPresenceUpdated,
}: AppDependencies): FastifyInstance => {
  const app = Fastify({ logger: true, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_request, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }),
  );

  app.post('/v1/conversations', { schema: { body: createConversationSchema } }, async (request, reply) => {
    const creatorId = caller(request.headers['x-genx-user-id']);
    if (!creatorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(201).send(await repository.createConversation(creatorId, createConversationSchema.parse(request.body))); }
    catch { return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' }); }
  });

  app.get('/v1/conversations', { schema: { querystring: conversationListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = conversationListQuerySchema.parse(request.query);
    if (dmReader) {
      const folder = query.folder ?? (query.includeArchived ? 'archived' : 'inbox');
      try { return await dmReader.listFolder(userId, folder, query.cursor, query.limit); }
      catch (error: unknown) {
        if (error instanceof InvalidCursorError) return reply.code(400).send({ code: 'INVALID_CURSOR' });
        return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
      }
    }
    if (!repository.listConversations) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    try { return await repository.listConversations(userId, query.cursor, query.limit, query.includeArchived); }
    catch (error: unknown) {
      if (error instanceof InvalidCursorError) return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/conversations/:conversationId/messages', { schema: { params: conversationParamsSchema, querystring: conversationMessagesQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = conversationParamsSchema.parse(request.params);
    const query = conversationMessagesQuerySchema.parse(request.query);
    if (dmReader) {
      try { return await dmReader.listMessages(userId, params.conversationId, query.cursor, query.limit); }
      catch (error: unknown) {
        if (error instanceof BlockedInteractionError) return reply.code(403).send({ code: 'RELATIONSHIP_BLOCKED' });
        if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
        if (error instanceof InvalidCursorError) return reply.code(400).send({ code: 'INVALID_CURSOR' });
        return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
      }
    }
    if (!repository.listMessages) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    try { return await repository.listMessages(userId, params.conversationId, query.cursor, query.limit); }
    catch (error: unknown) {
      if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
      if (error instanceof InvalidCursorError) return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  registerDmRoutes(app, { prisma, dmReader, dmMutations, ...(dmHooks ? { hooks: dmHooks } : {}), ...(callCoordinator ? { callCoordinator } : {}) });
  registerWatchInternalRoutes(app, {
    prisma,
    dmReader,
    dmMutations,
    notifications,
    hooks: {
      onDmSent: watchHooks?.onDmSent ?? dmHooks?.onDmSent,
      onWatchBroadcast: watchHooks?.onWatchBroadcast,
      onWatchInviteUpdated: watchHooks?.onWatchInviteUpdated,
    },
  });
  registerVoiceInternalRoutes(app, onVoiceBroadcast);

  app.post('/v1/message-requests', { schema: { body: createMessageRequestSchema } }, async (request, reply) => {
    const requesterId = caller(request.headers['x-genx-user-id']);
    if (!requesterId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.createMessageRequest) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    try { return reply.code(201).send(await repository.createMessageRequest(requesterId, createMessageRequestSchema.parse(request.body))); }
    catch (error: unknown) {
      if (error instanceof MessageRequestAccessError) return reply.code(403).send({ code: 'MESSAGE_REQUEST_ACCESS_DENIED' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/message-requests/respond', { schema: { body: respondMessageRequestSchema } }, async (request, reply) => {
    const recipientId = caller(request.headers['x-genx-user-id']);
    if (!recipientId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.respondMessageRequest) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    try { return reply.code(200).send(await repository.respondMessageRequest(recipientId, respondMessageRequestSchema.parse(request.body))); }
    catch (error: unknown) {
      if (error instanceof MessageRequestAccessError) return reply.code(403).send({ code: 'MESSAGE_REQUEST_ACCESS_DENIED' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/message-requests', { schema: { querystring: messageRequestListQuerySchema } }, async (request, reply) => {
    const recipientId = caller(request.headers['x-genx-user-id']);
    if (!recipientId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.listMessageRequests) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    try { return await repository.listMessageRequests(recipientId, messageRequestListQuerySchema.parse(request.query)); }
    catch (error: unknown) {
      if (error instanceof InvalidCursorError) return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/messages', { schema: { body: sendMessageSchema } }, async (request, reply) => {
    const senderId = caller(request.headers['x-genx-user-id']);
    if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const parsed = sendMessageSchema.parse(request.body);
    let linkPreviewTitle: string | null | undefined;
    let linkPreviewDescription: string | null | undefined;
    if (parsed.linkPreviewUrl) {
      try {
        assertSafePreviewUrl(parsed.linkPreviewUrl);
        if (linkPreviewFetcher?.isEnabled()) {
          const preview = await linkPreviewFetcher.fetch(parsed.linkPreviewUrl);
          linkPreviewTitle = preview.title;
          linkPreviewDescription = preview.description;
        }
      } catch (error: unknown) {
        if (error instanceof UnsafeLinkPreviewError) return reply.code(400).send({ code: 'UNSAFE_LINK_PREVIEW_URL' });
      }
    }
    try {
      const message = await repository.send(senderId, { ...parsed, linkPreviewTitle, linkPreviewDescription });
      onMessageSent?.(message);
      return reply.code(201).send(message);
    } catch (error: unknown) {
      if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
      if (error instanceof ReplyTargetError) return reply.code(409).send({ code: 'REPLY_TARGET_UNAVAILABLE' });
      if (error instanceof MessageRequestPendingError) return reply.code(409).send({ code: 'MESSAGE_REQUEST_PENDING' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/messages/forward', { schema: { body: forwardMessageSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.forward) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    try {
      const message = await repository.forward(userId, forwardMessageSchema.parse(request.body));
      onMessageSent?.(message);
      return reply.code(201).send(message);
    } catch (error: unknown) {
      if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
      if (error instanceof MessageUnavailableError) return reply.code(409).send({ code: 'MESSAGE_UNAVAILABLE' });
      if (error instanceof MessageRequestPendingError) return reply.code(409).send({ code: 'MESSAGE_REQUEST_PENDING' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/messages/star', { schema: { body: messageStarSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.setStar) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    try { await repository.setStar(userId, messageStarSchema.parse(request.body)); return reply.code(204).send(); }
    catch (error: unknown) {
      if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
      if (error instanceof MessageUnavailableError) return reply.code(409).send({ code: 'MESSAGE_UNAVAILABLE' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/messages/starred', { schema: { querystring: conversationMessagesQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.listStarred) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    const query = conversationMessagesQuerySchema.parse(request.query);
    try { return await repository.listStarred(userId, query.cursor, query.limit); }
    catch (error: unknown) {
      if (error instanceof InvalidCursorError) return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/messages/link-preview', { schema: { body: linkPreviewRequestSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!linkPreviewFetcher) return reply.code(503).send({ code: 'LINK_PREVIEW_DISABLED' });
    try { return await linkPreviewFetcher.fetch(linkPreviewRequestSchema.parse(request.body).url); }
    catch (error: unknown) {
      if (error instanceof UnsafeLinkPreviewError) return reply.code(400).send({ code: 'UNSAFE_LINK_PREVIEW_URL' });
      if (error instanceof LinkPreviewDisabledError) return reply.code(503).send({ code: 'LINK_PREVIEW_DISABLED' });
      if (error instanceof LinkPreviewFetchError) return reply.code(502).send({ code: 'LINK_PREVIEW_FETCH_FAILED' });
      return reply.code(502).send({ code: 'LINK_PREVIEW_FETCH_FAILED' });
    }
  });

  app.post('/v1/presence', { schema: { body: presenceUpdateSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!presenceStore) return reply.code(503).send({ code: 'PRESENCE_UNAVAILABLE' });
    try {
      const record = await presenceStore.heartbeat(userId, presenceUpdateSchema.parse(request.body).status);
      onPresenceUpdated?.(record);
      return record;
    } catch {
      return reply.code(503).send({ code: 'PRESENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/presence/query', { schema: { body: presenceQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!presenceStore) return reply.code(503).send({ code: 'PRESENCE_UNAVAILABLE' });
    try {
      const items = await presenceStore.getStatuses(userId, presenceQuerySchema.parse(request.body).userIds, presenceVisibilityCheck);
      return { items };
    } catch {
      return reply.code(503).send({ code: 'PRESENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/messages/search', { schema: { querystring: messageSearchQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return await repository.search(userId, messageSearchQuerySchema.parse(request.query)); }
    catch (error: unknown) {
      if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
      if (error instanceof InvalidCursorError) return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  registerNotificationRoutes(app, notifications, inbox, onPostEvent);

  app.post('/v1/messages/receipt', { schema: { body: messageReceiptSchema } }, async (request, reply) => {
    const readerId = caller(request.headers['x-genx-user-id']);
    if (!readerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(200).send(await repository.markReceipt(readerId, messageReceiptSchema.parse(request.body))); }
    catch (error: unknown) {
      if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/messages/edit', { schema: { body: editMessageSchema } }, async (request, reply) => {
    const senderId = caller(request.headers['x-genx-user-id']);
    if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(200).send(await repository.edit(senderId, editMessageSchema.parse(request.body))); }
    catch (error: unknown) {
      if (error instanceof MessageOwnerError) return reply.code(403).send({ code: 'MESSAGE_OWNER_REQUIRED' });
      if (error instanceof MessageUnavailableError) return reply.code(409).send({ code: 'MESSAGE_UNAVAILABLE' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/messages/unsend', { schema: { body: unsendMessageSchema } }, async (request, reply) => {
    const senderId = caller(request.headers['x-genx-user-id']);
    if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(200).send(await repository.unsend(senderId, unsendMessageSchema.parse(request.body))); }
    catch (error: unknown) {
      if (error instanceof MessageOwnerError) return reply.code(403).send({ code: 'MESSAGE_OWNER_REQUIRED' });
      if (error instanceof MessageUnavailableError) return reply.code(409).send({ code: 'MESSAGE_UNAVAILABLE' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  const reaction = (path: string, remove: boolean) =>
    app.post(path, { schema: { body: messageReactionSchema } }, async (request, reply) => {
      const userId = caller(request.headers['x-genx-user-id']);
      if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
      try {
        await (remove ? repository.removeReaction(userId, messageReactionSchema.parse(request.body)) : repository.addReaction(userId, messageReactionSchema.parse(request.body)));
        return reply.code(204).send();
      } catch (error: unknown) {
        if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
        if (error instanceof MessageUnavailableError) return reply.code(409).send({ code: 'MESSAGE_UNAVAILABLE' });
        return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
      }
    });
  reaction('/v1/messages/reaction', false);
  reaction('/v1/messages/reaction/remove', true);

  app.post('/v1/messages/pin', { schema: { body: messagePinSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.setPin) return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    try { await repository.setPin(userId, messagePinSchema.parse(request.body)); return reply.code(204).send(); }
    catch (error: unknown) {
      if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
      if (error instanceof MessageUnavailableError) return reply.code(409).send({ code: 'MESSAGE_UNAVAILABLE' });
      return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
    }
  });

  const preference = (path: string, action: 'mute' | 'archive') =>
    app.post(path, { schema: { body: action === 'mute' ? conversationMuteSchema : conversationArchiveSchema } }, async (request, reply) => {
      const userId = caller(request.headers['x-genx-user-id']);
      if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
      try {
        if (action === 'mute') await repository.setMute(userId, conversationMuteSchema.parse(request.body));
        else await repository.setArchive(userId, conversationArchiveSchema.parse(request.body));
        return reply.code(204).send();
      } catch (error: unknown) {
        if (error instanceof ConversationAccessError) return reply.code(403).send({ code: 'CONVERSATION_ACCESS_DENIED' });
        return reply.code(503).send({ code: 'MESSAGING_PERSISTENCE_UNAVAILABLE' });
      }
    });
  preference('/v1/conversations/mute', 'mute');
  preference('/v1/conversations/archive', 'archive');

  return app;
};
