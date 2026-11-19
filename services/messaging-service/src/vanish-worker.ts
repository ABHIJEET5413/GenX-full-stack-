import { PrismaClient } from '@prisma/client';
import { expireDueMessages } from './vanish-job.js';

if (!process.env.MESSAGING_DATABASE_URL) throw new Error('MESSAGING_DATABASE_URL is required');
const prisma = new PrismaClient({ datasourceUrl: process.env.MESSAGING_DATABASE_URL });
try { await expireDueMessages(prisma); } finally { await prisma.$disconnect(); }
