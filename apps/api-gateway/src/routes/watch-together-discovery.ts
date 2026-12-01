import type { FastifyInstance } from 'fastify';
import {
  watchPartyParamsSchema,
  watchPublicQuerySchema,
  watchYoutubeSearchQuerySchema,
} from '@genx/shared-types';
import { z } from 'zod';
import { requireNormalUser, requirePublicPostViewer, type ServiceForwardClient } from './helpers.js';
import { WATCH_DOWN, type WatchTogetherClients } from './watch-together-invites.js';

export type WatchGraphContext = {
  followerIds: string[];
  followingIds: string[];
  blockedUserIds: string[];
  accountCreatedAtMs?: number;
};

export async function resolveWatchGraphContext(
  userClient: ServiceForwardClient | undefined,
  userId: string,
  accountType: 'NORMAL' | 'ANONYMOUS',
  requestId: string,
): Promise<WatchGraphContext> {
  if (!userClient?.get || accountType === 'ANONYMOUS') {
    return { followerIds: [], followingIds: [], blockedUserIds: [] };
  }
  try {
    const res = await userClient.get('/v1/relationships/watch-context', userId, requestId);
    if (res.status === 200 && res.body && typeof res.body === 'object') {
      const b = res.body as Partial<WatchGraphContext>;
      return {
        followerIds: Array.isArray(b.followerIds) ? b.followerIds : [],
        followingIds: Array.isArray(b.followingIds) ? b.followingIds : [],
        blockedUserIds: Array.isArray(b.blockedUserIds) ? b.blockedUserIds : [],
        ...(typeof b.accountCreatedAtMs === 'number' ? { accountCreatedAtMs: b.accountCreatedAtMs } : {}),
      };
    }
  } catch { /* graceful empty fallback */ }
  return { followerIds: [], followingIds: [], blockedUserIds: [] };
}

export function buildWatchContextHeaders(
  accountType: 'NORMAL' | 'ANONYMOUS',
  graph: WatchGraphContext,
  options?: { useFollowingAsFriends?: boolean; shareCode?: string | undefined },
): Record<string, string> {
  const friends = options?.useFollowingAsFriends ? graph.followingIds : graph.followerIds;
  return {
    'x-genx-account-type': accountType,
    ...(friends.length > 0 ? { 'x-genx-friend-host-ids': friends.slice(0, 400).join(',') } : {}),
    ...(graph.blockedUserIds.length > 0 ? { 'x-genx-blocked-ids': graph.blockedUserIds.slice(0, 400).join(',') } : {}),
    ...(graph.accountCreatedAtMs ? { 'x-genx-account-created-ms': String(graph.accountCreatedAtMs) } : {}),
    ...(options?.shareCode ? { 'x-genx-share-code': options.shareCode } : {}),
  };
}

const partyGetQuerySchema = z.object({ code: z.string().trim().max(32).optional() }).strict();

export const registerWatchDiscoveryRoutes = (
  app: FastifyInstance,
  { watchClient, userClient, accessVerifier }: WatchTogetherClients,
): void => {
  app.get('/v1/watch/lobby', async (request, reply) => {
    if (!watchClient?.get || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requirePublicPostViewer(request, reply, accessVerifier);
    if (!identity) return reply;
    const graph = await resolveWatchGraphContext(userClient, identity.userId, identity.accountType, request.id);
    try {
      const res = await watchClient.get('/v1/watch/lobby', identity.userId, request.id, buildWatchContextHeaders(identity.accountType, graph));
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  app.get('/v1/watch/public', { schema: { querystring: watchPublicQuerySchema } }, async (request, reply) => {
    if (!watchClient?.get || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requirePublicPostViewer(request, reply, accessVerifier);
    if (!identity) return reply;
    const query = watchPublicQuerySchema.parse(request.query);
    const params = new URLSearchParams({ limit: String(query.limit), sort: query.sort });
    if (query.cursor) params.set('cursor', query.cursor);
    if (query.tag) params.set('tag', query.tag);
    if (query.language) params.set('language', query.language);
    if (query.q) params.set('q', query.q);
    const graph = await resolveWatchGraphContext(userClient, identity.userId, identity.accountType, request.id);
    try {
      const res = await watchClient.get(`/v1/watch/public?${params.toString()}`, identity.userId, request.id, buildWatchContextHeaders(identity.accountType, graph));
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  app.get('/v1/watch/youtube/search', { schema: { querystring: watchYoutubeSearchQuerySchema } }, async (request, reply) => {
    if (!watchClient?.get || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const q = watchYoutubeSearchQuerySchema.parse(request.query);
    const params = new URLSearchParams({ q: q.q, limit: String(q.limit) });
    try {
      const res = await watchClient.get(`/v1/watch/youtube/search?${params.toString()}`, identity.userId, request.id);
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  app.get('/v1/watch/parties/:partyId', { schema: { params: watchPartyParamsSchema, querystring: partyGetQuerySchema } }, async (request, reply) => {
    if (!watchClient?.get || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requirePublicPostViewer(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const { code } = partyGetQuerySchema.parse(request.query);
    const graph = await resolveWatchGraphContext(userClient, identity.userId, identity.accountType, request.id);
    try {
      const res = await watchClient.get(
        `/v1/watch/parties/${encodeURIComponent(partyId)}`,
        identity.userId,
        request.id,
        buildWatchContextHeaders(identity.accountType, graph, { shareCode: code }),
      );
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });
};
