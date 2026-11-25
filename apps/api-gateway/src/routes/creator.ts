import type { FastifyInstance } from 'fastify';
import {
  createSubscriptionSchema,
  createTipSchema,
  creatorHandleParamsSchema,
  recommendQuerySchema,
  upsertBioLinksSchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost, type ServiceForwardClient } from './helpers.js';

export type CreatorRecClients = {
  recommendationClient?: ServiceForwardClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

export const registerCreatorRecommendationRoutes = (
  app: FastifyInstance,
  { recommendationClient, accessVerifier }: CreatorRecClients,
): void => {
  const DOWN = 'RECOMMENDATION_SERVICE_UNAVAILABLE';

  registerProtectedGet(
    app,
    '/v1/recommendations',
    recommendationClient,
    accessVerifier,
    DOWN,
    (req) => {
      const q = recommendQuerySchema.parse(req.query);
      const cursorQs = buildCursorQuery(q);
      return `/v1/recommendations?surface=${encodeURIComponent(q.surface)}&experimentKey=${encodeURIComponent(q.experimentKey)}&${cursorQs.slice(1)}`;
    },
    { querystring: recommendQuerySchema },
  );

  registerProtectedPost(app, '/v1/creator/bio', upsertBioLinksSchema, recommendationClient, accessVerifier, DOWN);
  registerProtectedGet(
    app,
    '/v1/creator/bio/:userId',
    recommendationClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/creator/bio/${creatorHandleParamsSchema.parse(req.params).userId}`,
    { params: creatorHandleParamsSchema },
  );
  registerProtectedGet(app, '/v1/creator/insights', recommendationClient, accessVerifier, DOWN, () => '/v1/creator/insights');
  registerProtectedPost(app, '/v1/creator/subscribe', createSubscriptionSchema, recommendationClient, accessVerifier, DOWN);
  registerProtectedPost(app, '/v1/creator/tips', createTipSchema, recommendationClient, accessVerifier, DOWN);
};
