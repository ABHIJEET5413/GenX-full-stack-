import { connect } from 'amqplib';
import { describe, expect, it } from 'vitest';
import { RabbitMqEventPublisher } from './outbox-publisher.js';

const url = process.env.RABBITMQ_URL;

describe.skipIf(!url)('RabbitMQ outbox publisher', () => {
  it('publishes a persistent event after broker confirmation', async () => {
    const exchange = `genx.integration.${crypto.randomUUID()}`; const queue = `genx.integration.${crypto.randomUUID()}`;
    const connection = await connect(url!); const channel = await connection.createChannel();
    await channel.assertExchange(exchange, 'topic', { durable: true }); await channel.assertQueue(queue, { exclusive: true, autoDelete: true }); await channel.bindQueue(queue, exchange, 'messaging.message.sent.v1');
    const publisher = await RabbitMqEventPublisher.create(url!, exchange);
    try {
      await publisher.publish({ id: crypto.randomUUID(), topic: 'messaging.message.sent.v1', aggregateId: crypto.randomUUID(), payload: { body: 'hello' }, createdAt: new Date() });
      const message = await channel.get(queue, { noAck: true }); expect(message).not.toBe(false);
      if (!message) throw new Error('BROKER_MESSAGE_MISSING');
      expect(message.properties.deliveryMode).toBe(2); expect(message.properties.messageId).toBeTruthy();
    } finally { await publisher.close(); await channel.close(); await connection.close(); }
  });
});
