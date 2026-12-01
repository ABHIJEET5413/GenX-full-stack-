import { z } from 'zod';
import { booleanFlag, loadEnv, optionalString, port } from '@genx/config';
import { correlationId, createLogger } from '@genx/logger';
import { buildGateway } from './app.js';
import { S3GatewayObjectStorage } from './object-storage.js';
import { HttpAuthServiceClient } from './auth-client.js';
import { AccessVerifier } from './access-verifier.js';
import { HttpUserServiceClient } from './user-client.js';
import { HttpContentServiceClient } from './content-client.js';
import { BaseHttpServiceClient } from './http-utils.js';
import { HttpMessagingServiceClient } from './messaging-client.js';
import { HttpSearchServiceClient } from './search-client.js';
import { createSecondaryWakeController } from './secondary-wake.js';

const env = loadEnv(
  z.object({
    PORT: port().default(4000),
    AUTH_SERVICE_URL: z.string().url().default('http://localhost:3001'),
    USER_SERVICE_URL: z.string().url().default('http://localhost:3002'),
    CONTENT_SERVICE_URL: z.string().url().default('http://localhost:3003'),
    MESSAGING_SERVICE_URL: z.string().url().default('http://localhost:3004'),
    SEARCH_SERVICE_URL: z.string().url().default('http://localhost:3005'),
    CALL_SERVICE_URL: z.string().url().default('http://localhost:3006'),
    LIVE_SERVICE_URL: z.string().url().default('http://localhost:3007'),
    WATCH_SERVICE_URL: z.string().url().default('http://localhost:3008'),
    GAME_SERVICE_URL: z.string().url().default('http://localhost:3009'),
    MATCHMAKING_SERVICE_URL: z.string().url().default('http://localhost:3010'),
    COMMUNITY_SERVICE_URL: z.string().url().default('http://localhost:3011'),
    RECOMMENDATION_SERVICE_URL: z.string().url().default('http://localhost:3012'),
    TRUST_ADMIN_SERVICE_URL: z.string().url().default('http://localhost:3013'),
    VOICE_SERVICE_URL: optionalString(),
    ENABLE_VOICE_ROOMS: optionalString(),
    AUTH_JWT_SECRET: optionalString(),
    ENABLE_OBJECT_STORAGE: booleanFlag(),
    OBJECT_STORAGE_ENDPOINT: optionalString(),
    OBJECT_STORAGE_BUCKET: optionalString(),
    OBJECT_STORAGE_ACCESS_KEY: optionalString(),
    OBJECT_STORAGE_SECRET_KEY: optionalString(),
    OBJECT_STORAGE_REGION: optionalString(),
    GIPHY_API_KEY: optionalString(),
  })
);

const upstreamTimeoutMs = (url: string): number => {
  try {
    const { hostname } = new URL(url);
    return hostname === 'localhost' || hostname === '127.0.0.1' ? 15_000 : 60_000;
  } catch {
    return 15_000;
  }
};

const objectStorage =
  env.ENABLE_OBJECT_STORAGE &&
  env.OBJECT_STORAGE_ENDPOINT &&
  env.OBJECT_STORAGE_BUCKET &&
  env.OBJECT_STORAGE_ACCESS_KEY &&
  env.OBJECT_STORAGE_SECRET_KEY
    ? new S3GatewayObjectStorage({
        endpoint: env.OBJECT_STORAGE_ENDPOINT,
        bucket: env.OBJECT_STORAGE_BUCKET,
        accessKeyId: env.OBJECT_STORAGE_ACCESS_KEY,
        secretAccessKey: env.OBJECT_STORAGE_SECRET_KEY,
        region: env.OBJECT_STORAGE_REGION ?? 'us-east-1',
      })
    : undefined;

const logger = createLogger({ service: 'api-gateway' });
const authClient = new HttpAuthServiceClient(env.AUTH_SERVICE_URL);
const accessVerifier = env.AUTH_JWT_SECRET
  ? new AccessVerifier(env.AUTH_JWT_SECRET, (input) => authClient.validateSession(input, input.requestId ?? correlationId()))
  : undefined;

const liveClient = new BaseHttpServiceClient(env.LIVE_SERVICE_URL, upstreamTimeoutMs(env.LIVE_SERVICE_URL));
const watchClient = new BaseHttpServiceClient(env.WATCH_SERVICE_URL, upstreamTimeoutMs(env.WATCH_SERVICE_URL));
const gameClient = new BaseHttpServiceClient(env.GAME_SERVICE_URL, upstreamTimeoutMs(env.GAME_SERVICE_URL));
const matchmakingClient = new BaseHttpServiceClient(env.MATCHMAKING_SERVICE_URL, upstreamTimeoutMs(env.MATCHMAKING_SERVICE_URL));
const recommendationClient = new BaseHttpServiceClient(env.RECOMMENDATION_SERVICE_URL, upstreamTimeoutMs(env.RECOMMENDATION_SERVICE_URL));
const trustClient = new BaseHttpServiceClient(env.TRUST_ADMIN_SERVICE_URL, upstreamTimeoutMs(env.TRUST_ADMIN_SERVICE_URL));
const resolvedVoiceServiceUrl =
  env.VOICE_SERVICE_URL ??
  (env.WATCH_SERVICE_URL && !/\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(env.WATCH_SERVICE_URL)
    ? env.WATCH_SERVICE_URL
    : 'http://localhost:3014');
const voiceClient = new BaseHttpServiceClient(resolvedVoiceServiceUrl, upstreamTimeoutMs(resolvedVoiceServiceUrl));

const secondaryWake = createSecondaryWakeController(env.GAME_SERVICE_URL, {
  onReady: () => {
    liveClient.resetCircuit();
    watchClient.resetCircuit();
    voiceClient.resetCircuit();
    gameClient.resetCircuit();
    matchmakingClient.resetCircuit();
    recommendationClient.resetCircuit();
    trustClient.resetCircuit();
  },
});

const app = buildGateway({
  authClient,
  userClient: new HttpUserServiceClient(env.USER_SERVICE_URL, upstreamTimeoutMs(env.USER_SERVICE_URL)),
  contentClient: new HttpContentServiceClient(env.CONTENT_SERVICE_URL, upstreamTimeoutMs(env.CONTENT_SERVICE_URL)),
  messagingClient: new HttpMessagingServiceClient(env.MESSAGING_SERVICE_URL, upstreamTimeoutMs(env.MESSAGING_SERVICE_URL)),
  searchClient: new HttpSearchServiceClient(env.SEARCH_SERVICE_URL, upstreamTimeoutMs(env.SEARCH_SERVICE_URL)),
  callClient: new BaseHttpServiceClient(env.CALL_SERVICE_URL, upstreamTimeoutMs(env.CALL_SERVICE_URL)),
  liveClient,
  watchClient,
  voiceClient,
  voiceRoomsEnabled: env.ENABLE_VOICE_ROOMS !== 'false',
  gameClient,
  matchmakingClient,
  communityClient: new BaseHttpServiceClient(env.COMMUNITY_SERVICE_URL, upstreamTimeoutMs(env.COMMUNITY_SERVICE_URL)),
  recommendationClient,
  trustClient,
  secondaryServiceUrl: env.GAME_SERVICE_URL,
  secondaryWake,
  ...(accessVerifier ? { accessVerifier } : {}),
  ...(objectStorage ? { mediaUrlSigner: objectStorage, objectStorage } : {}),
  messagingServiceUrl: env.MESSAGING_SERVICE_URL,
  ...(env.GIPHY_API_KEY ? { giphyApiKey: env.GIPHY_API_KEY } : {}),
});

const stop = async () => {
  logger.info('Shutting down api-gateway');
  await app.close();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
await app.listen({ port: env.PORT, host: '0.0.0.0' });
logger.info({ port: env.PORT }, 'api-gateway listening');
