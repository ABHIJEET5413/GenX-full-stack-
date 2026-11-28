import type { FastifyInstance, FastifyReply } from 'fastify';
import { z } from 'zod';
import { profileParamsSchema, profileUsernameParamSchema, userDirectoryListQuerySchema } from '@genx/shared-types';
import type { UserRepository } from './repository.js';

const caller = (userId: string | string[] | undefined): string | undefined =>
  typeof userId === 'string' && /^[0-9a-f-]{36}$/i.test(userId) ? userId : undefined;
const teen = (value: string | string[] | undefined): boolean => value === 'true';

const detailsSchema = z
  .object({
    displayName: z.string().trim().min(1).max(50),
    bio: z.string().max(150).nullable(),
    website: z.string().max(200).nullable(),
  })
  .strict();

const avatarRecordSchema = z
  .object({
    mediaId: z.string().uuid(),
    smallObjectKey: z.string().trim().min(1).max(512),
  })
  .strict();

export const registerProfileV2Routes = (
  app: FastifyInstance,
  repository: UserRepository,
  handleError: (reply: FastifyReply, error: unknown) => unknown,
): void => {
  app.get('/v1/users/avatar-url/:userId', { schema: { params: profileParamsSchema } }, async (request, reply) => {
    const targetId = profileParamsSchema.parse(request.params).userId;
    if (!repository.getAvatarKeys) return { avatarObjectKey: null, avatarSmallObjectKey: null, avatarVersion: 0 };
    try {
      return await repository.getAvatarKeys(targetId);
    } catch (error: unknown) {
      return handleError(reply, error);
    }
  });

  app.get('/v1/users/:username', { schema: { params: profileUsernameParamSchema } }, async (request, reply) => {
    const viewerId = caller(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.getProfileV2) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const { username } = profileUsernameParamSchema.parse(request.params);
    try {
      const profile = await repository.getProfileV2(viewerId, username);
      if (!profile) return reply.code(404).send({ code: 'PROFILE_UNAVAILABLE' });
      return profile;
    } catch (error: unknown) {
      return handleError(reply, error);
    }
  });

  const directoryRoute = (kind: 'followers' | 'following') =>
    app.get(`/v1/users/:username/${kind}`, {
      schema: { params: profileUsernameParamSchema, querystring: userDirectoryListQuerySchema },
    }, async (request, reply) => {
      const viewerId = caller(request.headers['x-genx-user-id']);
      if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
      if (!repository.listDirectoryUsers) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
      const { username } = profileUsernameParamSchema.parse(request.params);
      const query = userDirectoryListQuerySchema.parse(request.query);
      try {
        const page = await repository.listDirectoryUsers(viewerId, username, kind, query.q, query.cursor, query.limit);
        if (!page) return reply.code(404).send({ code: 'PROFILE_UNAVAILABLE' });
        return page;
      } catch (error: unknown) {
        return handleError(reply, error);
      }
    });

  directoryRoute('followers');
  directoryRoute('following');

  app.delete('/v1/me/followers/:userId', { schema: { params: profileParamsSchema } }, async (request, reply) => {
    const ownerId = caller(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.removeFollower) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const followerId = profileParamsSchema.parse(request.params).userId;
    try {
      await repository.removeFollower(ownerId, followerId);
      return reply.code(204).send();
    } catch (error: unknown) {
      return handleError(reply, error);
    }
  });

  app.get('/v1/me/profile', async (request, reply) => {
    const ownerId = caller(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.getMyProfileEditMeta) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    try {
      const meta = await repository.getMyProfileEditMeta(ownerId);
      if (!meta) return reply.code(404).send({ code: 'PROFILE_NOT_FOUND' });
      return meta;
    } catch (error: unknown) {
      return handleError(reply, error);
    }
  });

  app.patch('/v1/me/profile-details', { schema: { body: detailsSchema } }, async (request, reply) => {
    const ownerId = caller(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.updateMyProfileDetails) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const input = detailsSchema.parse(request.body);
    try {
      await repository.updateMyProfileDetails(ownerId, { ...input, isTeen: teen(request.headers['x-genx-teen']) });
      return reply.code(204).send();
    } catch (error: unknown) {
      return handleError(reply, error);
    }
  });

  app.post('/v1/me/avatar/record', { schema: { body: avatarRecordSchema } }, async (request, reply) => {
    const ownerId = caller(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.setMyAvatarRecord) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    const input = avatarRecordSchema.parse(request.body);
    try {
      return await repository.setMyAvatarRecord(ownerId, input);
    } catch (error: unknown) {
      return handleError(reply, error);
    }
  });

  app.delete('/v1/me/avatar/record', async (request, reply) => {
    const ownerId = caller(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.setMyAvatarRecord) return reply.code(503).send({ code: 'USER_PERSISTENCE_UNAVAILABLE' });
    try {
      return await repository.setMyAvatarRecord(ownerId, null);
    } catch (error: unknown) {
      return handleError(reply, error);
    }
  });
};
