import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { startAnonymousCleanupScheduler } from './cleanup-job.js';
import { readConfig } from './config.js';
import { PrismaAuthRepository } from './prisma-repository.js';
import { UnavailableAuthRepository } from './repository.js';
import { InMemoryRateLimiter } from '@genx/resilience';
import { ActivityStatusService } from './activity-status.js';
import { LocationNearbyService } from './location-nearby.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';
import { TotpService } from './totp.js';

const config = readConfig(process.env);
const databaseUrl = config.AUTH_DATABASE_URL ?? config.DATABASE_URL;
const jwtSecret = config.AUTH_JWT_SECRET ?? config.JWT_SECRET;

const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const repository = prisma ? new PrismaAuthRepository(prisma) : new UnavailableAuthRepository();
const rateLimiter = new InMemoryRateLimiter();
const locationService = prisma ? new LocationNearbyService(prisma, rateLimiter) : undefined;
const activityService = prisma ? new ActivityStatusService(prisma) : undefined;
const tokens = jwtSecret ? new TokenService(jwtSecret) : undefined;
const sessions = tokens ? new SessionService(repository, tokens) : undefined;
const totp = jwtSecret ? new TotpService(jwtSecret) : undefined;

const app = buildApp({
  repository,
  rateLimiter,
  ...(locationService ? { locationService } : {}),
  ...(activityService ? { activityService } : {}),
  publicUrl: config.AUTH_PUBLIC_URL,
  secureCookies: config.NODE_ENV === 'production',
  ...(config.AUTH_COOKIE_SAMESITE ? { sameSite: config.AUTH_COOKIE_SAMESITE } : {}),
  ...(config.CRON_SECRET ? { cronSecret: config.CRON_SECRET } : {}),
  ...(sessions ? { sessions } : {}),
  ...(tokens ? { tokens } : {}),
  ...(totp ? { totp } : {}),
});

const cleanupScheduler = prisma
  ? startAnonymousCleanupScheduler({
      repository,
      onResult: (deletedCount) => {
        app.log.info({ deletedCount }, 'Deleted expired anonymous accounts');
      },
      onError: (error) => {
        app.log.warn({ err: error }, 'Anonymous account cleanup failed');
      },
    })
  : undefined;

const stop = async () => { cleanupScheduler?.stop(); await app.close(); await prisma?.$disconnect(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
