import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import { readCallConfig } from './config.js';
import { LiveKitTokenService } from './livekit.js';
import { PrismaCallRepository } from './prisma-repository.js';
import { UnavailableCallRepository } from './repository.js';
import { TurnCredentialService } from './turn.js';

const config = readCallConfig();
const prisma = config.CALL_DATABASE_URL ? new PrismaClient({ datasourceUrl: config.CALL_DATABASE_URL }) : undefined;
const repository = prisma ? new PrismaCallRepository(prisma) : new UnavailableCallRepository();
const staticTurnUrls = (config.TURN_URL ?? '')
  .split(',')
  .map((u) => u.trim())
  .filter(Boolean);
const staticTurn =
  staticTurnUrls.length > 0 && config.TURN_USERNAME && config.TURN_CREDENTIAL
    ? { urls: staticTurnUrls, username: config.TURN_USERNAME, credential: config.TURN_CREDENTIAL }
    : undefined;
const turn = new TurnCredentialService(
  config.TURN_URLS.split(',').map((u) => u.trim()).filter(Boolean),
  config.TURN_SHARED_SECRET,
  config.STUN_URLS.split(',').map((u) => u.trim()).filter(Boolean),
  config.TURN_TTL_SECONDS,
  undefined,
  staticTurn,
);
const livekit = new LiveKitTokenService(config.LIVEKIT_URL, config.LIVEKIT_API_KEY, config.LIVEKIT_API_SECRET);
const app = buildApp({ repository, turn, livekit });

const stop = async () => {
  await app.close();
  await prisma?.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
