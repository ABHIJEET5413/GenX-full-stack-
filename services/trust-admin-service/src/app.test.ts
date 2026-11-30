import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { AgeGateError, canAdjudicateReport, computePrivacyDefaults } from './policy.js';
import { AdminForbiddenError, type TrustRepository } from './repository.js';

const USER = '11111111-1111-4111-8111-111111111111';
const ADMIN = '22222222-2222-4222-8222-222222222222';
const TARGET = '33333333-3333-4333-8333-333333333333';

describe('trust-admin policy, teen defaults, export/delete sagas & admin RBAC', () => {
  it('enforces age gate (13+), teen defaults (<18), and admin RBAC/ABAC boundaries', () => {
    expect(() => computePrivacyDefaults(12)).toThrow(AgeGateError);
    const teen = computePrivacyDefaults(15, { privateAccount: false, allowStrangerDms: true });
    expect(teen).toEqual({
      isTeen: true,
      privateAccount: true,
      allowStrangerDms: false,
      watchInvitePolicy: 'FOLLOWING',
      personalizedAds: false,
      sensitiveContentFilter: 'STRICT',
    });
    const adult = computePrivacyDefaults(22, { watchInvitePolicy: 'NOBODY' });
    expect(adult.watchInvitePolicy).toBe('NOBODY');

    expect(canAdjudicateReport('USER', USER, TARGET)).toBe(false);
    expect(canAdjudicateReport('ADMIN', ADMIN, ADMIN)).toBe(false);
    expect(canAdjudicateReport('TRUST_REVIEWER', ADMIN, TARGET)).toBe(true);
  });

  it('runs export/delete sagas, report creation, and blocks non-admin adjudication', async () => {
    const repo: TrustRepository = {
      isReady: async () => true,
      createReport: async (userId, input) => ({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', reporterId: userId,
        targetType: input.targetType, targetId: input.targetId, category: input.category,
        details: input.details, status: 'OPEN', reviewerId: null, resolution: null, createdAt: new Date().toISOString(),
      }),
      listReports: async (role) => {
        if (role === 'USER') throw new AdminForbiddenError();
        return { items: [], nextCursor: null };
      },
      resolveReport: async (actorId, role, reportId, input) => {
        if (!canAdjudicateReport(role, actorId, TARGET)) throw new AdminForbiddenError();
        return {
          id: reportId, reporterId: USER, targetType: 'POST', targetId: TARGET, category: 'SPAM',
          details: 'Spam post', status: input.decision, reviewerId: actorId, resolution: input.reason, createdAt: new Date().toISOString(),
        };
      },
      createAppeal: async (userId, input) => ({
        id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', reportId: input.reportId, userId,
        statement: input.statement, status: 'PENDING', createdAt: new Date().toISOString(),
      }),
      updatePrivacy: async (userId, input) => ({ userId, ageYears: input.ageYears, ...computePrivacyDefaults(input.ageYears, input) }),
      getPrivacy: async (userId) => ({ userId, ageYears: 24, isTeen: false, privateAccount: false, allowStrangerDms: true, watchInvitePolicy: 'EVERYONE', personalizedAds: false, sensitiveContentFilter: 'STANDARD' }),
      requestDataExport: async (userId) => ({ id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', userId, kind: 'EXPORT', status: 'COLLECTING', bundleUrl: null, createdAt: new Date().toISOString() }),
      requestAccountDeletion: async (userId) => ({ id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', userId, kind: 'DELETE', status: 'GRACE_PERIOD', bundleUrl: null, createdAt: new Date().toISOString() }),
      listAuditLogs: async (role) => {
        if (role === 'USER') throw new AdminForbiddenError();
        return { items: [], nextCursor: null };
      },
    };

    const app = buildApp({ repository: repo });

    const exp = await app.inject({
      method: 'POST',
      url: '/v1/privacy/export',
      headers: { 'x-genx-user-id': USER },
      payload: { idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000001' },
    });
    expect(exp.statusCode).toBe(202);
    expect(exp.json().status).toBe('COLLECTING');

    const del = await app.inject({
      method: 'POST',
      url: '/v1/privacy/delete-account',
      headers: { 'x-genx-user-id': USER },
      payload: { confirmPhrase: 'DELETE', idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000002' },
    });
    expect(del.statusCode).toBe(202);
    expect(del.json().status).toBe('GRACE_PERIOD');

    const denied = await app.inject({
      method: 'GET',
      url: '/v1/admin/reports?limit=10',
      headers: { 'x-genx-user-id': USER, 'x-genx-role': 'USER' },
    });
    expect(denied.statusCode).toBe(403);

    const resolved = await app.inject({
      method: 'POST',
      url: '/v1/admin/reports/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/resolve',
      headers: { 'x-genx-user-id': ADMIN, 'x-genx-role': 'TRUST_REVIEWER' },
      payload: { decision: 'ACTION_TAKEN', reason: 'Confirmed policy violation', idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000003' },
    });
    expect(resolved.statusCode).toBe(200);
    expect(resolved.json().status).toBe('ACTION_TAKEN');
  });
});
