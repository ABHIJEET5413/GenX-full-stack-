import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { autocompleteQuerySchema, searchIndexDocumentSchema, searchQuerySchema } from '@genx/shared-types';
import { createLogger } from '@genx/logger';
import type { SearchRepository, SearchViewerContext } from './repository.js';

const viewerFrom = (request: FastifyRequest): SearchViewerContext => {
  const viewerId = typeof request.headers['x-genx-user-id'] === 'string'
    ? request.headers['x-genx-user-id']
    : undefined;
  const isAnonymous = request.headers['x-genx-account-type'] === 'ANONYMOUS';
  return { viewerId, isAnonymous };
};

export const buildApp = ({ repository }: { repository: SearchRepository }) => {
  const logger = createLogger({ service: 'search-service' });
  const app = Fastify({ loggerInstance: logger, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_request, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.get('/metrics', async (_request, reply) => {
    const lag = repository.latestLagMs();
    return reply
      .header('content-type', 'text/plain; version=0.0.4')
      .send(`# HELP search_index_lag_ms Latest observed indexing lag in milliseconds\n# TYPE search_index_lag_ms gauge\nsearch_index_lag_ms ${lag}\n`);
  });

  app.get('/v1/search/autocomplete', { schema: { querystring: autocompleteQuerySchema } }, async (request, reply) => {
    const query = autocompleteQuerySchema.parse(request.query);
    const viewer = viewerFrom(request);
    try {
      if (repository.autocompleteDetailed) {
        return await repository.autocompleteDetailed(query.q, query.type, query.limit, viewer);
      }
      const items = await repository.autocomplete(query.q, query.type, query.limit, viewer);
      return { query: query.q, users: [], hashtags: [], items };
    } catch {
      return reply.code(503).send({ code: 'SEARCH_PERSISTENCE_UNAVAILABLE' });
    }
  });

  const handleSearch = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = searchQuerySchema.parse(request.query);
    const viewer = viewerFrom(request);
    try {
      const page = await repository.search(query.q, query.type, query.cursor, query.limit, viewer);
      return {
        query: page.query ?? query.q,
        type: page.type ?? query.type,
        users: page.users ?? [],
        hashtags: page.hashtags ?? [],
        posts: page.posts ?? [],
        items: page.items,
        nextCursor: page.nextCursor ?? null,
        ...(page.message ? { message: page.message } : {}),
      };
    } catch (error: unknown) {
      if (error instanceof Error && error.message.toLowerCase().includes('cursor')) {
        return reply.code(400).send({ code: 'INVALID_CURSOR' });
      }
      return reply.code(503).send({ code: 'SEARCH_PERSISTENCE_UNAVAILABLE' });
    }
  };

  app.get('/v1/search', { schema: { querystring: searchQuerySchema } }, handleSearch);
  app.get('/search', { schema: { querystring: searchQuerySchema } }, handleSearch);

  app.post('/v1/search/index', { schema: { body: searchIndexDocumentSchema } }, async (request, reply) => {
    const doc = searchIndexDocumentSchema.parse(request.body);
    try {
      const result = await repository.upsert({
        entityId: doc.id,
        type: doc.type,
        title: doc.title,
        subtitle: doc.subtitle,
        tags: doc.tags,
        score: doc.score,
        sourceCreatedAt: doc.createdAt,
      });
      return reply.code(202).send({ indexed: true, lagMs: result.lagMs });
    } catch { return reply.code(503).send({ code: 'SEARCH_PERSISTENCE_UNAVAILABLE' }); }
  });

  return app;
};
