import { createLogger } from '@genx/logger';
import { buildApp } from './app.js';
import { readCommunityConfig } from './config.js';
import { PrismaClient } from './generated/prisma/index.js';
import { PrismaCommunityRepository } from './prisma-repository.js';

const config = readCommunityConfig();
const logger = createLogger({ service: 'community-service' });
const prisma = new PrismaClient();
const repository = new PrismaCommunityRepository(prisma);
const app = buildApp({ repository, enableMarketplaceLite: config.ENABLE_MARKETPLACE_LITE });

const shutdown = async () => {
  await app.close();
  await prisma.$disconnect();
};

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

app.listen({ host: '0.0.0.0', port: config.PORT }).catch((err: unknown) => {
  logger.error({ err }, 'community-service failed to start');
  process.exit(1);
});
