import type { FastifyInstance } from 'fastify';
import {
  postParamsSchema,
  sharePostBodySchema,
  shareRecipientsQuerySchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { ContentServiceClient } from '../content-client.js';
import type { MessagingServiceClient } from '../messaging-client.js';
import { signPeerSummary, type MediaUrlSigner } from './dm-sign.js';
import { requireNormalUser } from './helpers.js';

type ShareGatewayDeps = {
  contentClient?: ContentServiceClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
  mediaUrlSigner?: MediaUrlSigner | undefined;
};

const isRec = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export const registerShareGatewayRoutes = (
  app: FastifyInstance,
  { contentClient, messagingClient, accessVerifier, mediaUrlSigner }: ShareGatewayDeps,
): void => {
  app.get('/share/recipients', { schema: { querystring: shareRecipientsQuerySchema } }, async (request, reply) => {
    if (!messagingClient?.get || !accessVerifier) {
      return reply.code(503).send({ code: 'MESSAGING_SERVICE_UNAVAILABLE', requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { query } = shareRecipientsQuerySchema.parse(request.query);
    try {
      const qs = new URLSearchParams({ query }).toString();
      const res = await messagingClient.get(`/v1/share/recipients?${qs}`, identity.userId, request.id);
      if (res.status === 200 && isRec(res.body) && Array.isArray(res.body.items)) {
        return {
          items: res.body.items.map((item) => signPeerSummary(item, mediaUrlSigner) ?? item),
        };
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: 'MESSAGING_SERVICE_UNAVAILABLE', requestId: request.id });
    }
  });

  app.post(
    '/posts/:postId/share',
    { schema: { params: postParamsSchema, body: sharePostBodySchema } },
    async (request, reply) => {
      if (!contentClient || !messagingClient || !accessVerifier) {
        return reply.code(503).send({ code: 'SERVICE_UNAVAILABLE', requestId: request.id });
      }
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const { postId } = postParamsSchema.parse(request.params);
      const body = sharePostBodySchema.parse(request.body);
      const uniqueRecipients = [...new Set(body.recipientIds.filter((id) => id !== identity.userId))];
      if (uniqueRecipients.length === 0) {
        return reply.code(400).send({ code: 'INVALID_RECIPIENT', message: 'Select at least one recipient.', requestId: request.id });
      }
      if (uniqueRecipients.length > 15) {
        return reply.code(400).send({ code: 'TOO_MANY_RECIPIENTS', message: 'Maximum 15 recipients per share.', requestId: request.id });
      }
      try {
        const msgRes = await messagingClient.request('/v1/share/send', identity.userId, request.id, {
          postId,
          recipientIds: uniqueRecipients,
          ...(body.message?.trim() ? { message: body.message.trim() } : {}),
        });
        if (msgRes.status < 200 || msgRes.status >= 300) {
          return reply.code(msgRes.status).send(msgRes.body);
        }
        const sentCount =
          isRec(msgRes.body) && typeof msgRes.body.sentCount === 'number'
            ? msgRes.body.sentCount
            : uniqueRecipients.length;
        const shareCountRes = await contentClient
          .request(`/internal/posts/${encodeURIComponent(postId)}/share-count`, identity.userId, request.id, {
            recipientCount: Math.max(1, sentCount),
          })
          .catch(() => null);
        const shareCount =
          shareCountRes && shareCountRes.status === 200 && isRec(shareCountRes.body) && typeof shareCountRes.body.shareCount === 'number'
            ? shareCountRes.body.shareCount
            : undefined;
        return reply.code(200).send({
          ...(isRec(msgRes.body) ? msgRes.body : {}),
          ...(shareCount !== undefined ? { shareCount } : {}),
        });
      } catch {
        return reply.code(503).send({ code: 'MESSAGING_SERVICE_UNAVAILABLE', requestId: request.id });
      }
    },
  );
};
