import { createLogger } from '@genx/logger';
import { buildApp } from './app.js';
import { readRecommendationConfig } from './config.js';
import { PrismaClient } from './generated/prisma/index.js';
import { PrismaRecommendationRepository } from './prisma-repository.js';

const config = readRecommendationConfig();
const logger = createLogger({ service: 'recommendation-service' });
const prisma = new PrismaClient();
const repository = new PrismaRecommendationRepository(prisma, config.ENABLE_EXPERIMENT_RERANK);
const app = buildApp({ repository, enableCreatorMonetization: config.ENABLE_CREATOR_MONETIZATION });

const shutdown = async () => {
  await app.close();
  await prisma.$disconnect();
};

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

app.listen({ host: '0.0.0.0', port: config.PORT }).catch((err: unknown) => {
  logger.error({ err }, 'recommendation-service failed to start');
  process.exit(1);
});
