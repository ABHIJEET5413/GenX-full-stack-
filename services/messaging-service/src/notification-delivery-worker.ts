import { PrismaClient } from './generated/prisma/index.js';
import { deliverNotifications, notificationDeliveryAdapters } from './notification-delivery.js';

if (!process.env.MESSAGING_DATABASE_URL) throw new Error('MESSAGING_DATABASE_URL is required');
const prisma = new PrismaClient({ datasourceUrl: process.env.MESSAGING_DATABASE_URL });
try { await deliverNotifications(prisma, notificationDeliveryAdapters(process.env)); } finally { await prisma.$disconnect(); }
