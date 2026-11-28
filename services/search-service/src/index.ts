import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { readSearchConfig } from './config.js';
import { SearchMediaUrlSigner } from './media-url.js';
import { MeilisearchClient } from './meilisearch.js';
import { PrismaSearchRepository } from './prisma-repository.js';
import { UnavailableSearchRepository } from './repository.js';

const config = readSearchConfig();
const prisma = config.SEARCH_DATABASE_URL ? new PrismaClient({ datasourceUrl: config.SEARCH_DATABASE_URL }) : undefined;
const meili = config.ENABLE_MEILISEARCH ? new MeilisearchClient(config.MEILISEARCH_URL, config.MEILISEARCH_API_KEY) : undefined;
const mediaUrls = config.ENABLE_OBJECT_STORAGE && config.OBJECT_STORAGE_ENDPOINT && config.OBJECT_STORAGE_BUCKET && config.OBJECT_STORAGE_ACCESS_KEY && config.OBJECT_STORAGE_SECRET_KEY
  ? new SearchMediaUrlSigner({
      endpoint: config.OBJECT_STORAGE_ENDPOINT,
      bucket: config.OBJECT_STORAGE_BUCKET,
      accessKeyId: config.OBJECT_STORAGE_ACCESS_KEY,
      secretAccessKey: config.OBJECT_STORAGE_SECRET_KEY,
      region: config.OBJECT_STORAGE_REGION ?? 'us-east-1',
    })
  : undefined;
const repository = prisma ? new PrismaSearchRepository(prisma, meili, undefined, mediaUrls) : new UnavailableSearchRepository();
const app = buildApp({ repository });

const stop = async () => {
  await app.close();
  await prisma?.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
