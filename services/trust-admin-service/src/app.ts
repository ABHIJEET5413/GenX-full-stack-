import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  createAppealSchema,
  createSafetyReportSchema,
  dataRightRequestSchema,
  resolveSafetyReportSchema,
  safetyReportParamsSchema,
  trustListQuerySchema,
  updatePrivacySettingsSchema,
} from '@genx/shared-types';
import { createLogger } from '@genx/logger';
import { AgeGateError, type AdminRole } from './policy.js';
import { AdminForbiddenError, ReportNotFoundError, type TrustRepository } from './repository.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const callerRole = (value: string | string[] | undefined): AdminRole =>
  value === 'ADMIN' || value === 'TRUST_REVIEWER' ? value : 'USER';

const mapDomainError = (err: unknown) => {
  if (err instanceof AgeGateError) return { status: 400, code: 'AGE_GATE_BLOCKED', message: err.message };
  if (err instanceof AdminForbiddenError) return { status: 403, code: 'RBAC_FORBIDDEN', message: err.message };
  if (err instanceof ReportNotFoundError) return { status: 404, code: 'REPORT_NOT_FOUND', message: err.message };
  return null;
};

export const buildApp = ({ repository }: { repository: TrustRepository }) => {
  const logger = createLogger({ service: 'trust-admin-service' });
  const app = Fastify({ loggerInstance: logger, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_req, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.post('/v1/trust/reports', { schema: { body: createSafetyReportSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return reply.code(201).send(await repository.createReport(userId, createSafetyReportSchema.parse(request.body)));
  });

  app.post('/v1/trust/appeals', { schema: { body: createAppealSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(201).send(await repository.createAppeal(userId, createAppealSchema.parse(request.body))); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'TRUST_UNAVAILABLE' });
    }
  });

  app.get('/v1/privacy/settings', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return repository.getPrivacy(userId);
  });

  app.get('/v1/privacy/users/:targetUserId/watch-invite-policy', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const targetUserId = (request.params as { targetUserId?: string }).targetUserId;
    if (!targetUserId || !/^[0-9a-f-]{36}$/i.test(targetUserId)) {
      return reply.code(400).send({ code: 'INVALID_USER_ID' });
    }
    try {
      const priv = await repository.getPrivacy(targetUserId);
      return { userId: targetUserId, watchInvitePolicy: priv.watchInvitePolicy, allowStrangerDms: priv.allowStrangerDms };
    } catch {
      return { userId: targetUserId, watchInvitePolicy: 'EVERYONE', allowStrangerDms: true };
    }
  });

  app.post('/v1/privacy/settings', { schema: { body: updatePrivacySettingsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return await repository.updatePrivacy(userId, updatePrivacySettingsSchema.parse(request.body)); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'TRUST_UNAVAILABLE' });
    }
  });

  app.post('/v1/privacy/export', { schema: { body: dataRightRequestSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const body = dataRightRequestSchema.parse(request.body);
    return reply.code(202).send(await repository.requestDataExport(userId, body.idempotencyKey));
  });

  app.post('/v1/privacy/delete-account', { schema: { body: dataRightRequestSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const body = dataRightRequestSchema.parse(request.body);
    return reply.code(202).send(await repository.requestAccountDeletion(userId, body.idempotencyKey));
  });

  app.get('/v1/admin/reports', { schema: { querystring: trustListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const q = trustListQuerySchema.parse(request.query);
    try { return await repository.listReports(callerRole(request.headers['x-genx-role']), q.cursor, q.limit); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'TRUST_UNAVAILABLE' });
    }
  });

  app.post('/v1/admin/reports/:reportId/resolve', { schema: { params: safetyReportParamsSchema, body: resolveSafetyReportSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const p = safetyReportParamsSchema.parse(request.params);
    try {
      return await repository.resolveReport(userId, callerRole(request.headers['x-genx-role']), p.reportId, resolveSafetyReportSchema.parse(request.body));
    } catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'TRUST_UNAVAILABLE' });
    }
  });

  app.get('/v1/admin/audit-logs', { schema: { querystring: trustListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const q = trustListQuerySchema.parse(request.query);
    try { return await repository.listAuditLogs(callerRole(request.headers['x-genx-role']), q.cursor, q.limit); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'TRUST_UNAVAILABLE' });
    }
  });

  return app;
};
