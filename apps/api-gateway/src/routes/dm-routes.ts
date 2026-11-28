import { randomUUID } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { ZodType } from 'zod';
import { z } from 'zod';
import {
  activityStatusSchema,
  conversationMessagesQuerySchema,
  conversationParamsSchema,
  dmCreateReportSchema,
  dmDirectSendSchema,
  dmIdParamsSchema,
  dmReactBodySchema,
  dmSendMessageBodySchema,
  dmUploadInitSchema,
  gifSearchQuerySchema,
  optionalIdempotencyBodySchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { AuthServiceClient } from '../auth-client.js';
import type { MessagingServiceClient } from '../messaging-client.js';
import {
  signBlockedUsersPayload,
  signConversationDetailPayload,
  signMessageView,
  signSharedMediaPagePayload,
  type MediaUrlSigner,
} from './dm-sign.js';
import { emitNotificationEvent } from './notifications-gw.js';
import { buildCursorQuery, requireNormalUser, type ServiceForwardClient } from './helpers.js';

export type DmGatewayClients = {
  messagingClient?: MessagingServiceClient | undefined;
  userClient?: ServiceForwardClient | undefined;
  contentClient?: ServiceForwardClient | undefined;
  trustClient?: ServiceForwardClient | undefined;
  authClient?: AuthServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
  mediaUrlSigner?: MediaUrlSigner | undefined;
  giphyApiKey?: string | undefined;
};

type GiphyImageVariant = { url?: string; width?: string; height?: string };
type GiphyApiResponse = {
  data?: Array<{
    id?: string;
    title?: string;
    images?: {
      fixed_width_small?: GiphyImageVariant;
      preview_gif?: GiphyImageVariant;
      fixed_height?: GiphyImageVariant;
      original?: GiphyImageVariant;
    };
  }>;
};

const userIdParamsSchema = z.object({ userId: z.string().uuid() }).strict();
const blockedQuerySchema = z.object({ limit: z.coerce.number().int().min(1).max(50).default(20), cursor: z.string().optional() }).strict();

class SlidingRateLimiter {
  private readonly buckets = new Map<string, number[]>();
  constructor(private readonly maxHits: number, private readonly windowMs: number) {}

  consume(key: string): { allowed: boolean; retryAfterSeconds: number } {
    const now = Date.now();
    if (this.buckets.size > 5_000) this.buckets.clear();
    const recent = (this.buckets.get(key) ?? []).filter((ts) => now - ts < this.windowMs);
    if (recent.length >= this.maxHits) {
      const oldest = recent[0] ?? now;
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((this.windowMs - (now - oldest)) / 1_000)) };
    }
    recent.push(now);
    this.buckets.set(key, recent);
    return { allowed: true, retryAfterSeconds: 0 };
  }
}

const mapForward = async (
  reply: FastifyReply,
  request: FastifyRequest,
  downCode: string,
  fn: () => Promise<{ status: number; body: unknown }>,
  transform?: (body: unknown) => unknown,
) => {
  try {
    const result = await fn();
    if (result.status === 204) return reply.code(204).send();
    const payload = result.status >= 200 && result.status < 300 && transform ? transform(result.body) : result.body;
    return reply.code(result.status).send(payload);
  } catch {
    return reply.code(503).send({ code: downCode, requestId: request.id });
  }
};

export const registerDmGatewayRoutes = (app: FastifyInstance, clients: DmGatewayClients): void => {
  const { messagingClient, userClient, contentClient, trustClient, authClient, accessVerifier, mediaUrlSigner, giphyApiKey } = clients;
  const uploadLimiter = new SlidingRateLimiter(20, 60_000);
  const MSG_DOWN = 'MESSAGING_SERVICE_UNAVAILABLE';

  const registerMsgPost = (
    path: string,
    schema: { params?: ZodType; body?: ZodType },
    buildTarget: (req: FastifyRequest) => string,
    transform?: (body: unknown) => unknown,
  ) => {
    app.post(path, { schema }, async (request, reply) => {
      if (!messagingClient || !accessVerifier) return reply.code(503).send({ code: MSG_DOWN, requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      return mapForward(
        reply,
        request,
        MSG_DOWN,
        () => messagingClient.request(buildTarget(request), identity.userId, request.id, request.body ?? {}),
        transform,
      );
    });
  };

  app.get('/v1/conversations/:conversationId', { schema: { params: conversationParamsSchema } }, async (request, reply) => {
    if (!messagingClient?.get || !accessVerifier) return reply.code(503).send({ code: MSG_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { conversationId } = conversationParamsSchema.parse(request.params);
    return mapForward(
      reply,
      request,
      MSG_DOWN,
      () => messagingClient.get!(`/v1/conversations/${encodeURIComponent(conversationId)}`, identity.userId, request.id),
      (body) => signConversationDetailPayload(body, mediaUrlSigner),
    );
  });

  registerMsgPost(
    '/v1/conversations/direct',
    { body: dmDirectSendSchema },
    () => '/v1/conversations/direct',
    (body) => signMessageView(body, mediaUrlSigner),
  );

  registerMsgPost(
    '/v1/conversations/:conversationId/messages',
    { params: conversationParamsSchema, body: dmSendMessageBodySchema },
    (req) => `/v1/conversations/${encodeURIComponent(conversationParamsSchema.parse(req.params).conversationId)}/messages`,
    (body) => signMessageView(body, mediaUrlSigner),
  );

  registerMsgPost(
    '/v1/conversations/:conversationId/read',
    { params: conversationParamsSchema },
    (req) => `/v1/conversations/${encodeURIComponent(conversationParamsSchema.parse(req.params).conversationId)}/read`,
  );

  registerMsgPost(
    '/v1/conversations/:conversationId/unread',
    { params: conversationParamsSchema },
    (req) => `/v1/conversations/${encodeURIComponent(conversationParamsSchema.parse(req.params).conversationId)}/unread`,
  );

  registerMsgPost(
    '/v1/conversations/:conversationId/accept',
    { params: conversationParamsSchema },
    (req) => `/v1/conversations/${encodeURIComponent(conversationParamsSchema.parse(req.params).conversationId)}/accept`,
    (body) => {
      if (typeof body !== 'object' || body === null || !('systemMessage' in body)) return body;
      const obj = body as { accepted?: boolean; systemMessage?: unknown };
      return { ...obj, systemMessage: signMessageView(obj.systemMessage, mediaUrlSigner) };
    },
  );

  app.delete('/v1/conversations/:conversationId', { schema: { params: conversationParamsSchema } }, async (request, reply) => {
    if (!messagingClient?.delete || !accessVerifier) return reply.code(503).send({ code: MSG_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { conversationId } = conversationParamsSchema.parse(request.params);
    return mapForward(reply, request, MSG_DOWN, () =>
      messagingClient.delete!(`/v1/conversations/${encodeURIComponent(conversationId)}`, identity.userId, request.id),
    );
  });

  app.get(
    '/v1/conversations/:conversationId/media',
    { schema: { params: conversationParamsSchema, querystring: conversationMessagesQuerySchema } },
    async (request, reply) => {
      if (!messagingClient?.get || !accessVerifier) return reply.code(503).send({ code: MSG_DOWN, requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const { conversationId } = conversationParamsSchema.parse(request.params);
      const qs = buildCursorQuery(conversationMessagesQuerySchema.parse(request.query));
      return mapForward(
        reply,
        request,
        MSG_DOWN,
        () => messagingClient.get!(`/v1/conversations/${encodeURIComponent(conversationId)}/media?${qs}`, identity.userId, request.id),
        (body) => signSharedMediaPagePayload(body, mediaUrlSigner),
      );
    },
  );

  registerMsgPost(
    '/v1/messages/:id/unsend',
    { params: dmIdParamsSchema },
    (req) => `/v1/messages/${encodeURIComponent(dmIdParamsSchema.parse(req.params).id)}/unsend`,
  );

  registerMsgPost(
    '/v1/messages/:id/react',
    { params: dmIdParamsSchema, body: dmReactBodySchema },
    (req) => `/v1/messages/${encodeURIComponent(dmIdParamsSchema.parse(req.params).id)}/react`,
  );

  app.post('/v1/messages/upload', { schema: { body: dmUploadInitSchema } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: 'CONTENT_SERVICE_UNAVAILABLE', requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const limit = uploadLimiter.consume(identity.userId);
    if (!limit.allowed) {
      reply.header('retry-after', String(limit.retryAfterSeconds));
      return reply.code(429).send({ code: 'RATE_LIMITED', message: 'Too many uploads. Please slow down.', requestId: request.id });
    }
    return mapForward(
      reply,
      request,
      'CONTENT_SERVICE_UNAVAILABLE',
      () => contentClient.request('/v1/media/dm-uploads', identity.userId, request.id, request.body),
      (body) => {
        if (typeof body !== 'object' || body === null) return body;
        const record = body as Record<string, unknown>;
        const downloadUrl = typeof record.objectKey === 'string' && mediaUrlSigner ? mediaUrlSigner.createDownload(record.objectKey) : null;
        return downloadUrl ? { ...record, downloadUrl } : record;
      },
    );
  });

  app.get('/v1/gifs/search', { schema: { querystring: gifSearchQuerySchema } }, async (request, reply) => {
    if (!accessVerifier) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    if (!giphyApiKey) return { items: [], configured: false };
    const { q, limit } = gifSearchQuerySchema.parse(request.query);
    const endpoint = q ? 'search' : 'trending';
    const qs = new URLSearchParams({ api_key: giphyApiKey, limit: String(limit), rating: 'pg-13', ...(q ? { q } : {}) });
    try {
      const response = await fetch(`https://api.giphy.com/v1/gifs/${endpoint}?${qs.toString()}`, { signal: AbortSignal.timeout(4_000) });
      if (!response.ok) return { items: [], configured: true, unavailable: true };
      const data = (await response.json()) as GiphyApiResponse;
      const items = (data.data ?? [])
        .map((gif) => {
          const previewUrl = gif.images?.fixed_width_small?.url ?? gif.images?.preview_gif?.url ?? gif.images?.fixed_height?.url;
          const gifUrl = gif.images?.original?.url ?? gif.images?.fixed_height?.url ?? previewUrl;
          if (!gif.id || !previewUrl || !gifUrl) return null;
          return {
            id: gif.id,
            title: gif.title ?? 'GIF',
            previewUrl,
            gifUrl,
            width: Number(gif.images?.original?.width ?? gif.images?.fixed_height?.width ?? 320) || 320,
            height: Number(gif.images?.original?.height ?? gif.images?.fixed_height?.height ?? 240) || 240,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);
      return { items, configured: true };
    } catch {
      return { items: [], configured: true, unavailable: true };
    }
  });

  app.post(
    '/v1/users/:userId/block',
    { schema: { params: userIdParamsSchema } },
    async (request, reply) => {
      if (!userClient || !accessVerifier) return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const { userId } = userIdParamsSchema.parse(request.params);
      const parsedBody = request.body !== undefined && request.body !== null
        ? optionalIdempotencyBodySchema.parse(request.body)
        : undefined;
      try {
        const res = await userClient.request('/v1/relationships/block', identity.userId, request.id, {
          targetUserId: userId,
          idempotencyKey: parsedBody?.idempotencyKey ?? randomUUID(),
        });
        if (res.status >= 200 && res.status < 300) {
          await emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind: 'BLOCK_CLEANUP',
            recipientId: identity.userId,
            actorId: userId,
          });
        }
        return reply.code(res.status).send(res.body);
      } catch {
        return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
      }
    },
  );

  app.delete('/v1/users/:userId/block', { schema: { params: userIdParamsSchema } }, async (request, reply) => {
    if (!userClient || !accessVerifier) return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { userId } = userIdParamsSchema.parse(request.params);
    return mapForward(reply, request, 'USER_SERVICE_UNAVAILABLE', () =>
      userClient.request('/v1/relationships/unblock', identity.userId, request.id, {
        targetUserId: userId,
        idempotencyKey: randomUUID(),
      }),
    );
  });

  for (const blockedPath of ['/v1/users/blocked', '/v1/relationships/blocked']) {
    app.get(blockedPath, { schema: { querystring: blockedQuerySchema } }, async (request, reply) => {
      if (!userClient?.get || !accessVerifier) return reply.code(503).send({ code: 'USER_SERVICE_UNAVAILABLE', requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const qs = buildCursorQuery(blockedQuerySchema.parse(request.query));
      return mapForward(
        reply,
        request,
        'USER_SERVICE_UNAVAILABLE',
        () => userClient.get!(`/v1/relationships/blocked?${qs}`, identity.userId, request.id),
        (body) => signBlockedUsersPayload(body, mediaUrlSigner),
      );
    });
  }

  app.post('/v1/reports', { schema: { body: dmCreateReportSchema } }, async (request, reply) => {
    if (!trustClient || !accessVerifier) return reply.code(503).send({ code: 'TRUST_ADMIN_SERVICE_UNAVAILABLE', requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = dmCreateReportSchema.parse(request.body);
    const category = input.reason === 'FAKE_ACCOUNT' ? 'IMPERSONATION' : input.reason;
    const baseDetails = input.details && input.details.length >= 5 ? input.details : `DM report (${input.reason})`;
    const suffix = input.conversationId ? ` [conversation:${input.conversationId}]` : '';
    const details = `${baseDetails}${suffix}`.slice(0, 1_000);
    return mapForward(reply, request, 'TRUST_ADMIN_SERVICE_UNAVAILABLE', () =>
      trustClient.request('/v1/trust/reports', identity.userId, request.id, {
        targetType: 'USER',
        targetId: input.targetUserId,
        category,
        details,
        idempotencyKey: input.idempotencyKey ?? randomUUID(),
      }),
    );
  });

  const handleActivityGet = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!authClient || !accessVerifier) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    return mapForward(reply, request, 'AUTH_SERVICE_UNAVAILABLE', async () => {
      const res = authClient.get
        ? await authClient.get('/v1/me/activity-status', identity.userId, request.id)
        : await authClient.forward?.({ method: 'GET', path: '/v1/me/activity-status', requestId: request.id, headers: { 'x-genx-user-id': identity.userId } });
      if (!res) throw new Error('AUTH_UNAVAILABLE');
      return res;
    });
  };
  app.get('/v1/me/activity-status', handleActivityGet);
  app.get('/me/activity-status', handleActivityGet);

  const handleActivityPost = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!authClient || !accessVerifier) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const body = activityStatusSchema.parse(request.body);
    return mapForward(reply, request, 'AUTH_SERVICE_UNAVAILABLE', async () => {
      const res = authClient.authenticatedPost
        ? await authClient.authenticatedPost('/v1/me/activity-status', identity.userId, request.id, body)
        : await authClient.forward?.({ method: 'POST', path: '/v1/me/activity-status', requestId: request.id, body, headers: { 'x-genx-user-id': identity.userId } });
      if (!res) throw new Error('AUTH_UNAVAILABLE');
      return res;
    });
  };
  app.post('/v1/me/activity-status', { schema: { body: activityStatusSchema } }, handleActivityPost);
  app.post('/me/activity-status', { schema: { body: activityStatusSchema } }, handleActivityPost);
};
