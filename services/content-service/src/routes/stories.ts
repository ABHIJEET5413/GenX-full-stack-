import type { FastifyInstance } from 'fastify';
import {
  createHighlightSchema,
  createStorySchema,
  highlightItemActionSchema,
  highlightListQuerySchema,
  storyFeedQuerySchema,
  storyParamsSchema,
  storyPollCreateSchema,
  storyPollVoteSchema,
  storyQuestionAnswerSchema,
  storyQuestionCreateSchema,
  storyReactionSchema,
  storyReplySchema,
  storyViewActionSchema,
} from '@genx/shared-types';
import { IdempotencyConflictError, MediaNotReadyError } from '../repository.js';
import type { StoryDetail, StoryRepository, StoryViewerContext } from '../stories.js';
import { InvalidPollOptionError, StickerNotFoundError, StoryForbiddenError, StoryNotFoundError } from '../story-interactions.js';

type MediaUrlSigner = { createDownload(objectKey: string): string };

const userIdFrom = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const csvHeader = (value: string | string[] | undefined): Set<string> => {
  if (typeof value !== 'string' || !value.trim()) return new Set();
  return new Set(value.split(',').map((item) => item.trim()).filter(Boolean));
};

const viewerContextFrom = (viewerId: string, headers: Record<string, string | string[] | undefined>): StoryViewerContext => ({
  viewerId,
  followingIds: csvHeader(headers['x-genx-following']),
  closeFriendOfIds: csvHeader(headers['x-genx-close-friends']),
  blockedIds: csvHeader(headers['x-genx-blocked']),
});

const presentStory = (story: StoryDetail, signer?: MediaUrlSigner) => ({
  ...story,
  media: story.media.map((m) => ({ ...m, ...(signer ? { url: signer.createDownload(m.objectKey) } : {}) })),
});

export const registerStoryRoutes = (app: FastifyInstance, stories?: StoryRepository, mediaUrls?: MediaUrlSigner): void => {
  const unavailable = (reply: { code: (s: number) => { send: (b: unknown) => unknown } }) =>
    reply.code(503).send({ code: 'STORY_SERVICE_UNAVAILABLE' });

  const handleDomainError = (error: unknown, reply: { code: (s: number) => { send: (b: unknown) => unknown } }) => {
    if (error instanceof MediaNotReadyError) return reply.code(409).send({ code: 'MEDIA_NOT_READY' });
    if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
    if (error instanceof StoryNotFoundError) return reply.code(404).send({ code: 'STORY_NOT_FOUND' });
    if (error instanceof StickerNotFoundError) return reply.code(404).send({ code: 'STICKER_NOT_FOUND' });
    if (error instanceof StoryForbiddenError) return reply.code(403).send({ code: 'STORY_FORBIDDEN' });
    if (error instanceof InvalidPollOptionError) return reply.code(400).send({ code: 'INVALID_POLL_OPTION' });
    if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
    return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
  };

  app.post('/v1/stories', { schema: { body: createStorySchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories) return unavailable(reply);
    try { return reply.code(201).send(await stories.create(authorId, createStorySchema.parse(request.body))); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.get('/v1/stories/feed', { schema: { querystring: storyFeedQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.listFeed) return unavailable(reply);
    const query = storyFeedQuerySchema.parse(request.query);
    try {
      const page = await stories.listFeed(viewerContextFrom(viewerId, request.headers), query.cursor, query.limit);
      return { ...page, items: page.items.map((s) => presentStory(s, mediaUrls)) };
    } catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.get('/v1/stories/:storyId', { schema: { params: storyParamsSchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.getStory) return unavailable(reply);
    const params = storyParamsSchema.parse(request.params);
    try {
      const story = await stories.getStory(params.storyId, viewerContextFrom(viewerId, request.headers));
      if (!story) return reply.code(404).send({ code: 'STORY_NOT_FOUND' });
      return presentStory(story, mediaUrls);
    } catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.post('/v1/stories/:storyId/view', { schema: { params: storyParamsSchema, body: storyViewActionSchema.omit({ storyId: true }) } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.recordView) return unavailable(reply);
    const params = storyParamsSchema.parse(request.params);
    const body = storyViewActionSchema.omit({ storyId: true }).parse(request.body);
    try { return reply.code(200).send(await stories.recordView(params.storyId, viewerId, body.idempotencyKey)); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.get('/v1/stories/:storyId/views', { schema: { params: storyParamsSchema, querystring: storyFeedQuerySchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.listViews) return unavailable(reply);
    const params = storyParamsSchema.parse(request.params);
    const query = storyFeedQuerySchema.parse(request.query);
    try { return await stories.listViews(authorId, params.storyId, query.cursor, query.limit); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.post('/v1/stories/react', { schema: { body: storyReactionSchema } }, async (request, reply) => {
    const userId = userIdFrom(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.react) return unavailable(reply);
    try { await stories.react(userId, storyReactionSchema.parse(request.body)); return reply.code(204).send(); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.post('/v1/stories/reply', { schema: { body: storyReplySchema } }, async (request, reply) => {
    const senderId = userIdFrom(request.headers['x-genx-user-id']);
    if (!senderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.reply) return unavailable(reply);
    try { return reply.code(201).send(await stories.reply(senderId, storyReplySchema.parse(request.body))); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.post('/v1/stories/polls', { schema: { body: storyPollCreateSchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.createPoll) return unavailable(reply);
    try { return reply.code(201).send(await stories.createPoll(authorId, storyPollCreateSchema.parse(request.body))); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.post('/v1/stories/polls/vote', { schema: { body: storyPollVoteSchema } }, async (request, reply) => {
    const userId = userIdFrom(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.votePoll) return unavailable(reply);
    try { return reply.code(200).send(await stories.votePoll(userId, storyPollVoteSchema.parse(request.body))); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.post('/v1/stories/questions', { schema: { body: storyQuestionCreateSchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.createQuestion) return unavailable(reply);
    try { return reply.code(201).send(await stories.createQuestion(authorId, storyQuestionCreateSchema.parse(request.body))); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.post('/v1/stories/questions/answer', { schema: { body: storyQuestionAnswerSchema } }, async (request, reply) => {
    const responderId = userIdFrom(request.headers['x-genx-user-id']);
    if (!responderId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.answerQuestion) return unavailable(reply);
    try { return reply.code(201).send(await stories.answerQuestion(responderId, storyQuestionAnswerSchema.parse(request.body))); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.post('/v1/stories/highlights', { schema: { body: createHighlightSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.createHighlight) return unavailable(reply);
    try { return reply.code(201).send(await stories.createHighlight(ownerId, createHighlightSchema.parse(request.body))); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.get('/v1/stories/highlights', { schema: { querystring: highlightListQuerySchema } }, async (request, reply) => {
    const callerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!callerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.listHighlights) return unavailable(reply);
    const query = highlightListQuerySchema.parse(request.query);
    try { return await stories.listHighlights(query.userId ?? callerId, query.cursor, query.limit); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });

  app.post('/v1/stories/highlights/items', { schema: { body: highlightItemActionSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!stories?.addHighlightItem) return unavailable(reply);
    const body = highlightItemActionSchema.parse(request.body);
    try { await stories.addHighlightItem(ownerId, body.highlightId, body.storyId, body.idempotencyKey); return reply.code(204).send(); }
    catch (error: unknown) { return handleDomainError(error, reply); }
  });
};
