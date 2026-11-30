import type { CursorPage } from '@genx/cursor';
import type { AdminRole, WatchInvitePolicyValue } from './policy.js';

export type SafetyReportView = {
  id: string;
  reporterId: string;
  targetType: string;
  targetId: string;
  category: string;
  details: string;
  status: string;
  reviewerId: string | null;
  resolution: string | null;
  createdAt: string;
};

export type SafetyAppealView = {
  id: string;
  reportId: string;
  userId: string;
  statement: string;
  status: string;
  createdAt: string;
};

export type PrivacySettingsView = {
  userId: string;
  ageYears: number;
  isTeen: boolean;
  privateAccount: boolean;
  allowStrangerDms: boolean;
  watchInvitePolicy: WatchInvitePolicyValue;
  personalizedAds: boolean;
  sensitiveContentFilter: 'STANDARD' | 'STRICT';
};

export type DataRightSagaView = {
  id: string;
  userId: string;
  kind: 'EXPORT' | 'DELETE';
  status: string;
  bundleUrl: string | null;
  createdAt: string;
};

export type AuditLogView = {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  targetId: string;
  reason: string;
  createdAt: string;
};

export class ReportNotFoundError extends Error {
  constructor() { super('Safety report not found'); this.name = 'ReportNotFoundError'; }
}

export class AdminForbiddenError extends Error {
  constructor(message = 'RBAC/ABAC denies this administrative action') { super(message); this.name = 'AdminForbiddenError'; }
}

export type TrustRepository = {
  isReady(): Promise<boolean>;
  createReport(userId: string, input: { targetType: 'USER' | 'POST' | 'COMMENT' | 'MESSAGE' | 'COMMUNITY'; targetId: string; category: string; details: string; idempotencyKey: string }): Promise<SafetyReportView>;
  listReports(actorRole: AdminRole, cursor: string | undefined, limit: number): Promise<CursorPage<SafetyReportView>>;
  resolveReport(actorId: string, actorRole: AdminRole, reportId: string, input: { decision: 'ACTION_TAKEN' | 'DISMISSED' | 'ESCALATED'; reason: string; idempotencyKey: string }): Promise<SafetyReportView>;
  createAppeal(userId: string, input: { reportId: string; statement: string; idempotencyKey: string }): Promise<SafetyAppealView>;
  updatePrivacy(userId: string, input: { ageYears: number; privateAccount?: boolean | undefined; allowStrangerDms?: boolean | undefined; watchInvitePolicy?: WatchInvitePolicyValue | undefined; personalizedAds?: boolean | undefined; sensitiveContentFilter?: 'STANDARD' | 'STRICT' | undefined; idempotencyKey: string }): Promise<PrivacySettingsView>;
  getPrivacy(userId: string): Promise<PrivacySettingsView>;
  requestDataExport(userId: string, idempotencyKey: string): Promise<DataRightSagaView>;
  requestAccountDeletion(userId: string, idempotencyKey: string): Promise<DataRightSagaView>;
  listAuditLogs(actorRole: AdminRole, cursor: string | undefined, limit: number): Promise<CursorPage<AuditLogView>>;
};
