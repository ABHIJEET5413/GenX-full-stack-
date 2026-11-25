import { buildApp } from './app.js';
import { PrismaClient } from './generated/prisma/index.js';
import { PrismaUserRepository } from './prisma-repository.js';
import { UnavailableUserRepository } from './repository.js';
const prisma = process.env.USER_DATABASE_URL ? new PrismaClient({ datasourceUrl: process.env.USER_DATABASE_URL }) : undefined;
const app = buildApp({ repository: prisma ? new PrismaUserRepository(prisma) : new UnavailableUserRepository() });
const stop = async () => { await app.close(); process.exit(0); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
await app.listen({ port: Number(process.env.PORT ?? 3002), host: '0.0.0.0' });
