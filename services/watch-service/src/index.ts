import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { readWatchConfig } from './config.js';
import { WatchLiveKitTokenService } from './livekit.js';
import { PrismaWatchRepository } from './prisma-repository.js';
import { WatchRateLimiter } from './rate-limit.js';
import { UnavailableWatchRepository } from './repository.js';

const config = readWatchConfig();
const prisma = config.WATCH_DATABASE_URL ? new PrismaClient({ datasourceUrl: config.WATCH_DATABASE_URL }) : undefined;
const repository = prisma ? new PrismaWatchRepository(prisma) : new UnavailableWatchRepository();
const livekit =
  config.ENABLE_LIVEKIT && config.LIVEKIT_URL && config.LIVEKIT_API_KEY && config.LIVEKIT_API_SECRET
    ? new WatchLiveKitTokenService(config.LIVEKIT_URL, config.LIVEKIT_API_KEY, config.LIVEKIT_API_SECRET)
    : undefined;
const rateLimiter = new WatchRateLimiter(config.REDIS_URL);

const app = buildApp({ repository, livekit, rateLimiter });

// Periodic inactivity cleanup (ends rooms idle > 30 min & expires old invites)
const sweepInterval = setInterval(() => {
  void repository.sweepInactiveRooms().catch(() => undefined);
}, 60_000);
sweepInterval.unref();

const stop = async () => {
  clearInterval(sweepInterval);
  await app.close();
  await rateLimiter.close();
  await prisma?.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
