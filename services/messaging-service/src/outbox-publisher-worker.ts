import { PrismaClient } from './generated/prisma/index.js';
import { RabbitMqEventPublisher, rabbitMqUrlFor, publishOutboxEvents } from './outbox-publisher.js';

if (!process.env.MESSAGING_DATABASE_URL) throw new Error('MESSAGING_DATABASE_URL is required');
const url = rabbitMqUrlFor(true, process.env.RABBITMQ_URL);
const prisma = new PrismaClient({ datasourceUrl: process.env.MESSAGING_DATABASE_URL });
const publisher = await RabbitMqEventPublisher.create(url!);
try { await publishOutboxEvents(prisma, publisher); }
finally { await publisher.close(); await prisma.$disconnect(); }
