import type { z } from 'zod';
import type { markNotificationReadSchema, notificationListQuerySchema } from '@genx/shared-types';

export type NotificationListQuery = z.infer<typeof notificationListQuerySchema>;
export type MarkNotificationRead = z.infer<typeof markNotificationReadSchema>;
export type NotificationRecord = {
  id: string;
  recipientId: string;
  groupKey: string;
  type: string;
  conversationId: string | null;
  actorId: string;
  count: number;
  metadata?: unknown;
  latestEventAt: Date;
  readAt: Date | null;
};
export type NotificationPage = { items: NotificationRecord[]; nextCursor?: string };

export interface NotificationInbox {
  list(recipientId: string, input: NotificationListQuery): Promise<NotificationPage>;
  markRead(recipientId: string, input: MarkNotificationRead): Promise<void>;
}

export class UnavailableNotificationInbox implements NotificationInbox {
  async list(): Promise<NotificationPage> { throw new Error('NOTIFICATION_PERSISTENCE_UNAVAILABLE'); }
  async markRead(): Promise<void> { throw new Error('NOTIFICATION_PERSISTENCE_UNAVAILABLE'); }
}
