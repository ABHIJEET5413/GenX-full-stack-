import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { blockActionSchema, profileParamsSchema, profileUpdateSchema, relationshipActionSchema, relationshipListQuerySchema, relationshipPreferenceSchema } from '@genx/shared-types';
import { RelationshipBlockedError, type UserRepository } from './repository.js';

type Dependencies = { repository: UserRepository };
const caller = (userId: string | string[] | undefined): string | undefined => typeof userId === 'string' && /^[0-9a-f-]{36}$/i.test(userId) ? userId : undefined;

export const buildApp = ({ repository }: Dependencies): FastifyInstance => {
  const app = Fastify({ logger: true, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler); app.setSerializerCompiler(serializerCompiler);
  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_request, reply) => (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));
  app.get('/v1/profiles/me', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { const profile = await repository.getProfile(userId); return profile ? profile : reply.code(404).send({ code: 'PROFILE_NOT_FOUND' }); }
    catch { return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.get('/v1/profiles/:userId', { schema: { params: profileParamsSchema } }, async (request, reply) => {
    const viewerUserId = caller(request.headers['x-genx-user-id']);
    if (!viewerUserId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { const profile = await repository.getProfileForViewer(viewerUserId, profileParamsSchema.parse(request.params).userId); return profile ? profile : reply.code(404).send({ code: 'PROFILE_NOT_FOUND' }); }
    catch { return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.post('/v1/profiles/me', { schema: { body: profileUpdateSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { await repository.updateProfile(userId, profileUpdateSchema.parse(request.body)); return reply.code(204).send(); }
    catch { return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.post('/v1/relationships/follow', { schema: { body: relationshipActionSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const input = relationshipActionSchema.parse(request.body);
    try { return reply.code(201).send({ status: await repository.follow(userId, input.targetUserId, input.idempotencyKey) }); }
    catch (error: unknown) { if (error instanceof RelationshipBlockedError) return reply.code(403).send({ code: 'RELATIONSHIP_BLOCKED' }); return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.post('/v1/relationships/block', { schema: { body: blockActionSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const input = blockActionSchema.parse(request.body);
    try { await repository.block(userId, input.targetUserId, input.idempotencyKey); return reply.code(204).send(); }
    catch { return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.post('/v1/relationships/preference', { schema: { body: relationshipPreferenceSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const input = relationshipPreferenceSchema.parse(request.body);
    try { await repository.setPreference(userId, input.targetUserId, input.preference, input.idempotencyKey); return reply.code(204).send(); }
    catch (error: unknown) { if (error instanceof RelationshipBlockedError) return reply.code(403).send({ code: 'RELATIONSHIP_BLOCKED' }); return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' }); }
  });
  const listRoute = (path: string, list: (userId: string, cursor: string | undefined, limit: number) => ReturnType<UserRepository['listFollowers']>) => app.get(path, { schema: { querystring: relationshipListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = relationshipListQuerySchema.parse(request.query);
    try { return await list(userId, query.cursor, query.limit); }
    catch { return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' }); }
  });
  listRoute('/v1/relationships/followers', repository.listFollowers.bind(repository));
  listRoute('/v1/relationships/following', repository.listFollowing.bind(repository));
  return app;
};
