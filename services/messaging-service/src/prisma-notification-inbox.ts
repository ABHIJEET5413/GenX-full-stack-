import { PrismaClient } from './generated/prisma/index.js';
import type { MarkNotificationRead, NotificationInbox, NotificationListQuery, NotificationPage } from './notification-inbox.js';

export class PrismaNotificationInbox implements NotificationInbox {
  constructor(private readonly prisma: PrismaClient) {}
  async list(recipientId: string, input: NotificationListQuery): Promise<NotificationPage> {
    const key = input.cursor ? this.decodeCursor(input.cursor) : undefined;
    const rows = await this.prisma.notification.findMany({ where: { recipientId, ...(key ? { OR: [{ latestEventAt: { lt: key.latestEventAt } }, { latestEventAt: key.latestEventAt, id: { lt: key.id } }] } : {}) }, orderBy: [{ latestEventAt: 'desc' }, { id: 'desc' }], take: input.limit + 1 });
    const items = rows.slice(0, input.limit); const last = items.at(-1);
    return { items, ...(rows.length > input.limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.latestEventAt.toISOString(), last.id])).toString('base64url') } : {}) };
  }
  async markRead(recipientId: string, input: MarkNotificationRead): Promise<void> {
    await this.prisma.notification.updateMany({ where: { id: input.notificationId, recipientId, readAt: null }, data: { readAt: new Date() } });
  }
  private decodeCursor(cursor: string): { latestEventAt: Date; id: string } {
    try { const [timestamp, id] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[]; if (typeof timestamp !== 'string' || typeof id !== 'string') throw new Error(); const latestEventAt = new Date(timestamp); if (Number.isNaN(latestEventAt.valueOf())) throw new Error(); return { latestEventAt, id }; } catch { throw new Error('INVALID_CURSOR'); }
  }
}
