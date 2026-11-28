import { randomUUID } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
  patchMyProfileSchema,
  postParamsSchema,
  profileFeedGridQuerySchema,
  profileUsernameParamSchema,
  userDirectoryListQuerySchema,
  usernameAvailabilityQuerySchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { AuthServiceClient } from '../auth-client.js';
import type { ContentServiceClient } from '../content-client.js';
import type { UserServiceClient } from '../user-client.js';
import { appendAvatarVersion } from './avatar-gw.js';
import { requireNormalUser } from './helpers.js';

const fwd = (reply: FastifyReply, res: { status: number; body?: unknown }) =>
  res.status === 204 ? reply.code(204).send() : reply.code(res.status).send(res.body);

export type ProfileGatewayDeps = {
  authClient: AuthServiceClient;
  userClient?: UserServiceClient | undefined;
  contentClient?: ContentServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
  mediaUrlSigner?: { createDownload(objectKey: string): string } | undefined;
};

type RawAvatarFields = {
  avatarMediaId?: unknown;
  avatarObjectKey?: unknown;
  avatarSmallObjectKey?: unknown;
  avatarVersion?: unknown;
  [key: string]: unknown;
};

export const signProfileAvatarFields = <T extends RawAvatarFields>(
  payload: T,
  mediaUrlSigner?: { createDownload(objectKey: string): string },
): Omit<T, 'avatarObjectKey' | 'avatarSmallObjectKey' | 'avatarMediaId'> & {
  avatarUrl: string | null;
  avatarSmallUrl: string | null;
} => {
  const {
    avatarMediaId: _mediaId,
    avatarObjectKey,
    avatarSmallObjectKey,
    ...rest
  } = payload;
  const version = Number(payload.avatarVersion ?? 0);
  const largeKey = typeof avatarObjectKey === 'string' && avatarObjectKey ? avatarObjectKey : null;
  const smallKey = typeof avatarSmallObjectKey === 'string' && avatarSmallObjectKey ? avatarSmallObjectKey : largeKey;
  return {
    ...rest,
    avatarUrl: largeKey && mediaUrlSigner ? appendAvatarVersion(mediaUrlSigner.createDownload(largeKey), version) : null,
    avatarSmallUrl: smallKey && mediaUrlSigner ? appendAvatarVersion(mediaUrlSigner.createDownload(smallKey), version) : null,
  };
};

const signDirectoryResponse = (
  body: unknown,
  mediaUrlSigner?: { createDownload(objectKey: string): string },
): unknown => {
  if (!body || typeof body !== 'object') return body;
  const obj = body as { items?: unknown[]; [key: string]: unknown };
  if (!Array.isArray(obj.items)) return body;
  return {
    ...obj,
    items: obj.items.map((item) =>
      item && typeof item === 'object' ? signProfileAvatarFields(item as RawAvatarFields, mediaUrlSigner) : item,
    ),
  };
};

const buildQs = (params: Record<string, string | number | undefined>): string => {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `?${s}` : '';
};

const optionalUserId = async (request: FastifyRequest, accessVerifier?: AccessVerifier): Promise<string | undefined> => {
  if (!accessVerifier || typeof accessVerifier.verifyRequest !== 'function') return undefined;
  try {
    const res = await accessVerifier.verifyRequest(request);
    return res.status === 'OK' ? res.identity.userId : undefined;
  } catch {
    return undefined;
  }
};

export const registerProfileGatewayRoutes = (
  app: FastifyInstance,
  { authClient, userClient, contentClient, accessVerifier, mediaUrlSigner }: ProfileGatewayDeps,
): void => {
  const checkUsernameAvailable = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!authClient.forward) {
      return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const parsed = usernameAvailabilityQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({ code: 'VALIDATION_ERROR', message: 'Invalid username query.', requestId: request.id });
    }
    const viewerId = await optionalUserId(request, accessVerifier);
    const res = await authClient.forward({
      method: 'GET',
      path: `/v1/usernames/available${buildQs({ u: parsed.data.u })}`,
      requestId: request.id,
      ...(viewerId ? { headers: { 'x-genx-user-id': viewerId } } : {}),
    });
    return reply.code(res.status).send(res.body);
  };
  app.get('/usernames/available', checkUsernameAvailable);
  app.get('/v1/usernames/available', checkUsernameAvailable);

  const getProfileByUsername = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !userClient?.get) {
      return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const parsed = profileUsernameParamSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.code(400).send({ code: 'VALIDATION_ERROR', message: 'Invalid username.', requestId: request.id });
    }
    const res = await userClient.get(`/v1/users/${encodeURIComponent(parsed.data.username)}`, identity.userId, request.id);
    if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
      return reply.code(res.status).send(signProfileAvatarFields(res.body as RawAvatarFields, mediaUrlSigner));
    }
    return fwd(reply, res);
  };
  app.get('/users/:username', getProfileByUsername);
  app.get('/v1/users/:username', getProfileByUsername);

  const directoryHandler = (kind: 'followers' | 'following') => async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !userClient?.get) {
      return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const p = profileUsernameParamSchema.safeParse(request.params);
    const q = userDirectoryListQuerySchema.safeParse(request.query);
    if (!p.success || !q.success) {
      return reply.code(400).send({ code: 'VALIDATION_ERROR', message: 'Invalid directory query.', requestId: request.id });
    }
    const path = `/v1/users/${encodeURIComponent(p.data.username)}/${kind}${buildQs({ cursor: q.data.cursor, limit: q.data.limit, q: q.data.q })}`;
    const res = await userClient.get(path, identity.userId, request.id);
    if (res.status >= 200 && res.status < 300) {
      return reply.code(res.status).send(signDirectoryResponse(res.body, mediaUrlSigner));
    }
    return fwd(reply, res);
  };
  app.get('/users/:username/followers', directoryHandler('followers'));
  app.get('/v1/users/:username/followers', directoryHandler('followers'));
  app.get('/users/:username/following', directoryHandler('following'));
  app.get('/v1/users/:username/following', directoryHandler('following'));

  const removeFollower = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !userClient?.delete) {
      return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const p = profileUsernameParamSchema.safeParse({ username: (request.params as { userId?: string }).userId });
    if (!p.success) return reply.code(400).send({ code: 'VALIDATION_ERROR', requestId: request.id });
    const res = await userClient.delete(`/v1/me/followers/${encodeURIComponent(p.data.username)}`, identity.userId, request.id);
    return fwd(reply, res);
  };
  app.delete('/me/followers/:userId', removeFollower);
  app.delete('/v1/me/followers/:userId', removeFollower);

  const getMyProfile = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !userClient?.get || !authClient.forward) {
      return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const [profileRes, quotaRes] = await Promise.all([
      userClient.get('/v1/me/profile', identity.userId, request.id),
      authClient.forward({
        method: 'GET',
        path: '/v1/auth/username-quota',
        requestId: request.id,
        headers: { 'x-genx-user-id': identity.userId },
      }),
    ]);
    if (profileRes.status < 200 || profileRes.status >= 300 || !profileRes.body || typeof profileRes.body !== 'object') {
      return fwd(reply, profileRes);
    }
    const signed = signProfileAvatarFields(profileRes.body as RawAvatarFields, mediaUrlSigner);
    const quota =
      quotaRes.status >= 200 && quotaRes.status < 300 && quotaRes.body && typeof quotaRes.body === 'object'
        ? (quotaRes.body as { remaining?: number; nextAllowedAt?: string | null })
        : {};
    return reply.code(200).send({
      ...signed,
      ...(typeof quota.remaining === 'number' ? { usernameChangesRemaining: quota.remaining } : {}),
      ...(quota.nextAllowedAt !== undefined ? { nextUsernameChangeAt: quota.nextAllowedAt } : {}),
    });
  };
  app.get('/me/profile', getMyProfile);
  app.get('/v1/me/profile', getMyProfile);

  const patchMyProfile = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !userClient?.patch || !userClient?.get || !authClient.forward) {
      return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const parsed = patchMyProfileSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid profile data.',
        requestId: request.id,
      });
    }
    const authRes = await authClient.forward({
      method: 'POST',
      path: '/v1/auth/profile-identity',
      requestId: request.id,
      headers: {
        'x-genx-user-id': identity.userId,
        'x-genx-account-type': identity.accountType,
      },
      body: { name: parsed.data.name, username: parsed.data.username },
    });
    if (authRes.status < 200 || authRes.status >= 300) {
      return reply.code(authRes.status).send(authRes.body);
    }
    const detailsRes = await userClient.patch('/v1/me/profile-details', identity.userId, request.id, {
      displayName: parsed.data.name,
      bio: parsed.data.bio ?? null,
      website: parsed.data.website ?? null,
    });
    if (detailsRes.status < 200 || detailsRes.status >= 300) {
      return fwd(reply, detailsRes);
    }
    const refreshed = await userClient.get('/v1/me/profile', identity.userId, request.id);
    const authData = (authRes.body ?? {}) as { user?: Record<string, unknown>; remainingChanges?: number; nextAllowedAt?: string | null };
    const signedProfile =
      refreshed.status >= 200 && refreshed.status < 300 && refreshed.body && typeof refreshed.body === 'object'
        ? signProfileAvatarFields(refreshed.body as RawAvatarFields, mediaUrlSigner)
        : undefined;
    const signedUser = authData.user
      ? {
          ...authData.user,
          avatarUrl: signedProfile?.avatarUrl ?? null,
          avatarSmallUrl: signedProfile?.avatarSmallUrl ?? null,
        }
      : undefined;
    return reply.code(200).send({
      ...(signedProfile ?? {}),
      ...(signedUser ? { user: signedUser } : {}),
      ...(typeof authData.remainingChanges === 'number' ? { usernameChangesRemaining: authData.remainingChanges } : {}),
      ...(authData.nextAllowedAt !== undefined ? { nextUsernameChangeAt: authData.nextAllowedAt } : {}),
    });
  };
  app.patch('/me/profile', patchMyProfile);
  app.patch('/v1/me/profile', patchMyProfile);

  const userGridHandler = (suffix: 'posts' | 'reels') => async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !contentClient?.get) {
      return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const p = profileUsernameParamSchema.safeParse(request.params);
    const q = profileFeedGridQuerySchema.safeParse(request.query);
    if (!p.success || !q.success) {
      return reply.code(400).send({ code: 'VALIDATION_ERROR', requestId: request.id });
    }
    const res = await contentClient.get(
      `/v1/users/${encodeURIComponent(p.data.username)}/${suffix}${buildQs({ cursor: q.data.cursor, limit: q.data.limit })}`,
      identity.userId,
      request.id,
    );
    return fwd(reply, res);
  };
  app.get('/users/:username/posts', userGridHandler('posts'));
  app.get('/v1/users/:username/posts', userGridHandler('posts'));
  app.get('/users/:username/reels', userGridHandler('reels'));
  app.get('/v1/users/:username/reels', userGridHandler('reels'));

  const saveToggle = (method: 'POST' | 'DELETE') => async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !contentClient) {
      return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const p = postParamsSchema.safeParse(request.params);
    if (!p.success) return reply.code(400).send({ code: 'VALIDATION_ERROR', requestId: request.id });
    const res =
      method === 'POST'
        ? await contentClient.request('/v1/posts/save', identity.userId, request.id, {
            postId: p.data.postId,
            idempotencyKey: randomUUID(),
          })
        : await contentClient.request('/v1/posts/unsave', identity.userId, request.id, {
            postId: p.data.postId,
            idempotencyKey: randomUUID(),
          });
    return fwd(reply, res);
  };
  app.post('/posts/:postId/save', saveToggle('POST'));
  app.post('/v1/posts/:postId/save', saveToggle('POST'));
  app.delete('/posts/:postId/save', saveToggle('DELETE'));
  app.delete('/v1/posts/:postId/save', saveToggle('DELETE'));

  const ownerContentList = (upstreamPath: string) => async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !contentClient?.get) {
      return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const q = profileFeedGridQuerySchema.safeParse(request.query);
    if (!q.success) return reply.code(400).send({ code: 'VALIDATION_ERROR', requestId: request.id });
    const res = await contentClient.get(`${upstreamPath}${buildQs({ cursor: q.data.cursor, limit: q.data.limit })}`, identity.userId, request.id);
    return fwd(reply, res);
  };
  app.get('/me/saved', ownerContentList('/v1/me/saved'));
  app.get('/v1/me/saved', ownerContentList('/v1/me/saved'));
  app.get('/me/archive', ownerContentList('/v1/me/archive'));
  app.get('/v1/me/archive', ownerContentList('/v1/me/archive'));

  const postActionByParam = (action: 'archive' | 'unarchive') => async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !contentClient) {
      return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const p = postParamsSchema.safeParse(request.params);
    if (!p.success) return reply.code(400).send({ code: 'VALIDATION_ERROR', requestId: request.id });
    const res = await contentClient.request(`/v1/posts/${action}`, identity.userId, request.id, {
      postId: p.data.postId,
      idempotencyKey: randomUUID(),
    });
    return fwd(reply, res);
  };
  app.post('/posts/:postId/archive', postActionByParam('archive'));
  app.post('/v1/posts/:postId/archive', postActionByParam('archive'));
  app.post('/posts/:postId/unarchive', postActionByParam('unarchive'));
  app.post('/v1/posts/:postId/unarchive', postActionByParam('unarchive'));

  const deletePost = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!accessVerifier || !contentClient?.delete) {
      return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const p = postParamsSchema.safeParse(request.params);
    if (!p.success) return reply.code(400).send({ code: 'VALIDATION_ERROR', requestId: request.id });
    const res = await contentClient.delete(`/v1/posts/${encodeURIComponent(p.data.postId)}`, identity.userId, request.id);
    return fwd(reply, res);
  };
  app.delete('/posts/:postId', deletePost);
  app.delete('/v1/posts/:postId', deletePost);
};
