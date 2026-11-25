import { PrismaClient } from './generated/prisma/index.js';
import { HybridFanoutPolicy } from './fanout.js';
import { consumeFanoutEvents, HttpFollowerReader } from './fanout-worker.js';

const databaseUrl = process.env.CONTENT_DATABASE_URL;
const userServiceUrl = process.env.USER_SERVICE_URL;
if (!databaseUrl || !userServiceUrl) throw new Error('CONTENT_DATABASE_URL and USER_SERVICE_URL are required');
const prisma = new PrismaClient({ datasourceUrl: databaseUrl });
try { await consumeFanoutEvents(prisma, new HttpFollowerReader(userServiceUrl), new HybridFanoutPolicy(process.env.ENABLE_HYBRID_FANOUT === 'true')); }
finally { await prisma.$disconnect(); }
