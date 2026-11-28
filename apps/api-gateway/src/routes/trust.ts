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
import type { MessagingServiceClient } from '../messaging-client.js';
import type { UserServiceClient } from '../user-client.js';
import { emitNotificationEvent } from './notifications-gw.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost, requireNormalUser, type ServiceForwardClient } from './helpers.js';

export type TrustAdminClients = {
  trustClient?: ServiceForwardClient | undefined;
  userClient?: UserServiceClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

export const registerTrustAdminRoutes = (
  app: FastifyInstance,
  { trustClient, userClient, messagingClient, accessVerifier }: TrustAdminClients,
): void => {
  const DOWN = 'TRUST_ADMIN_SERVICE_UNAVAILABLE';

  registerProtectedPost(app, '/v1/trust/reports', createSafetyReportSchema, trustClient, accessVerifier, DOWN);
  registerProtectedPost(app, '/v1/trust/appeals', createAppealSchema, trustClient, accessVerifier, DOWN);

  registerProtectedGet(app, '/v1/privacy/settings', trustClient, accessVerifier, DOWN, () => '/v1/privacy/settings');
  app.post('/v1/privacy/settings', { schema: { body: updatePrivacySettingsSchema } }, async (request, reply) => {
    if (!trustClient || !accessVerifier) return reply.code(503).send({ code: DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const res: ServiceResult = await trustClient.request('/v1/privacy/settings', identity.userId, request.id, request.body);
      if (res.status >= 200 && res.status < 300 && typeof res.body === 'object' && res.body !== null) {
        const updated = res.body as { privateAccount?: boolean };
        if (typeof updated.privateAccount === 'boolean' && userClient) {
          const sync = await userClient.request('/v1/profiles/privacy', identity.userId, request.id, { isPrivate: updated.privateAccount });
          if (sync.status < 200 || sync.status >= 300) {
            return reply.code(503).send({
              code: 'PRIVACY_SYNC_FAILED',
              message: 'Failed to update account privacy status.',
              requestId: request.id,
            });
          }
          if (typeof sync.body === 'object' && sync.body !== null) {
            const auto = (sync.body as { autoAccepted?: Array<{ followRequestId: string; requesterId: string }> }).autoAccepted ?? [];
            if (!updated.privateAccount) {
              await emitNotificationEvent(messagingClient, identity.userId, request.id, {
                kind: 'AUTO_ACCEPT_FOLLOW_REQUESTS',
                recipientId: identity.userId,
              });
            }
            for (const reqItem of auto) {
              await emitNotificationEvent(messagingClient, identity.userId, request.id, {
                kind: 'FOLLOW_REQUEST_ACCEPTED',
                recipientId: reqItem.requesterId,
                actorId: identity.userId,
                followRequestId: reqItem.followRequestId,
              });
            }
          }
        }
      }
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: DOWN, requestId: request.id }); }
  });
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
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const params = safetyReportParamsSchema.parse(request.params);
      try {
        const res: ServiceResult = await trustClient.request(`/v1/admin/reports/${params.reportId}/resolve`, identity.userId, request.id, request.body);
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
