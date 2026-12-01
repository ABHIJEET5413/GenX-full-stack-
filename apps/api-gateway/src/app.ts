import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { isAppError, toHttpResponse } from '@genx/errors';
import { correlationId } from '@genx/logger';
import { DEFAULT_SECURITY_HEADERS, ensureTraceParent } from '@genx/resilience';
import { getPendingAuthCookies, type AccessVerifier } from './access-verifier.js';
import { registerAnonymousPostSerializer } from './anonymous-serializer.js';
import type { AuthServiceClient } from './auth-client.js';
import type { ContentServiceClient } from './content-client.js';
import type { MessagingServiceClient } from './messaging-client.js';
import type { SearchServiceClient } from './search-client.js';
import type { UserServiceClient } from './user-client.js';
import type { GatewayObjectStorage } from './object-storage.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerAvatarRoutes } from './routes/avatar-gw.js';
import { registerProfileGatewayRoutes } from './routes/profile-gw.js';
import { registerCommunityRoutes } from './routes/community.js';
import { registerContentRoutes } from './routes/content.js';
import { registerPostCommentsGatewayRoutes } from './routes/post-comments-gw.js';
import { registerShareGatewayRoutes } from './routes/share-gw.js';
import { registerCreatorRecommendationRoutes } from './routes/creator.js';
import { registerDiscoveryRoutes } from './routes/discovery.js';
import { registerDmGatewayRoutes } from './routes/dm-routes.js';
import { registerMediaRealtimeRoutes } from './routes/media-realtime.js';
import { registerMessagingRoutes } from './routes/messaging.js';
import { registerNotificationGatewayRoutes } from './routes/notifications-gw.js';
import { registerPlayMatchmakingRoutes } from './routes/play.js';
import { registerTrustAdminRoutes } from './routes/trust.js';
import { registerUserRoutes } from './routes/user.js';
import { registerVoiceRoomsGatewayRoutes } from './routes/voice-rooms.js';
import type { ServiceForwardClient } from './routes/helpers.js';
import { createSecondaryWakeController, type SecondaryWakeController } from './secondary-wake.js';
import { registerSocketIoProxy } from './socket-proxy.js';

export type Dependencies = {
  authClient: AuthServiceClient;
  userClient?: UserServiceClient | undefined;
  contentClient?: ContentServiceClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  searchClient?: SearchServiceClient | undefined;
  callClient?: ServiceForwardClient | undefined;
  liveClient?: ServiceForwardClient | undefined;
  watchClient?: ServiceForwardClient | undefined;
  voiceClient?: ServiceForwardClient | undefined;
  voiceRoomsEnabled?: boolean | undefined;
  gameClient?: ServiceForwardClient | undefined;
  matchmakingClient?: ServiceForwardClient | undefined;
  communityClient?: ServiceForwardClient | undefined;
  recommendationClient?: ServiceForwardClient | undefined;
  trustClient?: ServiceForwardClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
  mediaUrlSigner?: { createDownload(objectKey: string): string } | undefined;
  objectStorage?: GatewayObjectStorage | undefined;
  messagingServiceUrl?: string | undefined;
  secondaryServiceUrl?: string | undefined;
  secondaryWake?: SecondaryWakeController | undefined;
  giphyApiKey?: string | undefined;
};

export const buildGateway = ({
  authClient,
  userClient,
  contentClient,
  messagingClient,
  searchClient,
  callClient,
  liveClient,
  watchClient,
  voiceClient,
  voiceRoomsEnabled = process.env.ENABLE_VOICE_ROOMS !== 'false',
  gameClient,
  matchmakingClient,
  communityClient,
  recommendationClient,
  trustClient,
  accessVerifier,
  mediaUrlSigner,
  objectStorage,
  messagingServiceUrl,
  secondaryServiceUrl,
  secondaryWake,
  giphyApiKey,
}: Dependencies): FastifyInstance => {
  const app = Fastify({ logger: true, genReqId: () => correlationId() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.setErrorHandler((error, request, reply) => {
    if (isAppError(error)) {
      const serialized = toHttpResponse(error);
      return reply.code(serialized.statusCode).send({
        ...serialized.body,
        requestId: serialized.body.requestId ?? request.id
      });
    }
    return reply.send(error);
  });

  const allowedOrigins = new Set(
    (process.env.CORS_ORIGIN ?? 'https://gen-x-full-stack.vercel.app,http://localhost:3000,http://localhost:3001')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

  app.addHook('onRequest', async (request, reply) => {
    const traceparent = ensureTraceParent(request.headers.traceparent);
    reply.header('x-request-id', request.id);
    reply.header('traceparent', traceparent);
    for (const [k, v] of Object.entries(DEFAULT_SECURITY_HEADERS)) {
      reply.header(k, v);
    }
    const origin = typeof request.headers.origin === 'string' ? request.headers.origin : undefined;
    if (origin && allowedOrigins.has(origin)) {
      reply.header('access-control-allow-origin', origin);
      reply.header('vary', 'Origin');
      reply.header('access-control-allow-credentials', 'true');
      reply.header('access-control-allow-methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      reply.header('access-control-allow-headers', 'authorization,content-type,idempotency-key,x-request-id,traceparent');
    }
    if (request.method === 'OPTIONS') {
      return reply.code(204).send();
    }
  });

  app.addHook('onSend', async (request, reply, payload) => {
    const slidingCookies = getPendingAuthCookies(request);
    if (slidingCookies && slidingCookies.length > 0 && !reply.hasHeader('set-cookie')) {
      reply.header('set-cookie', slidingCookies.length === 1 ? slidingCookies[0] : slidingCookies);
    }
    return payload;
  });

  app.get('/health/live', async () => ({ status: 'ok' }));
  const wakeCtrl = secondaryWake ?? createSecondaryWakeController(secondaryServiceUrl);
  const handleSecondaryWake = async (_req: unknown, reply: { header: (k: string, v: string) => unknown }) => {
    reply.header('cache-control', 'no-store');
    return wakeCtrl.checkAndWake();
  };
  app.get('/v1/play/wakeup', handleSecondaryWake);
  app.get('/v1/watch/wakeup', handleSecondaryWake);
  app.get('/v1/voice/wakeup', handleSecondaryWake);
  app.get('/metrics', async (_req, reply) => {
    reply.header('content-type', 'text/plain; version=0.0.4; charset=utf-8');
    return 'genx_gateway_up 1\n';
  });

  registerAnonymousPostSerializer(app);

  registerAuthRoutes(app, { authClient, accessVerifier, userClient, mediaUrlSigner });
  registerUserRoutes(app, { userClient, messagingClient, accessVerifier });
  registerContentRoutes(app, { contentClient, messagingClient, accessVerifier });
  registerPostCommentsGatewayRoutes(app, { contentClient, messagingClient, accessVerifier, mediaUrlSigner });
  registerShareGatewayRoutes(app, { contentClient, messagingClient, accessVerifier, mediaUrlSigner });
  registerDiscoveryRoutes(app, { contentClient, userClient, searchClient, authClient, messagingClient, accessVerifier, mediaUrlSigner });
  registerMediaRealtimeRoutes(app, { callClient, liveClient, watchClient, userClient, messagingClient, trustClient, accessVerifier, mediaUrlSigner });
  registerPlayMatchmakingRoutes(app, { gameClient, matchmakingClient, accessVerifier });
  registerCommunityRoutes(app, { communityClient, accessVerifier });
  registerCreatorRecommendationRoutes(app, { recommendationClient, accessVerifier });
  registerTrustAdminRoutes(app, { trustClient, userClient, messagingClient, accessVerifier });
  registerMessagingRoutes(app, { messagingClient, userClient, accessVerifier, mediaUrlSigner });
  registerNotificationGatewayRoutes(app, { messagingClient, userClient, accessVerifier, mediaUrlSigner });
  registerAvatarRoutes(app, { userClient, contentClient, accessVerifier, objectStorage, mediaUrlSigner });
  registerVoiceRoomsGatewayRoutes(app, {
    voiceClient,
    authClient,
    trustClient,
    messagingClient,
    accessVerifier,
    objectStorage,
    voiceRoomsEnabled,
  });
  registerProfileGatewayRoutes(app, { authClient, userClient, contentClient, accessVerifier, mediaUrlSigner });
  registerDmGatewayRoutes(app, {
    messagingClient,
    userClient,
    contentClient,
    trustClient,
    authClient,
    accessVerifier,
    mediaUrlSigner,
    giphyApiKey,
  });
  if (messagingServiceUrl) {
    registerSocketIoProxy(app, messagingServiceUrl);
  }

  return app;
};
