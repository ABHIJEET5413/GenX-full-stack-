import { randomUUID } from 'node:crypto';
import { buildCursorPage, decodeCursor, type CursorPage } from '@genx/cursor';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import { canAdjudicateReport, computePrivacyDefaults, type AdminRole } from './policy.js';
import {
  AdminForbiddenError,
  ReportNotFoundError,
  type AuditLogView,
  type DataRightSagaView,
  type PrivacySettingsView,
  type SafetyAppealView,
  type SafetyReportView,
  type TrustRepository,
} from './repository.js';

type DateIdCursor = { createdAt: string; id: string };

export class PrismaTrustRepository implements TrustRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  async createReport(
    userId: string,
    input: { targetType: 'USER' | 'POST' | 'COMMENT' | 'MESSAGE' | 'COMMUNITY'; targetId: string; category: string; details: string; idempotencyKey: string },
  ): Promise<SafetyReportView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.trustOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const r = await db.safetyReport.findUniqueOrThrow({ where: { id: prior.resourceId } });
        return { ...r, createdAt: r.createdAt.toISOString() };
      }
      const id = randomUUID();
      const created = await db.safetyReport.create({
        data: { id, reporterId: userId, targetType: input.targetType, targetId: input.targetId, category: input.category, details: input.details },
      });
      await db.trustOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, resourceId: id, action: 'CREATE_REPORT' } });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'trust.report.created.v1',
          payload: { reportId: id, reporterId: userId, targetType: input.targetType, targetId: input.targetId, category: input.category, idempotencyKey: input.idempotencyKey } as Prisma.InputJsonValue,
        },
      });
      return { ...created, createdAt: created.createdAt.toISOString() };
    });
  }

  async listReports(actorRole: AdminRole, cursor: string | undefined, limit: number): Promise<CursorPage<SafetyReportView>> {
    if (actorRole !== 'TRUST_REVIEWER' && actorRole !== 'ADMIN') throw new AdminForbiddenError();
    const key = cursor ? decodeCursor<DateIdCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.safetyReport.findMany({
      where: key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {},
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });
    const page = buildCursorPage(rows, limit, (r) => ({ createdAt: r.createdAt.toISOString(), id: r.id }));
    return { items: page.items.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })), nextCursor: page.nextCursor };
  }

  async resolveReport(
    actorId: string,
    actorRole: AdminRole,
    reportId: string,
    input: { decision: 'ACTION_TAKEN' | 'DISMISSED' | 'ESCALATED'; reason: string; idempotencyKey: string },
  ): Promise<SafetyReportView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const existing = await db.safetyReport.findUnique({ where: { id: reportId } });
      if (!existing) throw new ReportNotFoundError();
      if (!canAdjudicateReport(actorRole, actorId, existing.targetId)) throw new AdminForbiddenError();

      const prior = await db.trustOperation.findUnique({ where: { userId_idempotencyKey: { userId: actorId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const r = await db.safetyReport.findUniqueOrThrow({ where: { id: reportId } });
        return { ...r, createdAt: r.createdAt.toISOString() };
      }

      const updated = await db.safetyReport.update({
        where: { id: reportId },
        data: { status: input.decision, reviewerId: actorId, resolution: input.reason, resolvedAt: new Date() },
      });
      await db.adminAuditLog.create({
        data: { id: randomUUID(), actorId, actorRole, action: `REPORT_${input.decision}`, targetId: reportId, reason: input.reason },
      });
      await db.trustOperation.create({ data: { id: randomUUID(), userId: actorId, idempotencyKey: input.idempotencyKey, resourceId: reportId, action: 'RESOLVE_REPORT' } });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'trust.report.resolved.v1',
          payload: { reportId, reviewerId: actorId, decision: input.decision, idempotencyKey: input.idempotencyKey } as Prisma.InputJsonValue,
        },
      });
      return { ...updated, createdAt: updated.createdAt.toISOString() };
    });
  }

  async createAppeal(userId: string, input: { reportId: string; statement: string; idempotencyKey: string }): Promise<SafetyAppealView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.trustOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const a = await db.safetyAppeal.findUniqueOrThrow({ where: { id: prior.resourceId } });
        return { ...a, createdAt: a.createdAt.toISOString() };
      }
      const report = await db.safetyReport.findUnique({ where: { id: input.reportId } });
      if (!report) throw new ReportNotFoundError();

      const id = randomUUID();
      const appeal = await db.safetyAppeal.create({ data: { id, reportId: input.reportId, userId, statement: input.statement } });
      await db.trustOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, resourceId: id, action: 'CREATE_APPEAL' } });
      return { ...appeal, createdAt: appeal.createdAt.toISOString() };
    });
  }

  async updatePrivacy(
    userId: string,
    input: { ageYears: number; privateAccount?: boolean | undefined; allowStrangerDms?: boolean | undefined; watchInvitePolicy?: 'EVERYONE' | 'FOLLOWING' | 'NOBODY' | undefined; personalizedAds?: boolean | undefined; sensitiveContentFilter?: 'STANDARD' | 'STRICT' | undefined; idempotencyKey: string },
  ): Promise<PrivacySettingsView> {
    const defaults = computePrivacyDefaults(input.ageYears, input);
    const saved = await this.prisma.privacySettings.upsert({
      where: { userId },
      create: { userId, ageYears: input.ageYears, ...defaults },
      update: { ageYears: input.ageYears, ...defaults },
    });
    return {
      userId: saved.userId,
      ageYears: saved.ageYears,
      isTeen: saved.isTeen,
      privateAccount: saved.privateAccount,
      allowStrangerDms: saved.allowStrangerDms,
      watchInvitePolicy: (saved.watchInvitePolicy as 'EVERYONE' | 'FOLLOWING' | 'NOBODY') ?? 'EVERYONE',
      personalizedAds: saved.personalizedAds,
      sensitiveContentFilter: saved.sensitiveContentFilter as 'STANDARD' | 'STRICT',
    };
  }

  async getPrivacy(userId: string): Promise<PrivacySettingsView> {
    const row = await this.prisma.privacySettings.findUnique({ where: { userId } });
    if (!row) {
      return { userId, ageYears: 18, isTeen: false, privateAccount: false, allowStrangerDms: true, watchInvitePolicy: 'EVERYONE', personalizedAds: false, sensitiveContentFilter: 'STANDARD' };
    }
    return {
      userId: row.userId,
      ageYears: row.ageYears,
      isTeen: row.isTeen,
      privateAccount: row.privateAccount,
      allowStrangerDms: row.allowStrangerDms,
      watchInvitePolicy: (row.watchInvitePolicy as 'EVERYONE' | 'FOLLOWING' | 'NOBODY') ?? 'EVERYONE',
      personalizedAds: row.personalizedAds,
      sensitiveContentFilter: row.sensitiveContentFilter as 'STANDARD' | 'STRICT',
    };
  }

  async requestDataExport(userId: string, idempotencyKey: string): Promise<DataRightSagaView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.trustOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey } } });
      if (prior) {
        const s = await db.dataRightSaga.findUniqueOrThrow({ where: { id: prior.resourceId } });
        return { ...s, kind: s.kind as 'EXPORT' | 'DELETE', createdAt: s.createdAt.toISOString() };
      }
      const id = randomUUID();
      const saga = await db.dataRightSaga.create({
        data: { id, userId, kind: 'EXPORT', status: 'COLLECTING', bundleUrl: null },
      });
      await db.trustOperation.create({ data: { id: randomUUID(), userId, idempotencyKey, resourceId: id, action: 'REQUEST_EXPORT' } });
      await db.outboxEvent.create({
        data: { id: randomUUID(), topic: 'privacy.export.requested.v1', payload: { jobId: id, userId, idempotencyKey } as Prisma.InputJsonValue },
      });
      return {
        id: saga.id,
        userId: saga.userId,
        kind: 'EXPORT' as const,
        status: saga.status,
        bundleUrl: saga.bundleUrl,
        createdAt: saga.createdAt.toISOString(),
      };
    });
  }

  async requestAccountDeletion(userId: string, idempotencyKey: string): Promise<DataRightSagaView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.trustOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey } } });
      if (prior) {
        const s = await db.dataRightSaga.findUniqueOrThrow({ where: { id: prior.resourceId } });
        return { ...s, kind: s.kind as 'EXPORT' | 'DELETE', createdAt: s.createdAt.toISOString() };
      }
      const id = randomUUID();
      const saga = await db.dataRightSaga.create({
        data: { id, userId, kind: 'DELETE', status: 'GRACE_PERIOD', scheduledAt: new Date(Date.now() + 14 * 86_400_000) },
      });
      await db.trustOperation.create({ data: { id: randomUUID(), userId, idempotencyKey, resourceId: id, action: 'REQUEST_DELETE' } });
      await db.outboxEvent.create({
        data: { id: randomUUID(), topic: 'privacy.deletion.requested.v1', payload: { jobId: id, userId, idempotencyKey } as Prisma.InputJsonValue },
      });
      return {
        id: saga.id,
        userId: saga.userId,
        kind: 'DELETE' as const,
        status: saga.status,
        bundleUrl: saga.bundleUrl,
        createdAt: saga.createdAt.toISOString(),
      };
    });
  }

  async listAuditLogs(actorRole: AdminRole, cursor: string | undefined, limit: number): Promise<CursorPage<AuditLogView>> {
    if (actorRole !== 'ADMIN' && actorRole !== 'TRUST_REVIEWER') throw new AdminForbiddenError();
    const key = cursor ? decodeCursor<DateIdCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.adminAuditLog.findMany({
      where: key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {},
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });
    const page = buildCursorPage(rows, limit, (r) => ({ createdAt: r.createdAt.toISOString(), id: r.id }));
    return { items: page.items.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })), nextCursor: page.nextCursor };
  }
}
