import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { ZodType } from 'zod';
import { clearGatewayAuthCookies, type AccessVerifier, type VerifiedIdentity } from '../access-verifier.js';
import type { GatewayRequestContext } from '../anonymous-serializer.js';
import type { ServiceResult } from '../http-utils.js';

export type ServiceForwardClient = {
  request(path: string, userId: string, requestId: string, body: unknown, isTeen?: boolean, extraHeaders?: Record<string, string>): Promise<ServiceResult>;
  patch?(path: string, userId: string, requestId: string, body: unknown, isTeen?: boolean, extraHeaders?: Record<string, string>): Promise<ServiceResult>;
  get?(path: string, userId: string, requestId: string, extraHeaders?: Record<string, string>): Promise<ServiceResult>;
  delete?(path: string, userId: string, requestId: string): Promise<ServiceResult>;
};

export const buildCursorQuery = (input: { cursor?: string | undefined; limit: number }): string => {
  const query = new URLSearchParams({ limit: String(input.limit) });
  if (input.cursor) query.set('cursor', input.cursor);
  return query.toString();
};

const verifySession = async (
  request: FastifyRequest,
  reply: FastifyReply,
  accessVerifier: AccessVerifier
): Promise<VerifiedIdentity | undefined> => {
  if (typeof accessVerifier.verifyRequest !== 'function') {
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) {
      reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
      return undefined;
    }
    return { userId, isTeen: false, accountType: 'NORMAL', expiresAt: null };
  }
  const verified = await accessVerifier.verifyRequest(request);
  if (verified.status === 'EXPIRED') {
    clearGatewayAuthCookies(reply);
    reply.code(401).send({
      code: 'ANONYMOUS_SESSION_EXPIRED',
      message: 'Guest session expired. Please sign in or create an account.',
      requestId: request.id,
    });
    return undefined;
  }
  if (verified.status === 'UNAUTHENTICATED') {
    reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    return undefined;
  }
  return verified.identity;
};

/**
 * Enforces an authenticated, non-expired NORMAL user on all write and private/social endpoints.
 * Rejects ANONYMOUS users with HTTP 403 and expired anonymous sessions with HTTP 401 + cleared cookie.
 */
export const requireNormalUser = async (
  request: FastifyRequest,
  reply: FastifyReply,
  accessVerifier: AccessVerifier
): Promise<VerifiedIdentity | undefined> => {
  const identity = await verifySession(request, reply, accessVerifier);
  if (!identity) return undefined;
  if (identity.accountType === 'ANONYMOUS') {
    reply.code(403).send({
      code: 'NORMAL_ACCOUNT_REQUIRED',
      message: 'Complete your account to unlock this feature.',
      requestId: request.id,
    });
    return undefined;
  }
  return identity;
};

/**
 * Allows either NORMAL or active ANONYMOUS users (ONLY for public post GET endpoints).
 * Marks anonymous callers on the request so the response serializer strips author identity.
 */
export const requirePublicPostViewer = async (
  request: FastifyRequest,
  reply: FastifyReply,
  accessVerifier: AccessVerifier
): Promise<VerifiedIdentity | undefined> => {
  const identity = await verifySession(request, reply, accessVerifier);
  if (!identity) return undefined;
  if (identity.accountType === 'ANONYMOUS') {
    (request as GatewayRequestContext).anonymousViewer = true;
  }
  return identity;
};

export const registerProtectedPost = <T>(
  app: FastifyInstance,
  path: string,
  schema: ZodType<T>,
  client: ServiceForwardClient | undefined,
  accessVerifier: AccessVerifier | undefined,
  unavailableCode: string
): void => {
  app.post(path, { schema: { body: schema } }, async (request, reply) => {
    if (!client || !accessVerifier) {
      return reply.code(503).send({ code: unavailableCode, requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const result = await client.request(path, identity.userId, request.id, request.body);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: unavailableCode, requestId: request.id });
    }
  });
};

export const registerProtectedGet = (
  app: FastifyInstance,
  path: string,
  client: ServiceForwardClient | undefined,
  accessVerifier: AccessVerifier | undefined,
  unavailableCode: string,
  buildUpstreamPath: (request: FastifyRequest) => string,
  routeSchema?: { params?: ZodType | undefined; querystring?: ZodType | undefined },
  options?: { allowAnonymous?: boolean }
): void => {
  const fastifyOpts = routeSchema ? { schema: routeSchema } : {};
  const allowAnonymous = options?.allowAnonymous === true;
  app.get(path, fastifyOpts, async (request, reply) => {
    if (!client || !client.get || !accessVerifier) {
      return reply.code(503).send({ code: unavailableCode, requestId: request.id });
    }
    const identity = allowAnonymous
      ? await requirePublicPostViewer(request, reply, accessVerifier)
      : await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const upstreamPath = buildUpstreamPath(request);
    try {
      const result = identity.accountType === 'ANONYMOUS'
        ? await client.get(upstreamPath, identity.userId, request.id, { 'x-genx-account-type': 'ANONYMOUS' })
        : await client.get(upstreamPath, identity.userId, request.id);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: unavailableCode, requestId: request.id });
    }
  });
};
