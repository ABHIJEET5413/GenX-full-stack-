import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  internalNotificationEventSchema,
  markNotificationReadSchema,
  notificationIdParamsSchema,
  notificationListQuerySchema,
  notificationPreferencesSchema,
} from '@genx/shared-types';
import type { NotificationInbox } from './notification-inbox.js';
import type { NotificationService } from './notification-v2.js';
import type { PostRealtimeEventType } from './post-realtime.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const internalPostRealtimeSchema = z.object({
  type: z.enum(['comment-new', 'comment-deleted', 'comment-like']),
  postId: z.string().uuid(),
  payload: z.record(z.string(), z.unknown()),
}).strict();

export const registerNotificationRoutes = (
  app: FastifyInstance,
  notifications: NotificationService | undefined,
  inbox?: NotificationInbox | undefined,
  onPostEvent?: (event: { type: PostRealtimeEventType; postId: string; payload: Record<string, unknown> }) => void,
): void => {
  app.post('/internal/realtime/post-event', { schema: { body: internalPostRealtimeSchema } }, async (request, reply) => {
    const parsed = internalPostRealtimeSchema.parse(request.body);
    onPostEvent?.(parsed);
    return reply.code(204).send();
  });
  app.post('/internal/notifications/events', { schema: { body: internalNotificationEventSchema } }, async (request, reply) => {
    if (!notifications) return reply.code(204).send();
    try {
      await notifications.processEvent(internalNotificationEventSchema.parse(request.body));
      return reply.code(204).send();
    } catch {
      return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/internal/notifications/cleanup', async (_request, reply) => {
    if (!notifications) return reply.code(200).send({ deletedCount: 0 });
    try {
      return reply.code(200).send({ deletedCount: await notifications.runCleanup90Days() });
    } catch {
      return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/notifications', { schema: { querystring: notificationListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (notifications) {
      try { return await notifications.list(userId, notificationListQuerySchema.parse(request.query)); }
      catch { return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' }); }
    }
    if (!inbox) return reply.code(503).send({ code: 'NOTIFICATION_SERVICE_UNAVAILABLE' });
    try { return await inbox.list(userId, notificationListQuerySchema.parse(request.query)); }
    catch { return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' }); }
  });

  app.post('/v1/notifications/read', { schema: { body: markNotificationReadSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const parsed = markNotificationReadSchema.parse(request.body);
    if (notifications) {
      try { await notifications.markReadOne(userId, parsed.notificationId); return reply.code(204).send(); }
      catch { return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' }); }
    }
    if (!inbox) return reply.code(503).send({ code: 'NOTIFICATION_SERVICE_UNAVAILABLE' });
    try { await inbox.markRead(userId, parsed); return reply.code(204).send(); }
    catch { return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' }); }
  });

  if (!notifications) return;

  app.get('/v1/notifications/unread-count', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try {
      return await notifications.unreadSummary(userId);
    } catch {
      return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/notifications/:id/read', { schema: { params: notificationIdParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { id } = notificationIdParamsSchema.parse(request.params);
    try {
      await notifications.markReadOne(userId, id);
      return reply.code(204).send();
    } catch {
      return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/notifications/read-all', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try {
      await notifications.markAllRead(userId);
      return reply.code(204).send();
    } catch {
      return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.delete('/v1/notifications/:id', { schema: { params: notificationIdParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { id } = notificationIdParamsSchema.parse(request.params);
    try {
      await notifications.deleteOne(userId, id);
      return reply.code(204).send();
    } catch {
      return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/notifications/preferences', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try {
      return await notifications.getPreferences(userId);
    } catch {
      return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/notifications/preferences', { schema: { body: notificationPreferencesSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try {
      return await notifications.updatePreferences(userId, notificationPreferencesSchema.parse(request.body));
    } catch {
      return reply.code(503).send({ code: 'NOTIFICATION_PERSISTENCE_UNAVAILABLE' });
    }
  });
};
