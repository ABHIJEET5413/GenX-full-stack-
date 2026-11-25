import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { readLiveConfig } from './config.js';
import { PrismaLiveRepository } from './prisma-repository.js';
import { UnavailableLiveRepository } from './repository.js';
import { LiveBroadcastTokenService } from './tokens.js';

const config = readLiveConfig();
const prisma = config.LIVE_DATABASE_URL ? new PrismaClient({ datasourceUrl: config.LIVE_DATABASE_URL }) : undefined;
const repository = prisma ? new PrismaLiveRepository(prisma) : new UnavailableLiveRepository();
const tokens = new LiveBroadcastTokenService(config.LIVEKIT_URL, config.LIVEKIT_API_KEY, config.LIVEKIT_API_SECRET);
const app = buildApp({ repository, tokens, egressBaseUrl: config.EGRESS_BASE_URL });

const stop = async () => {
  await app.close();
  await prisma?.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
