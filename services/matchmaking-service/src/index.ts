import { Redis } from 'ioredis';
import { createLogger } from '@genx/logger';
import { buildApp } from './app.js';
import { readMatchmakingConfig } from './config.js';
import { PrismaClient } from './generated/prisma/index.js';
import { PrismaMatchmakingRepository } from './prisma-repository.js';
import { noopMatchmakingQueue, RedisMatchmakingQueue } from './queue.js';

const config = readMatchmakingConfig();
const logger = createLogger({ service: 'matchmaking-service' });
const prisma = new PrismaClient();
const redis = config.ENABLE_REDIS_MATCHMAKING && config.REDIS_URL ? new Redis(config.REDIS_URL) : undefined;
const queue = redis ? new RedisMatchmakingQueue(redis as unknown as import('./queue.js').MatchmakingRedisLike) : noopMatchmakingQueue;
const repository = new PrismaMatchmakingRepository(prisma, queue);
const app = buildApp({ repository });

const shutdown = async () => {
  await app.close();
  await prisma.$disconnect();
  if (redis) await redis.quit();
};

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

app.listen({ host: '0.0.0.0', port: config.PORT }).catch((err: unknown) => {
  logger.error({ err }, 'matchmaking-service failed to start');
  process.exit(1);
});
