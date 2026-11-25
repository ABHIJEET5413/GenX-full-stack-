import { PrismaClient } from './generated/prisma/index.js';
import { consumeMessageNotifications } from './notification-job.js';

if (!process.env.MESSAGING_DATABASE_URL) throw new Error('MESSAGING_DATABASE_URL is required');
const prisma = new PrismaClient({ datasourceUrl: process.env.MESSAGING_DATABASE_URL });
try { await consumeMessageNotifications(prisma); } finally { await prisma.$disconnect(); }
