import Fastify, { type FastifyInstance, type FastifyReply } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  blockActionSchema,
  followRequestIdParamsSchema,
  followRequestRespondSchema,
  preferenceListQuerySchema,
  presenceVisibilitySchema,
  profileParamsSchema,
  profileUpdateSchema,
  relationshipActionSchema,
  relationshipListQuerySchema,
  relationshipPreferenceSchema,
} from '@genx/shared-types';
import { z } from 'zod';
import { PrivateProfileForbiddenError } from './profile-directory.js';
import { registerProfileV2Routes } from './routes-profile-v2.js';
import {
  AnonymousFollowForbiddenError,
  FollowRateLimitError,
  FollowRequestConflictError,
  FollowRequestCooldownError,
  FollowRequestForbiddenError,
  FollowRequestLimitError,
  FollowRequestNotFoundError,
  ProfileNotFoundError,
  RelationshipBlockedError,
  SelfFollowError,
  type UserRepository
} from './repository.js';

type Dependencies = { repository: UserRepository };
const caller = (userId: string | string[] | undefined): string | undefined => typeof userId === 'string' && /^[0-9a-f-]{36}$/i.test(userId) ? userId : undefined;
const teen = (value: string | string[] | undefined): boolean => value === 'true';

const handleError = (reply: FastifyReply, error: unknown) => {
  if (error instanceof SelfFollowError) return reply.code(400).send({ code: 'SELF_FOLLOW_NOT_ALLOWED', message: error.message });
  if (error instanceof AnonymousFollowForbiddenError) return reply.code(403).send({ code: 'NORMAL_ACCOUNT_REQUIRED', message: error.message });
  if (error instanceof RelationshipBlockedError) return reply.code(403).send({ code: 'RELATIONSHIP_BLOCKED' });
  if (error instanceof PrivateProfileForbiddenError) return reply.code(403).send({ code: 'PRIVATE_ACCOUNT' });
  if (error instanceof FollowRequestForbiddenError) return reply.code(403).send({ code: 'FOLLOW_REQUEST_FORBIDDEN' });
  if (error instanceof FollowRequestNotFoundError) return reply.code(404).send({ code: 'FOLLOW_REQUEST_NOT_FOUND' });
  if (error instanceof ProfileNotFoundError) return reply.code(404).send({ code: 'PROFILE_NOT_FOUND' });
  if (error instanceof FollowRequestConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
  if (error instanceof FollowRateLimitError) return reply.code(429).send({ code: 'FOLLOW_RATE_LIMITED', message: error.message });
  if (error instanceof FollowRequestLimitError) return reply.code(429).send({ code: 'FOLLOW_REQUEST_LIMIT', message: error.message });
  if (error instanceof FollowRequestCooldownError) return reply.code(429).send({ code: 'FOLLOW_REQUEST_COOLDOWN' });
  if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
  return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
};

const handleFollowError = (reply: FastifyReply, error: unknown) => {
  if (error instanceof RelationshipBlockedError) {
    return reply.code(404).send({ code: 'USER_NOT_FOUND', message: 'User not found' });
  }
  return handleError(reply, error);
};

export const buildApp = ({ repository }: Dependencies): FastifyInstance => {
  const app = Fastify({ logger: true, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.addHook('onRequest', async (request, reply) => {
    if (request.headers['x-genx-account-type'] === 'ANONYMOUS' && !request.url.startsWith('/health/')) {
      return reply.code(403).send({ code: 'NORMAL_ACCOUNT_REQUIRED', message: 'Complete your account to view profiles.' });
    }
  });

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_request, reply) => (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.get('/v1/profiles/me', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { const profile = await repository.getProfile(userId); return profile ? profile : reply.code(404).send({ code: 'PROFILE_NOT_FOUND' }); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  app.post('/v1/profiles/me', { schema: { body: profileUpdateSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { await repository.updateProfile(userId, profileUpdateSchema.parse(request.body), teen(request.headers['x-genx-teen'])); return reply.code(204).send(); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  registerProfileV2Routes(app, repository, handleError);

  app.post('/v1/profiles/presence-visibility', { schema: { body: presenceVisibilitySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.updatePresenceVisibility) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const input = presenceVisibilitySchema.parse(request.body);
    try { await repository.updatePresenceVisibility(userId, input.visibility); return reply.code(204).send(); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  app.get('/v1/profiles/presence-visibility/:userId', { schema: { params: profileParamsSchema } }, async (request, reply) => {
    const viewerUserId = caller(request.headers['x-genx-user-id']);
    if (!viewerUserId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const targetUserId = profileParamsSchema.parse(request.params).userId;
    try {
      const result = repository.getPresenceVisibility
        ? await repository.getPresenceVisibility(viewerUserId, targetUserId)
        : await (async () => {
            const profile = await repository.getProfile(targetUserId);
            if (!profile) return null;
            const visibility = profile.presenceVisibility ?? 'EVERYONE';
            const canViewPresence = viewerUserId === targetUserId || (visibility === 'EVERYONE' && await repository.canInteract(viewerUserId, targetUserId));
            return { userId: targetUserId, visibility, canViewPresence };
          })();
      return result ? result : reply.code(404).send({ code: 'PROFILE_NOT_FOUND' });
    } catch (error: unknown) { return handleError(reply, error); }
  });

  app.get('/v1/profiles/:userId', { schema: { params: profileParamsSchema } }, async (request, reply) => {
    const viewerUserId = caller(request.headers['x-genx-user-id']);
    if (!viewerUserId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { const profile = await repository.getProfileForViewer(viewerUserId, profileParamsSchema.parse(request.params).userId); return profile ? profile : reply.code(404).send({ code: 'PROFILE_NOT_FOUND' }); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  app.get('/v1/relationships/can-interact/:userId', { schema: { params: profileParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return { allowed: await repository.canInteract(userId, profileParamsSchema.parse(request.params).userId) }; }
    catch (error: unknown) { return handleError(reply, error); }
  });

  app.post('/v1/users/:userId/follow', { schema: { params: profileParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { userId: targetUserId } = profileParamsSchema.parse(request.params);
    const bodyObj = request.body && typeof request.body === 'object' ? (request.body as { idempotencyKey?: unknown }) : {};
    const idempotencyKey = typeof bodyObj.idempotencyKey === 'string' ? bodyObj.idempotencyKey : crypto.randomUUID();
    try {
      if (repository.followDetailed) {
        const res = await repository.followDetailed(userId, targetUserId, idempotencyKey);
        const state = res.state ?? (res.status === 'PENDING' ? 'REQUESTED' : 'FOLLOWING');
        return reply.code(200).send({
          ...res,
          state,
          status: res.status,
          targetIsPrivate: Boolean(res.targetIsPrivate ?? res.status === 'PENDING'),
          followsMe: Boolean(res.followsMe),
          viewerRelationship: res.viewerRelationship ?? state,
        });
      }
      const status = await repository.follow(userId, targetUserId, idempotencyKey);
      const state = status === 'PENDING' ? 'REQUESTED' : 'FOLLOWING';
      return reply.code(200).send({
        status,
        state,
        targetIsPrivate: status === 'PENDING',
        followsMe: false,
        viewerRelationship: state,
      });
    } catch (error: unknown) {
      return handleFollowError(reply, error);
    }
  });

  app.delete('/v1/users/:userId/follow', { schema: { params: profileParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { userId: targetUserId } = profileParamsSchema.parse(request.params);
    try {
      if (repository.unfollowOrCancel) {
        const res = await repository.unfollowOrCancel(userId, targetUserId, crypto.randomUUID());
        return reply.code(200).send(res);
      }
      if (!repository.unfollow) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
      await repository.unfollow(userId, targetUserId, crypto.randomUUID());
      return reply.code(200).send({
        state: 'NONE',
        status: 'NONE',
        targetIsPrivate: false,
        followsMe: false,
        viewerRelationship: 'NONE',
        unfollowed: true,
        canceledRequest: false,
      });
    } catch (error: unknown) {
      return handleError(reply, error);
    }
  });

  app.post('/v1/relationships/follow', { schema: { body: relationshipActionSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const input = relationshipActionSchema.parse(request.body);
    try {
      if (repository.followDetailed) {
        return reply.code(201).send(await repository.followDetailed(userId, input.targetUserId, input.idempotencyKey));
      }
      return reply.code(201).send({ status: await repository.follow(userId, input.targetUserId, input.idempotencyKey) });
    }
    catch (error: unknown) { return handleFollowError(reply, error); }
  });

  app.post('/v1/relationships/unfollow', { schema: { body: relationshipActionSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.unfollow) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const input = relationshipActionSchema.parse(request.body);
    try { await repository.unfollow(userId, input.targetUserId, input.idempotencyKey); return reply.code(204).send(); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  app.post('/v1/relationships/block', { schema: { body: blockActionSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const input = blockActionSchema.parse(request.body);
    try { await repository.block(userId, input.targetUserId, input.idempotencyKey); return reply.code(204).send(); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  app.post('/v1/relationships/unblock', { schema: { body: blockActionSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.unblock) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const input = blockActionSchema.parse(request.body);
    try { await repository.unblock(userId, input.targetUserId, input.idempotencyKey); return reply.code(204).send(); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  app.post('/v1/relationships/preference', { schema: { body: relationshipPreferenceSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const input = relationshipPreferenceSchema.parse(request.body);
    try { await repository.setPreference(userId, input.targetUserId, input.preference, input.idempotencyKey); return reply.code(204).send(); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  app.post('/v1/relationships/preference/remove', { schema: { body: relationshipPreferenceSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.removePreference) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const input = relationshipPreferenceSchema.parse(request.body);
    try { await repository.removePreference(userId, input.targetUserId, input.preference, input.idempotencyKey); return reply.code(204).send(); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  app.post('/v1/relationships/requests/respond', { schema: { body: followRequestRespondSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.respondFollowRequest) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const input = followRequestRespondSchema.parse(request.body);
    try { return reply.code(200).send(await repository.respondFollowRequest(userId, input.requesterId, input.action, input.idempotencyKey)); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  app.get('/v1/relationships/preferences', { schema: { querystring: preferenceListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.listPreferences) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const query = preferenceListQuerySchema.parse(request.query);
    try { return await repository.listPreferences(userId, query.preference, query.cursor, query.limit); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  const listRoute = (path: string, list: ((userId: string, cursor: string | undefined, limit: number) => ReturnType<UserRepository['listFollowers']>) | undefined) => app.get(path, { schema: { querystring: relationshipListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!list) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const query = relationshipListQuerySchema.parse(request.query);
    try { return await list(userId, query.cursor, query.limit); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  listRoute('/v1/relationships/followers', repository.listFollowers.bind(repository));
  listRoute('/v1/relationships/following', repository.listFollowing.bind(repository));
  listRoute('/v1/relationships/requests', repository.listFollowRequests?.bind(repository));

  app.get('/v1/follow-requests/count', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try {
      if (repository.getFollowRequestsCount) {
        return await repository.getFollowRequestsCount(userId);
      }
      const [profile, list] = await Promise.all([
        repository.getProfile(userId),
        repository.listFollowRequests ? repository.listFollowRequests(userId, undefined, 50) : Promise.resolve({ items: [] }),
      ]);
      return { count: list.items.length, isPrivate: Boolean(profile?.isPrivate) };
    } catch (error: unknown) { return handleError(reply, error); }
  });

  app.get('/v1/follow-requests', { schema: { querystring: relationshipListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = relationshipListQuerySchema.parse(request.query);
    try {
      if (repository.listFollowRequestsRich) {
        return await repository.listFollowRequestsRich(userId, query.cursor, query.limit);
      }
      if (!repository.listFollowRequests) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
      const basic = await repository.listFollowRequests(userId, query.cursor, query.limit);
      return {
        items: basic.items.map((edge) => ({
          id: edge.userId,
          requesterId: edge.userId,
          username: 'user',
          name: 'User',
          avatarObjectKey: null,
          avatarUrl: null,
          mutualFollowersCount: 0,
          createdAt: edge.createdAt,
        })),
        ...(basic.nextCursor ? { nextCursor: basic.nextCursor } : {}),
      };
    } catch (error: unknown) { return handleError(reply, error); }
  });

  const handleFollowRequestAction = (action: 'ACCEPT' | 'DECLINE') =>
    app.post(`/v1/follow-requests/:id/${action === 'ACCEPT' ? 'accept' : 'decline'}`, { schema: { params: followRequestIdParamsSchema } }, async (request, reply) => {
      const userId = caller(request.headers['x-genx-user-id']);
      if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
      const { id } = followRequestIdParamsSchema.parse(request.params);
      if (!repository.respondFollowRequestById) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
      try { return reply.code(200).send(await repository.respondFollowRequestById(userId, id, action)); }
      catch (error: unknown) { return handleError(reply, error); }
    });
  handleFollowRequestAction('ACCEPT');
  handleFollowRequestAction('DECLINE');

  app.post('/v1/profiles/privacy', { schema: { body: z.object({ isPrivate: z.boolean() }).strict() } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { isPrivate } = request.body as { isPrivate: boolean };
    if (!repository.updatePrivacyFlag) return reply.code(200).send({ isPrivate, autoAccepted: [] });
    try {
      const result = await repository.updatePrivacyFlag(userId, isPrivate);
      return reply.code(200).send({ isPrivate, ...result });
    } catch (error: unknown) { return handleError(reply, error); }
  });

  const listBlockedRoute = (path: string) =>
    app.get(path, { schema: { querystring: relationshipListQuerySchema } }, async (request, reply) => {
      const userId = caller(request.headers['x-genx-user-id']);
      if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
      if (!repository.listBlocked) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
      const query = relationshipListQuerySchema.parse(request.query);
      try {
        return await repository.listBlocked(userId, query.cursor, query.limit);
      } catch (error: unknown) {
        return handleError(reply, error);
      }
    });
  listBlockedRoute('/v1/relationships/blocked');
  listBlockedRoute('/v1/users/blocked');

  app.get('/v1/relationships/watch-context', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.getWatchContext) return { followerIds: [], followingIds: [], blockedUserIds: [] };
    try { return await repository.getWatchContext(userId); }
    catch (error: unknown) { return handleError(reply, error); }
  });

  return app;
};
