import type { PrismaClient } from './generated/prisma/index.js';
import type { DmReadService } from './dm-read-queries.js';

/** Resolves activity visibility and active DM peers for privacy-guarded presence fanout. */
export class DmPresenceHelper {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly reader: DmReadService,
  ) {}

  async touchLastActive(userId: string): Promise<{ showActivityStatus: boolean; lastActiveAt: string }> {
    const tables = await this.reader.getTables();
    const now = new Date();
    if (!tables.userTbl) {
      return { showActivityStatus: true, lastActiveAt: now.toISOString() };
    }
    const rows = await this.prisma.$queryRawUnsafe<Array<{ showActivityStatus: boolean }>>(
      `UPDATE ${tables.userTbl}
       SET "lastActiveAt" = $2
       WHERE id::text = $1
       RETURNING COALESCE("showActivityStatus", true) AS "showActivityStatus"`,
      userId,
      now,
    );
    return {
      showActivityStatus: Boolean(rows[0]?.showActivityStatus ?? true),
      lastActiveAt: now.toISOString(),
    };
  }

  async activeChattedPeerIds(userId: string): Promise<Set<string>> {
    const tables = await this.reader.getTables();
    const blockFilter = tables.blockTbl
      ? `AND NOT EXISTS (
           SELECT 1 FROM ${tables.blockTbl} b
           WHERE (b."sourceUserId"::text = $1 AND b."targetUserId" = peer."userId")
              OR (b."sourceUserId" = peer."userId" AND b."targetUserId"::text = $1)
         )`
      : '';
    const rows = await this.prisma.$queryRawUnsafe<Array<{ peerId: string }>>(
      `SELECT DISTINCT peer."userId"::text AS "peerId"
       FROM ${tables.memberTbl} cm
       JOIN ${tables.convTbl} c ON c.id = cm."conversationId"
       JOIN ${tables.memberTbl} peer ON peer."conversationId" = c.id AND peer."userId"::text <> $1
       WHERE cm."userId"::text = $1
         AND c.status = 'ACTIVE'
         ${blockFilter}`,
      userId,
    );
    return new Set(rows.map((r) => r.peerId));
  }
}
