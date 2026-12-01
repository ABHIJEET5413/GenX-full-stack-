import { parseVoiceEconomyConfig } from '@genx/shared-types';
import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { readVoiceConfig } from './config.js';
import { VoiceLiveKitTokenService } from './livekit.js';
import { UnavailableVoiceRepository } from './memory-repository.js';
import { PrismaVoiceRepository } from './prisma-repository.js';
import { VoiceRateLimiter } from './rate-limit.js';

const config = readVoiceConfig();
const economyConfig = parseVoiceEconomyConfig(config.VOICE_ECONOMY_CONFIG_JSON);
const prisma = config.RESOLVED_VOICE_DATABASE_URL
  ? new PrismaClient({
      datasourceUrl: config.RESOLVED_VOICE_DATABASE_URL,
      transactionOptions: { maxWait: 10_000, timeout: 15_000 },
    })
  : undefined;

const repository = prisma ? new PrismaVoiceRepository(prisma, economyConfig) : new UnavailableVoiceRepository(economyConfig);
const livekit =
  config.ENABLE_LIVEKIT && config.LIVEKIT_URL && config.LIVEKIT_API_KEY && config.LIVEKIT_API_SECRET
    ? new VoiceLiveKitTokenService(config.LIVEKIT_URL, config.LIVEKIT_API_KEY, config.LIVEKIT_API_SECRET)
    : undefined;
const rateLimiter = new VoiceRateLimiter(config.REDIS_URL);

const app = buildApp({ repository, rateLimiter, livekit, enabled: config.ENABLE_VOICE_ROOMS });

const sweepInterval = setInterval(() => {
  void repository.sweepExpiredSeatsAndIdleRooms().catch(() => undefined);
}, 15_000);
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
