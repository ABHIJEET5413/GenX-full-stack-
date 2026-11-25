import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { readSearchConfig } from './config.js';
import { MeilisearchClient } from './meilisearch.js';
import { PrismaSearchRepository } from './prisma-repository.js';
import { UnavailableSearchRepository } from './repository.js';

const config = readSearchConfig();
const prisma = config.SEARCH_DATABASE_URL ? new PrismaClient({ datasourceUrl: config.SEARCH_DATABASE_URL }) : undefined;
const meili = config.ENABLE_MEILISEARCH ? new MeilisearchClient(config.MEILISEARCH_URL, config.MEILISEARCH_API_KEY) : undefined;
const repository = prisma ? new PrismaSearchRepository(prisma, meili) : new UnavailableSearchRepository();
const app = buildApp({ repository });

const stop = async () => {
  await app.close();
  await prisma?.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
