import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, describe, expect, it } from 'vitest';
import { PrismaMessagingRepository } from './prisma-repository.js';

const databaseUrl = process.env.MESSAGING_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);

suite('message send latency', () => {
  const senderId = randomUUID();
  const recipientId = randomUUID();
  const repository = new PrismaMessagingRepository(prisma!);
  let conversationId = '';
  const messageIds: string[] = [];

  afterAll(async () => {
    if (messageIds.length) {
      await prisma!.outboxEvent.deleteMany({ where: { aggregateId: { in: messageIds } } });
      await prisma!.messageOperation.deleteMany({ where: { senderId } });
    }
    if (conversationId) {
      await prisma!.outboxEvent.deleteMany({ where: { aggregateId: conversationId } });
      await prisma!.conversationOperation.deleteMany({ where: { conversationId } });
      await prisma!.conversation.deleteMany({ where: { id: conversationId } });
    }
    await prisma!.$disconnect();
  });

  it('records local PostgreSQL p95 for committed sends', async () => {
    conversationId = (await repository.createConversation(senderId, { memberIds: [recipientId], idempotencyKey: randomUUID() })).id;
    const durations: number[] = [];
    for (let index = 0; index < 50; index += 1) {
      const startedAt = performance.now();
      const message = await repository.send(senderId, { conversationId, body: `Latency sample ${index}`, idempotencyKey: randomUUID() });
      messageIds.push(message.id);
      durations.push(performance.now() - startedAt);
    }
    const p95 = [...durations].sort((left, right) => left - right)[Math.ceil(durations.length * 0.95) - 1]!;
    console.info(`message-send-p95-ms=${p95.toFixed(2)} samples=${durations.length}`);
    expect(p95).toBeLessThan(250);
  });
});
