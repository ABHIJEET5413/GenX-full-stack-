import type { PrismaClient } from './generated/prisma/index.js';
import { AnonymousForbiddenError, ViewerNotFoundError } from './location-nearby.js';

export type ActivityStatusResult = {
  showActivityStatus: boolean;
  lastActiveAt: string | null;
};

/** Reads and updates whether an authenticated normal user shares online/last-active status. */
export class ActivityStatusService {
  private userTbl: string | null = null;

  constructor(private readonly prisma: PrismaClient) {}

  private async resolveUserTbl(): Promise<string> {
    if (this.userTbl) return this.userTbl;
    const rows = await this.prisma.$queryRawUnsafe<Array<{ tbl: string | null }>>(
      `SELECT COALESCE(
         CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
         CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END
       ) AS tbl`,
    );
    const tbl = rows[0]?.tbl;
    if (!tbl) throw new Error('AUTH_USER_TABLE_UNAVAILABLE');
    this.userTbl = tbl;
    return tbl;
  }

  private async ensureNormalUser(userId: string): Promise<void> {
    const tbl = await this.resolveUserTbl();
    const rows = await this.prisma.$queryRawUnsafe<Array<{ accountType: string }>>(
      `SELECT "accountType"::text AS "accountType" FROM ${tbl} WHERE id::text = $1`,
      userId,
    );
    const row = rows[0];
    if (!row) throw new ViewerNotFoundError();
    if (row.accountType === 'ANONYMOUS') {
      throw new AnonymousForbiddenError('Complete your account to send messages');
    }
  }

  async getStatus(userId: string): Promise<ActivityStatusResult> {
    await this.ensureNormalUser(userId);
    const tbl = await this.resolveUserTbl();
    const rows = await this.prisma.$queryRawUnsafe<Array<{ showActivityStatus: boolean; lastActiveAt: Date | null }>>(
      `SELECT "showActivityStatus", "lastActiveAt" FROM ${tbl} WHERE id::text = $1`,
      userId,
    );
    const row = rows[0];
    if (!row) throw new ViewerNotFoundError();
    return {
      showActivityStatus: Boolean(row.showActivityStatus),
      lastActiveAt: row.lastActiveAt ? new Date(row.lastActiveAt).toISOString() : null,
    };
  }

  async updateStatus(userId: string, showActivityStatus: boolean): Promise<ActivityStatusResult> {
    await this.ensureNormalUser(userId);
    const tbl = await this.resolveUserTbl();
    await this.prisma.$executeRawUnsafe(
      `UPDATE ${tbl} SET "showActivityStatus" = $2 WHERE id::text = $1`,
      userId,
      showActivityStatus,
    );
    return this.getStatus(userId);
  }
}
