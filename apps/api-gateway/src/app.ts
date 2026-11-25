import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { isAppError, toHttpResponse } from '@genx/errors';
import { correlationId } from '@genx/logger';
import { DEFAULT_SECURITY_HEADERS, ensureTraceParent } from '@genx/resilience';
import type { AccessVerifier } from './access-verifier.js';
import type { AuthServiceClient } from './auth-client.js';
import type { ContentServiceClient } from './content-client.js';
import type { MessagingServiceClient } from './messaging-client.js';
import type { SearchServiceClient } from './search-client.js';
import type { UserServiceClient } from './user-client.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerCommunityRoutes } from './routes/community.js';
import { registerContentRoutes } from './routes/content.js';
import { registerCreatorRecommendationRoutes } from './routes/creator.js';
import { registerDiscoveryRoutes } from './routes/discovery.js';
import { registerMediaRealtimeRoutes } from './routes/media-realtime.js';
import { registerMessagingRoutes } from './routes/messaging.js';
import { registerPlayMatchmakingRoutes } from './routes/play.js';
import { registerTrustAdminRoutes } from './routes/trust.js';
import { registerUserRoutes } from './routes/user.js';
import type { ServiceForwardClient } from './routes/helpers.js';

export type Dependencies = {
  authClient: AuthServiceClient;
  userClient?: UserServiceClient | undefined;
  contentClient?: ContentServiceClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  searchClient?: SearchServiceClient | undefined;
  callClient?: ServiceForwardClient | undefined;
  liveClient?: ServiceForwardClient | undefined;
  watchClient?: ServiceForwardClient | undefined;
  gameClient?: ServiceForwardClient | undefined;
  matchmakingClient?: ServiceForwardClient | undefined;
  communityClient?: ServiceForwardClient | undefined;
  recommendationClient?: ServiceForwardClient | undefined;
  trustClient?: ServiceForwardClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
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
  gameClient,
  matchmakingClient,
  communityClient,
  recommendationClient,
  trustClient,
  accessVerifier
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

  app.addHook('onRequest', async (request, reply) => {
    const traceparent = ensureTraceParent(request.headers.traceparent);
    reply.header('x-request-id', request.id);
    reply.header('traceparent', traceparent);
    const origin = request.headers.origin;
    if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
      reply.header('access-control-allow-origin', origin);
      reply.header('access-control-allow-credentials', 'true');
      reply.header('access-control-allow-methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      reply.header('access-control-allow-headers', 'content-type,authorization,x-request-id,traceparent');
    }
    for (const [k, v] of Object.entries(DEFAULT_SECURITY_HEADERS)) {
      reply.header(k, v);
    }
    if (request.method === 'OPTIONS') {
      return reply.code(204).send();
    }
  });

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/metrics', async (_req, reply) => {
    reply.header('content-type', 'text/plain; version=0.0.4; charset=utf-8');
    return 'genx_gateway_up 1\n';
  });

  registerAuthRoutes(app, { authClient, accessVerifier });
  registerUserRoutes(app, { userClient, accessVerifier });
  registerContentRoutes(app, { contentClient, accessVerifier });
  registerDiscoveryRoutes(app, { contentClient, userClient, searchClient, accessVerifier });
  registerMediaRealtimeRoutes(app, { callClient, liveClient, watchClient, accessVerifier });
  registerPlayMatchmakingRoutes(app, { gameClient, matchmakingClient, accessVerifier });
  registerCommunityRoutes(app, { communityClient, accessVerifier });
  registerCreatorRecommendationRoutes(app, { recommendationClient, accessVerifier });
  registerTrustAdminRoutes(app, { trustClient, accessVerifier });
  registerMessagingRoutes(app, { messagingClient, userClient, accessVerifier });

  return app;
};
