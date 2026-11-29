import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
  commentListQuerySchema,
  commentParamsSchema,
  contentListQuerySchema,
  postCreateCommentBodySchema,
  postParamsSchema,
  updatePostSchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { ContentServiceClient } from '../content-client.js';
import type { MessagingServiceClient } from '../messaging-client.js';
import { resolveSignedUrl, signPeerSummary, type MediaUrlSigner } from './dm-sign.js';
import { buildCursorQuery, requireNormalUser, requirePublicPostViewer } from './helpers.js';
import { emitNotificationEvent } from './notifications-gw.js';

type PostCommentsGatewayDeps = {
  contentClient?: ContentServiceClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
  mediaUrlSigner?: MediaUrlSigner | undefined;
};

const UNAVAILABLE = 'CONTENT_SERVICE_UNAVAILABLE';
const isRec = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

const signCommentItem = (raw: unknown, signer?: MediaUrlSigner): unknown => {
  if (!isRec(raw)) return raw;
  const author = raw.author ? signPeerSummary(raw.author, signer) : raw.author;
  const replies = Array.isArray(raw.replies)
    ? raw.replies.map((r) => signCommentItem(r, signer))
    : raw.replies;
  return {
    ...raw,
    ...(author !== undefined ? { author } : {}),
    ...(replies !== undefined ? { replies } : {}),
  };
};

const signCommentPage = (body: unknown, signer?: MediaUrlSigner): unknown => {
  if (!isRec(body) || !Array.isArray(body.items)) return body;
  return { ...body, items: body.items.map((item) => signCommentItem(item, signer)) };
};

const signPostDetail = (body: unknown, signer?: MediaUrlSigner): unknown => {
  if (!isRec(body)) return body;
  const author = body.author ? signPeerSummary(body.author, signer) : body.author;
  const media = Array.isArray(body.media)
    ? body.media.map((m) => {
        if (!isRec(m)) return m;
        const url = resolveSignedUrl(signer, m.objectKey, m.url);
        const { objectKey: _o, ...rest } = m;
        return url ? { ...rest, url } : rest;
      })
    : body.media;
  return { ...body, ...(author !== undefined ? { author } : {}), media };
};

export const emitPostRealtime = async (
  messagingClient: MessagingServiceClient | undefined,
  userId: string,
  requestId: string,
  event: { type: 'comment-new' | 'comment-deleted' | 'comment-like'; postId: string; payload: Record<string, unknown> },
): Promise<void> => {
  if (!messagingClient) return;
  await messagingClient.request('/internal/realtime/post-event', userId, requestId, event).catch(() => undefined);
};

export const registerPostCommentsGatewayRoutes = (
  app: FastifyInstance,
  { contentClient, messagingClient, accessVerifier, mediaUrlSigner }: PostCommentsGatewayDeps,
): void => {
  app.get('/posts/:postId', { schema: { params: postParamsSchema } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const viewer = await requirePublicPostViewer(request, reply, accessVerifier);
    if (!viewer) return reply;
    const { postId } = postParamsSchema.parse(request.params);
    try {
      const headers = viewer.accountType === 'ANONYMOUS' ? { 'x-genx-account-type': 'ANONYMOUS' } : undefined;
      const res = await contentClient.get(`/v2/posts/${encodeURIComponent(postId)}`, viewer.userId, request.id, headers);
      return reply.code(res.status).send(res.status === 200 ? signPostDetail(res.body, mediaUrlSigner) : res.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  });

  const handleUpdatePost = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!contentClient?.patch || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { postId } = postParamsSchema.parse(request.params);
    const body = updatePostSchema.parse(request.body);
    try {
      const res = await contentClient.patch(`/v1/posts/${encodeURIComponent(postId)}`, identity.userId, request.id, body);
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  };
  app.patch('/posts/:postId', { schema: { params: postParamsSchema, body: updatePostSchema } }, handleUpdatePost);
  app.patch('/v1/posts/:postId', { schema: { params: postParamsSchema, body: updatePostSchema } }, handleUpdatePost);

  const handleGetPostComments = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { postId } = postParamsSchema.parse(request.params);
    const query = commentListQuerySchema.parse(request.query);
    const search = new URLSearchParams({ limit: String(query.limit) });
    if (query.cursor) search.set('cursor', query.cursor);
    const parent = query.parentCommentId ?? query.parentId;
    if (parent) search.set('parentCommentId', parent);
    try {
      const res = await contentClient.get(`/v2/posts/${encodeURIComponent(postId)}/comments?${search.toString()}`, identity.userId, request.id);
      return reply.code(res.status).send(res.status === 200 ? signCommentPage(res.body, mediaUrlSigner) : res.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  };
  app.get('/posts/:postId/comments', { schema: { params: postParamsSchema, querystring: commentListQuerySchema } }, handleGetPostComments);

  const handleGetCommentReplies = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { commentId } = commentParamsSchema.parse(request.params);
    const qs = buildCursorQuery(contentListQuerySchema.parse(request.query));
    try {
      const res = await contentClient.get(`/v2/comments/${encodeURIComponent(commentId)}/replies?${qs}`, identity.userId, request.id);
      return reply.code(res.status).send(res.status === 200 ? signCommentPage(res.body, mediaUrlSigner) : res.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  };
  app.get('/comments/:commentId/replies', { schema: { params: commentParamsSchema, querystring: contentListQuerySchema } }, handleGetCommentReplies);
  app.get('/v1/comments/:commentId/replies', { schema: { params: commentParamsSchema, querystring: contentListQuerySchema } }, handleGetCommentReplies);

  const handleCreatePostComment = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { postId } = postParamsSchema.parse(request.params);
    const body = postCreateCommentBodySchema.parse(request.body);
    try {
      const res = await contentClient.request(`/v2/posts/${encodeURIComponent(postId)}/comments`, identity.userId, request.id, body);
      if (res.status >= 200 && res.status < 300 && isRec(res.body)) {
        const signed = signCommentItem(res.body, mediaUrlSigner) as Record<string, unknown>;
        const commentId = typeof signed.id === 'string' ? signed.id : undefined;
        const commentBody = typeof signed.body === 'string' ? signed.body : body.body;
        if (commentId) {
          await Promise.all([
            emitNotificationEvent(messagingClient, identity.userId, request.id, {
              kind: 'COMMENT',
              recipientId: identity.userId,
              actorId: identity.userId,
              postId,
              commentId,
              previewText: commentBody.slice(0, 120),
            }),
            emitPostRealtime(messagingClient, identity.userId, request.id, {
              type: 'comment-new',
              postId,
              payload: { postId, comment: signed, commentCount: signed.commentCount },
            }),
          ]);
        }
        return reply.code(res.status).send(signed);
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  };
  app.post('/posts/:postId/comments', { schema: { params: postParamsSchema, body: postCreateCommentBodySchema } }, handleCreatePostComment);
  app.post('/v1/posts/:postId/comments', { schema: { params: postParamsSchema, body: postCreateCommentBodySchema } }, handleCreatePostComment);

  const handleDeleteComment = async (request: FastifyRequest, reply: FastifyReply) => {
    if (!contentClient?.delete || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { commentId } = commentParamsSchema.parse(request.params);
    try {
      const res = await contentClient.delete(`/v2/comments/${encodeURIComponent(commentId)}`, identity.userId, request.id);
      if (res.status >= 200 && res.status < 300 && isRec(res.body) && typeof res.body.postId === 'string') {
        await Promise.all([
          emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind: 'COMMENT_DELETED',
            recipientId: identity.userId,
            actorId: identity.userId,
            commentId,
            postId: res.body.postId,
          }),
          emitPostRealtime(messagingClient, identity.userId, request.id, {
            type: 'comment-deleted',
            postId: res.body.postId,
            payload: res.body,
          }),
        ]);
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  };
  app.delete('/comments/:commentId', { schema: { params: commentParamsSchema } }, handleDeleteComment);
  app.delete('/v1/comments/:commentId', { schema: { params: commentParamsSchema } }, handleDeleteComment);

  const handleLikeComment = (like: boolean) => async (request: FastifyRequest, reply: FastifyReply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { commentId } = commentParamsSchema.parse(request.params);
    try {
      const res = like
        ? await contentClient.request(`/v2/comments/${encodeURIComponent(commentId)}/like`, identity.userId, request.id, {})
        : contentClient.delete
          ? await contentClient.delete(`/v2/comments/${encodeURIComponent(commentId)}/like`, identity.userId, request.id)
          : await contentClient.request('/v1/comments/unlike', identity.userId, request.id, { commentId, idempotencyKey: crypto.randomUUID() });
      if (res.status >= 200 && res.status < 300 && isRec(res.body)) {
        const postId = typeof res.body.postId === 'string' ? res.body.postId : undefined;
        await Promise.all([
          emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind: like ? 'LIKE_COMMENT' : 'UNLIKE_COMMENT',
            recipientId: identity.userId,
            actorId: identity.userId,
            commentId,
            ...(postId ? { postId } : {}),
          }),
          ...(postId
            ? [
                emitPostRealtime(messagingClient, identity.userId, request.id, {
                  type: 'comment-like',
                  postId,
                  payload: { ...res.body, actorId: identity.userId },
                }),
              ]
            : []),
        ]);
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    }
  };
  app.post('/comments/:commentId/like', { schema: { params: commentParamsSchema } }, handleLikeComment(true));
  app.delete('/comments/:commentId/like', { schema: { params: commentParamsSchema } }, handleLikeComment(false));
  app.post('/v1/comments/:commentId/like', { schema: { params: commentParamsSchema } }, handleLikeComment(true));
  app.delete('/v1/comments/:commentId/like', { schema: { params: commentParamsSchema } }, handleLikeComment(false));
};
