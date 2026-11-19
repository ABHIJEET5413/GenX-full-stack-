import { buildApp } from './app.js';
import { readConfig } from './config.js';
import { UnavailableAuthRepository } from './repository.js';
import { PrismaAuthRepository } from './prisma-repository.js';
import { PrismaClient } from '@prisma/client';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';

const config = readConfig(process.env);
const prisma = config.AUTH_DATABASE_URL ? new PrismaClient({ datasourceUrl: config.AUTH_DATABASE_URL }) : undefined;
const repository = prisma ? new PrismaAuthRepository(prisma) : new UnavailableAuthRepository();
const tokens = config.AUTH_JWT_SECRET ? new TokenService(config.AUTH_JWT_SECRET) : undefined;
const sessions = tokens ? new SessionService(repository, tokens) : undefined;
const app = buildApp({ repository, secureCookies: config.NODE_ENV === 'production', ...(sessions ? { sessions } : {}), ...(tokens ? { tokens } : {}) });
const stop = async () => { await app.close(); await prisma?.$disconnect(); process.exit(0); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
