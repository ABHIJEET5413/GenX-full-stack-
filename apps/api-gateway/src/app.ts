import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { isAppError, toHttpResponse } from '@genx/errors';
import { correlationId } from '@genx/logger';
import type { AccessVerifier } from './access-verifier.js';
import type { AuthServiceClient } from './auth-client.js';
import type { ContentServiceClient } from './content-client.js';
import type { MessagingServiceClient } from './messaging-client.js';
import type { SearchServiceClient } from './search-client.js';
import type { UserServiceClient } from './user-client.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerContentRoutes } from './routes/content.js';
import { registerDiscoveryRoutes } from './routes/discovery.js';
import { registerMessagingRoutes } from './routes/messaging.js';
import { registerUserRoutes } from './routes/user.js';

export type Dependencies = {
  authClient: AuthServiceClient;
  userClient?: UserServiceClient | undefined;
  contentClient?: ContentServiceClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  searchClient?: SearchServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

export const buildGateway = ({
  authClient,
  userClient,
  contentClient,
  messagingClient,
  searchClient,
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

  app.get('/health/live', async () => ({ status: 'ok' }));

  registerAuthRoutes(app, { authClient, accessVerifier });
  registerUserRoutes(app, { userClient, accessVerifier });
  registerContentRoutes(app, { contentClient, accessVerifier });
  registerDiscoveryRoutes(app, { contentClient, userClient, searchClient, accessVerifier });
  registerMessagingRoutes(app, { messagingClient, userClient, accessVerifier });

  return app;
};
