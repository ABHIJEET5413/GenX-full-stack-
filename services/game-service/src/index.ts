import { Redis } from 'ioredis';
import { createLogger } from '@genx/logger';
import { buildApp } from './app.js';
import { readGameConfig } from './config.js';
import { PrismaClient } from './generated/prisma/index.js';
import { PrismaGameRepository } from './prisma-repository.js';
import { noopGameStateStore, RedisGameStateStore } from './state-store.js';

const config = readGameConfig();
const logger = createLogger({ service: 'game-service' });
const prisma = new PrismaClient();
const redis = config.ENABLE_REDIS_GAME_STATE && config.REDIS_URL ? new Redis(config.REDIS_URL) : undefined;
const stateStore = redis ? new RedisGameStateStore(redis as unknown as import('./state-store.js').RedisLike) : noopGameStateStore;
const repository = new PrismaGameRepository(prisma, stateStore);
const app = buildApp({ repository });

const shutdown = async () => {
  await app.close();
  await prisma.$disconnect();
  if (redis) await redis.quit();
};

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

app.listen({ host: '0.0.0.0', port: config.PORT }).catch((err: unknown) => {
  logger.error({ err }, 'game-service failed to start');
  process.exit(1);
});
