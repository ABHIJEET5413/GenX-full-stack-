import { connect, type ConfirmChannel } from 'amqplib';
import type { PrismaClient } from './generated/prisma/index.js';

export type PublishedEvent = { id: string; topic: string; aggregateId: string; payload: unknown; createdAt: Date };
export interface EventPublisher { publish(event: PublishedEvent): Promise<void>; close(): Promise<void>; }

export class RabbitMqEventPublisher implements EventPublisher {
  private constructor(private readonly connection: { close(): Promise<void> }, private readonly channel: ConfirmChannel, private readonly exchange: string) {}
  static async create(url: string, exchange = 'genx.events'): Promise<RabbitMqEventPublisher> {
    const connection = await connect(url); const channel = await connection.createConfirmChannel();
    await channel.assertExchange(exchange, 'topic', { durable: true });
    return new RabbitMqEventPublisher(connection, channel, exchange);
  }
  async publish(event: PublishedEvent): Promise<void> {
    this.channel.publish(this.exchange, event.topic, Buffer.from(JSON.stringify(event)), { contentType: 'application/json', deliveryMode: 2, messageId: event.id, timestamp: Math.floor(event.createdAt.valueOf() / 1_000), type: event.topic });
    await this.channel.waitForConfirms();
  }
  async close(): Promise<void> { await this.channel.close(); await this.connection.close(); }
}

export const rabbitMqUrlFor = (enabled: boolean, value: string | undefined): string | undefined => {
  if (!enabled) return undefined;
  if (!value) throw new Error('RABBITMQ_URL is required when ENABLE_MESSAGING_OUTBOX=true');
  const url = new URL(value);
  if (url.protocol !== 'amqp:' && url.protocol !== 'amqps:') throw new Error('RABBITMQ_URL must use amqp:// or amqps://');
  return url.toString();
};

export const publishOutboxEvents = async (prisma: PrismaClient, publisher: EventPublisher, batchSize = 100): Promise<number> => {
  const events = await prisma.outboxEvent.findMany({ where: { publishedAt: null }, orderBy: { createdAt: 'asc' }, take: batchSize, select: { id: true, topic: true, aggregateId: true, payload: true, createdAt: true } });
  let published = 0;
  for (const event of events) {
    await publisher.publish(event);
    const claimed = await prisma.outboxEvent.updateMany({ where: { id: event.id, publishedAt: null }, data: { publishedAt: new Date() } });
    if (claimed.count) published += 1;
  }
  return published;
};
