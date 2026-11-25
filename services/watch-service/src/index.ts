import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { readWatchConfig } from './config.js';
import { PrismaWatchRepository } from './prisma-repository.js';
import { UnavailableWatchRepository } from './repository.js';

const config = readWatchConfig();
const prisma = config.WATCH_DATABASE_URL ? new PrismaClient({ datasourceUrl: config.WATCH_DATABASE_URL }) : undefined;
const repository = prisma ? new PrismaWatchRepository(prisma) : new UnavailableWatchRepository();
const app = buildApp({ repository });

const stop = async () => {
  await app.close();
  await prisma?.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
