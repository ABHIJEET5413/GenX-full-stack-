import type { FastifyInstance } from 'fastify';
import {
  createAppealSchema,
  createSafetyReportSchema,
  dataRightRequestSchema,
  resolveSafetyReportSchema,
  safetyReportParamsSchema,
  trustListQuerySchema,
  updatePrivacySettingsSchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { ServiceResult } from '../http-utils.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost, type ServiceForwardClient } from './helpers.js';

export type TrustAdminClients = {
  trustClient?: ServiceForwardClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

export const registerTrustAdminRoutes = (
  app: FastifyInstance,
  { trustClient, accessVerifier }: TrustAdminClients,
): void => {
  const DOWN = 'TRUST_ADMIN_SERVICE_UNAVAILABLE';

  registerProtectedPost(app, '/v1/trust/reports', createSafetyReportSchema, trustClient, accessVerifier, DOWN);
  registerProtectedPost(app, '/v1/trust/appeals', createAppealSchema, trustClient, accessVerifier, DOWN);

  registerProtectedGet(app, '/v1/privacy/settings', trustClient, accessVerifier, DOWN, () => '/v1/privacy/settings');
  registerProtectedPost(app, '/v1/privacy/settings', updatePrivacySettingsSchema, trustClient, accessVerifier, DOWN);
  registerProtectedPost(app, '/v1/privacy/export', dataRightRequestSchema, trustClient, accessVerifier, DOWN);
  registerProtectedPost(app, '/v1/privacy/delete-account', dataRightRequestSchema, trustClient, accessVerifier, DOWN);

  registerProtectedGet(
    app,
    '/v1/admin/reports',
    trustClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/admin/reports${buildCursorQuery(trustListQuerySchema.parse(req.query))}`,
    { querystring: trustListQuerySchema },
  );

  app.post(
    '/v1/admin/reports/:reportId/resolve',
    { schema: { params: safetyReportParamsSchema, body: resolveSafetyReportSchema } },
    async (request, reply) => {
      if (!trustClient || !accessVerifier) return reply.code(503).send({ code: DOWN, requestId: request.id });
      const userId = await accessVerifier.subject(request.headers.authorization);
      if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
      const params = safetyReportParamsSchema.parse(request.params);
      try {
        const res: ServiceResult = await trustClient.request(`/v1/admin/reports/${params.reportId}/resolve`, userId, request.id, request.body);
        return reply.code(res.status).send(res.body);
      } catch { return reply.code(503).send({ code: DOWN, requestId: request.id }); }
    },
  );

  registerProtectedGet(
    app,
    '/v1/admin/audit-logs',
    trustClient,
    accessVerifier,
    DOWN,
    (req) => `/v1/admin/audit-logs${buildCursorQuery(trustListQuerySchema.parse(req.query))}`,
    { querystring: trustListQuerySchema },
  );
};
