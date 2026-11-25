import { buildApp } from './app.js';
import { PrismaClient } from '@prisma/client';
import { PrismaContentRepository } from './prisma-repository.js';
import { PrismaCollectionRepository } from './collections.js';
import { PrismaStoryRepository } from './stories.js';
import { ScheduledPostPublisher } from './schedule-worker.js';
import { UnavailableContentRepository } from './repository.js';
import { CacheAsideFeedReader, FeedRanker } from './feed.js';
import { RedisFeedCache, RedisRespClient } from './redis-feed-cache.js';
import { MediaCompletionService, MediaService, MultipartMediaService } from './media.js';
import { S3CompatibleStorage } from './s3-storage.js';
const prisma = process.env.CONTENT_DATABASE_URL ? new PrismaClient({ datasourceUrl: process.env.CONTENT_DATABASE_URL }) : undefined;
const repository = prisma ? new PrismaContentRepository(prisma) : new UnavailableContentRepository();
const ranker = process.env.ENABLE_FEED_RANKING === 'true' ? new FeedRanker() : undefined;
const redisCache = process.env.ENABLE_FEED_CACHE === 'true' && process.env.REDIS_URL ? new RedisFeedCache(new RedisRespClient(new URL(process.env.REDIS_URL))) : undefined;
const feed = process.env.ENABLE_FEED_READ_MODEL === 'true' && prisma ? new CacheAsideFeedReader(repository, redisCache, ranker) : undefined;
const storage = process.env.ENABLE_OBJECT_STORAGE === 'true' && process.env.OBJECT_STORAGE_ENDPOINT && process.env.OBJECT_STORAGE_BUCKET && process.env.OBJECT_STORAGE_ACCESS_KEY && process.env.OBJECT_STORAGE_SECRET_KEY
  ? new S3CompatibleStorage({ endpoint: process.env.OBJECT_STORAGE_ENDPOINT, bucket: process.env.OBJECT_STORAGE_BUCKET, accessKeyId: process.env.OBJECT_STORAGE_ACCESS_KEY, secretAccessKey: process.env.OBJECT_STORAGE_SECRET_KEY, region: process.env.OBJECT_STORAGE_REGION ?? 'us-east-1' }) : undefined;
const app = buildApp({
  repository,
  ...(feed ? { feed } : {}),
  ...(storage ? { media: new MediaService(repository, storage), multipart: new MultipartMediaService(repository, storage), completion: new MediaCompletionService(repository, storage), mediaUrls: storage } : {}),
  ...(prisma ? { stories: new PrismaStoryRepository(prisma), collections: new PrismaCollectionRepository(prisma) } : {})
});
const schedulePublisher = prisma && process.env.ENABLE_SCHEDULED_POSTS === 'true' ? new ScheduledPostPublisher(prisma) : undefined;
const scheduleTimer = schedulePublisher
  ? setInterval(() => { void schedulePublisher.publishDue().catch((error: unknown) => app.log.error(error, 'Scheduled post publish failed')); }, 30_000)
  : undefined;
scheduleTimer?.unref();
const stop = async () => {
  if (scheduleTimer) clearInterval(scheduleTimer);
  await app.close();
  await prisma?.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop); process.on('SIGTERM', stop);
await app.listen({ port: Number(process.env.PORT ?? 3003), host: '0.0.0.0' });
