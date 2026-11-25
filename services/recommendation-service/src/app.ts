import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  createSubscriptionSchema,
  createTipSchema,
  creatorHandleParamsSchema,
  recommendQuerySchema,
  upsertBioLinksSchema,
} from '@genx/shared-types';
import { createLogger } from '@genx/logger';
import type { RecommendationRepository } from './repository.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

export const buildApp = ({
  repository,
  enableCreatorMonetization = false,
}: {
  repository: RecommendationRepository;
  enableCreatorMonetization?: boolean;
}) => {
  const logger = createLogger({ service: 'recommendation-service' });
  const app = Fastify({ loggerInstance: logger, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_req, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.get('/v1/recommendations', { schema: { querystring: recommendQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const q = recommendQuerySchema.parse(request.query);
    return repository.recommend(userId, q.surface, q.experimentKey, q.cursor, q.limit);
  });

  app.put('/v1/creator/bio', { schema: { body: upsertBioLinksSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return repository.upsertBio(userId, upsertBioLinksSchema.parse(request.body));
  });

  app.post('/v1/creator/bio', { schema: { body: upsertBioLinksSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return repository.upsertBio(userId, upsertBioLinksSchema.parse(request.body));
  });

  app.get('/v1/creator/bio/:userId', { schema: { params: creatorHandleParamsSchema } }, async (request) => {
    const params = creatorHandleParamsSchema.parse(request.params);
    return repository.getBio(params.userId);
  });

  app.get('/v1/creator/insights', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return repository.getInsights(userId);
  });

  app.post('/v1/creator/subscribe', { schema: { body: createSubscriptionSchema } }, async (request, reply) => {
    if (!enableCreatorMonetization) {
      return reply.code(503).send({ code: 'FEATURE_DISABLED', flag: 'ENABLE_CREATOR_MONETIZATION' });
    }
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return reply.code(201).send(await repository.subscribe(userId, createSubscriptionSchema.parse(request.body)));
  });

  app.post('/v1/creator/tips', { schema: { body: createTipSchema } }, async (request, reply) => {
    if (!enableCreatorMonetization) {
      return reply.code(503).send({ code: 'FEATURE_DISABLED', flag: 'ENABLE_CREATOR_MONETIZATION' });
    }
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return reply.code(201).send(await repository.sendTip(userId, createTipSchema.parse(request.body)));
  });

  return app;
};
