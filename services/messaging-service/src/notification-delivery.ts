import { PrismaClient } from './generated/prisma/index.js';

export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'PUSH';
type DeliveryInput = { id: string; recipientId: string; notificationId: string; type: string; conversationId: string | null; actorId: string; count: number };

export interface NotificationDeliveryAdapter { channel: NotificationChannel; deliver(input: DeliveryInput): Promise<void>; }

export class HttpNotificationDeliveryAdapter implements NotificationDeliveryAdapter {
  constructor(readonly channel: NotificationChannel, private readonly endpoint: URL, private readonly token?: string) {}
  async deliver(input: DeliveryInput): Promise<void> {
    const response = await fetch(this.endpoint, { method: 'POST', headers: { 'content-type': 'application/json', 'idempotency-key': input.id, ...(this.token ? { authorization: `Bearer ${this.token}` } : {}) }, body: JSON.stringify(input) });
    if (!response.ok) throw new Error(`NOTIFICATION_DELIVERY_FAILED_${response.status}`);
  }
}

const endpoint = (enabled: boolean, value: string | undefined, name: string): URL | undefined => {
  if (!enabled) return undefined;
  if (!value) throw new Error(`${name}_URL is required when enabled`);
  const url = new URL(value); if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error(`${name}_URL must use http:// or https://`);
  return url;
};

export const notificationDeliveryAdapters = (environment: NodeJS.ProcessEnv): NotificationDeliveryAdapter[] => {
  const adapters: NotificationDeliveryAdapter[] = [];
  const inApp = endpoint(environment.ENABLE_NOTIFICATION_IN_APP === 'true', environment.NOTIFICATION_IN_APP_URL, 'NOTIFICATION_IN_APP');
  const email = endpoint(environment.ENABLE_NOTIFICATION_EMAIL === 'true', environment.NOTIFICATION_EMAIL_URL, 'NOTIFICATION_EMAIL');
  const push = endpoint(environment.ENABLE_NOTIFICATION_PUSH === 'true', environment.NOTIFICATION_PUSH_URL, 'NOTIFICATION_PUSH');
  if (inApp) adapters.push(new HttpNotificationDeliveryAdapter('IN_APP', inApp, environment.NOTIFICATION_IN_APP_TOKEN));
  if (email) adapters.push(new HttpNotificationDeliveryAdapter('EMAIL', email, environment.NOTIFICATION_EMAIL_TOKEN));
  if (push) adapters.push(new HttpNotificationDeliveryAdapter('PUSH', push, environment.NOTIFICATION_PUSH_TOKEN));
  return adapters;
};

export const deliverNotifications = async (prisma: PrismaClient, adapters: NotificationDeliveryAdapter[], batchSize = 100, notificationIds?: readonly string[]): Promise<number> => {
  if (adapters.length === 0) return 0;
  const events = await prisma.outboxEvent.findMany({ where: { topic: 'messaging.notification.created.v1', ...(notificationIds ? { aggregateId: { in: [...notificationIds] } } : {}) }, orderBy: { createdAt: 'asc' }, take: batchSize });
  const existingNotificationIds = new Set((await prisma.notification.findMany({ where: { id: { in: events.map((event) => event.aggregateId) } }, select: { id: true } })).map((notification) => notification.id));
  for (const event of events) if (existingNotificationIds.has(event.aggregateId)) for (const adapter of adapters) await prisma.notificationDelivery.upsert({ where: { notificationId_channel: { notificationId: event.aggregateId, channel: adapter.channel } }, create: { notificationId: event.aggregateId, channel: adapter.channel }, update: {} });
  const pending = await prisma.notificationDelivery.findMany({ where: { status: { in: ['PENDING', 'FAILED'] } }, include: { notification: true }, orderBy: { updatedAt: 'asc' }, take: batchSize });
  let delivered = 0;
  for (const delivery of pending) {
    const adapter = adapters.find((candidate) => candidate.channel === delivery.channel); if (!adapter) continue;
    const input: DeliveryInput = { id: delivery.id, recipientId: delivery.notification.recipientId, notificationId: delivery.notificationId, type: delivery.notification.type, conversationId: delivery.notification.conversationId, actorId: delivery.notification.actorId, count: delivery.notification.count };
    try { await adapter.deliver(input); await prisma.notificationDelivery.update({ where: { id: delivery.id }, data: { status: 'SENT', attempts: { increment: 1 }, lastError: null, sentAt: new Date() } }); delivered += 1; }
    catch (error: unknown) { await prisma.notificationDelivery.update({ where: { id: delivery.id }, data: { status: 'FAILED', attempts: { increment: 1 }, lastError: error instanceof Error ? error.message.slice(0, 500) : 'NOTIFICATION_DELIVERY_FAILED' } }); }
  }
  return delivered;
};
