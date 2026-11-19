import { describe, expect, it } from 'vitest';
import { publishOutboxEvents, rabbitMqUrlFor, type EventPublisher } from './outbox-publisher.js';

describe('messaging outbox publisher', () => {
  it('requires an AMQP URL only when publishing is enabled', () => {
    expect(rabbitMqUrlFor(false, undefined)).toBeUndefined();
    expect(() => rabbitMqUrlFor(true, undefined)).toThrow('RABBITMQ_URL is required');
    expect(() => rabbitMqUrlFor(true, 'https://example.test')).toThrow('RABBITMQ_URL must use');
  });
  it('marks only confirmed events as published and safely replays an already claimed event', async () => {
    const events = [{ id: 'event-1', topic: 'messaging.message.sent.v1', aggregateId: 'message-1', payload: { messageId: 'message-1' }, createdAt: new Date() }]; const published = new Set<string>();
    const prisma = { outboxEvent: { findMany: async () => events, updateMany: async ({ where }: { where: { id: string } }) => published.has(where.id) ? { count: 0 } : (published.add(where.id), { count: 1 }) } } as never;
    const sent: string[] = []; const publisher: EventPublisher = { publish: async (event) => { sent.push(event.id); }, close: async () => {} };
    await expect(publishOutboxEvents(prisma, publisher)).resolves.toBe(1);
    await expect(publishOutboxEvents(prisma, publisher)).resolves.toBe(0);
    expect(sent).toEqual(['event-1', 'event-1']);
  });
  it('leaves an event unpublished if broker confirmation fails', async () => {
    let updated = false; const prisma = { outboxEvent: { findMany: async () => [{ id: 'event-1', topic: 'topic', aggregateId: 'aggregate', payload: {}, createdAt: new Date() }], updateMany: async () => { updated = true; return { count: 1 }; } } } as never;
    const publisher: EventPublisher = { publish: async () => { throw new Error('broker unavailable'); }, close: async () => {} };
    await expect(publishOutboxEvents(prisma, publisher)).rejects.toThrow('broker unavailable'); expect(updated).toBe(false);
  });
});
