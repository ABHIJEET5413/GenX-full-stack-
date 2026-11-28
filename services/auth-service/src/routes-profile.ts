import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { PROFILE_USERNAME_REGEX, usernameAvailabilityQuerySchema } from '@genx/shared-types';
import { UsernameChangeLimitError, UsernameTakenError, type AuthRepository } from './repository.js';

const callerId = (header: string | string[] | undefined): string | undefined =>
  typeof header === 'string' && /^[0-9a-f-]{36}$/i.test(header) ? header : undefined;

const updateIdentitySchema = z
  .object({
    name: z.string().trim().min(1).max(50),
    username: z.string().trim().toLowerCase().regex(PROFILE_USERNAME_REGEX),
  })
  .strict();

export const registerAuthProfileRoutes = (app: FastifyInstance, repository: AuthRepository): void => {
  app.get('/v1/usernames/available', { schema: { querystring: usernameAvailabilityQuerySchema } }, async (request, reply) => {
    const q = usernameAvailabilityQuerySchema.parse(request.query);
    if (!repository.checkUsernameAvailable) {
      return reply.code(503).send({ code: 'AUTH_PERSISTENCE_UNAVAILABLE', requestId: request.id });
    }
    const viewerUserId = callerId(request.headers['x-genx-user-id']);
    try {
      return await repository.checkUsernameAvailable(q.u, viewerUserId);
    } catch {
      return reply.code(503).send({ code: 'AUTH_PERSISTENCE_UNAVAILABLE', requestId: request.id });
    }
  });

  app.get('/v1/auth/username-quota', async (request, reply) => {
    const userId = callerId(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    if (!repository.getUsernameChangeQuota) {
      return { remaining: 2, nextAllowedAt: null };
    }
    try {
      const quota = await repository.getUsernameChangeQuota(userId);
      return {
        remaining: quota.remaining,
        nextAllowedAt: quota.nextAllowedAt ? quota.nextAllowedAt.toISOString() : null,
      };
    } catch {
      return reply.code(503).send({ code: 'AUTH_PERSISTENCE_UNAVAILABLE', requestId: request.id });
    }
  });

  app.post('/v1/auth/profile-identity', { schema: { body: updateIdentitySchema } }, async (request, reply) => {
    const userId = callerId(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    if (request.headers['x-genx-account-type'] === 'ANONYMOUS') {
      return reply.code(403).send({ code: 'NORMAL_ACCOUNT_REQUIRED', message: 'Complete your account to edit profile.', requestId: request.id });
    }
    if (!repository.updateUsernameAndName) {
      return reply.code(503).send({ code: 'AUTH_PERSISTENCE_UNAVAILABLE', requestId: request.id });
    }
    const input = updateIdentitySchema.parse(request.body);
    try {
      const result = await repository.updateUsernameAndName(userId, input.name, input.username);
      return reply.code(200).send({
        user: {
          ...result.user,
          dob: result.user.dob ? result.user.dob.toISOString().slice(0, 10) : null,
          expiresAt: result.user.expiresAt ? result.user.expiresAt.toISOString() : null,
          createdAt: result.user.createdAt.toISOString(),
        },
        usernameChanged: result.usernameChanged,
        remainingChanges: result.remainingChanges,
        nextAllowedAt: result.nextAllowedAt ? result.nextAllowedAt.toISOString() : null,
      });
    } catch (error: unknown) {
      if (error instanceof UsernameTakenError) {
        return reply.code(409).send({ code: 'USERNAME_TAKEN', message: error.message, requestId: request.id });
      }
      if (error instanceof UsernameChangeLimitError) {
        return reply.code(429).send({
          code: 'USERNAME_CHANGE_LIMIT',
          message: error.message,
          nextAllowedAt: error.nextAllowedAt.toISOString(),
          requestId: request.id,
        });
      }
      return reply.code(503).send({ code: 'AUTH_PERSISTENCE_UNAVAILABLE', requestId: request.id });
    }
  });
};
