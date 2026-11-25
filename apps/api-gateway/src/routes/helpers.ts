import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { ZodType } from 'zod';
import type { AccessVerifier } from '../access-verifier.js';
import type { ServiceResult } from '../http-utils.js';

export type ServiceForwardClient = {
  request(path: string, userId: string, requestId: string, body: unknown): Promise<ServiceResult>;
  get?(path: string, userId: string, requestId: string): Promise<ServiceResult>;
};

export const buildCursorQuery = (input: { cursor?: string | undefined; limit: number }): string => {
  const query = new URLSearchParams({ limit: String(input.limit) });
  if (input.cursor) query.set('cursor', input.cursor);
  return query.toString();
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
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    try {
      const result = await client.request(path, userId, request.id, request.body);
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
  routeSchema?: { params?: ZodType | undefined; querystring?: ZodType | undefined }
): void => {
  const options = routeSchema ? { schema: routeSchema } : {};
  app.get(path, options, async (request, reply) => {
    if (!client || !client.get || !accessVerifier) {
      return reply.code(503).send({ code: unavailableCode, requestId: request.id });
    }
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    const upstreamPath = buildUpstreamPath(request);
    try {
      const result = await client.get(upstreamPath, userId, request.id);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: unavailableCode, requestId: request.id });
    }
  });
};
