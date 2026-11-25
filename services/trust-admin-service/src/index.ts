import { createLogger } from '@genx/logger';
import { buildApp } from './app.js';
import { readTrustConfig } from './config.js';
import { PrismaClient } from './generated/prisma/index.js';
import { PrismaTrustRepository } from './prisma-repository.js';

const config = readTrustConfig();
const logger = createLogger({ service: 'trust-admin-service' });
const prisma = new PrismaClient();
const repository = new PrismaTrustRepository(prisma);
const app = buildApp({ repository });

const shutdown = async () => {
  await app.close();
  await prisma.$disconnect();
};

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

app.listen({ host: '0.0.0.0', port: config.PORT }).catch((err: unknown) => {
  logger.error({ err }, 'trust-admin-service failed to start');
  process.exit(1);
});
