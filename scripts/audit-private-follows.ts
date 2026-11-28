import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

interface AuditRow {
  followerId: string;
  followerUsername: string | null;
  targetId: string;
  targetUsername: string | null;
  profileIsPrivate: boolean;
  trustPrivateAccount: boolean;
  status: string;
  followedAt: Date;
}

function loadEnvFileIfPresent(): void {
  const envPath = path.join(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  const raw = readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

async function main(): Promise<void> {
  loadEnvFileIfPresent();
  const { PrismaClient } = await import('../services/user-service/src/generated/prisma/index.js');
  const prisma = new PrismaClient();

  try {
    const tableCheck = await prisma.$queryRawUnsafe<
      Array<{ userTbl: string | null; privacyTbl: string | null; relTbl: string | null; profileTbl: string | null }>
    >(
      `SELECT
         CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"'
              WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END AS "userTbl",
         CASE WHEN to_regclass('trust."PrivacySettings"') IS NOT NULL THEN 'trust."PrivacySettings"'
              WHEN to_regclass('public."PrivacySettings"') IS NOT NULL THEN 'public."PrivacySettings"' END AS "privacyTbl",
         CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"'
              WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END AS "relTbl",
         CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"'
              WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END AS "profileTbl"`,
    );

    const meta = tableCheck[0];
    if (!meta?.relTbl || !meta?.profileTbl) {
      console.error('[audit-private-follows] Relationship or Profile table not found in current database.');
      process.exitCode = 1;
      return;
    }

    const userSelectFollower = meta.userTbl ? 'uf."username"' : 'NULL::text';
    const userSelectTarget = meta.userTbl ? 'ut."username"' : 'NULL::text';
    const userJoin = meta.userTbl
      ? `LEFT JOIN ${meta.userTbl} uf ON uf."id" = r."sourceUserId"
         LEFT JOIN ${meta.userTbl} ut ON ut."id" = r."targetUserId"`
      : '';
    const privacySelect = meta.privacyTbl ? 'COALESCE(ps."privateAccount", false)' : 'false';
    const privacyJoin = meta.privacyTbl ? `LEFT JOIN ${meta.privacyTbl} ps ON ps."userId" = r."targetUserId"` : '';
    const privacyWhere = meta.privacyTbl
      ? '(COALESCE(p."isPrivate", false) = true OR COALESCE(ps."privateAccount", false) = true)'
      : 'COALESCE(p."isPrivate", false) = true';

    const rows = await prisma.$queryRawUnsafe<AuditRow[]>(
      `SELECT
         r."sourceUserId"::text AS "followerId",
         ${userSelectFollower} AS "followerUsername",
         r."targetUserId"::text AS "targetId",
         ${userSelectTarget} AS "targetUsername",
         COALESCE(p."isPrivate", false) AS "profileIsPrivate",
         ${privacySelect} AS "trustPrivateAccount",
         r."status"::text AS "status",
         r."createdAt" AS "followedAt"
       FROM ${meta.relTbl} r
       LEFT JOIN ${meta.profileTbl} p ON p."userId" = r."targetUserId"
       ${userJoin}
       ${privacyJoin}
       WHERE r."status" = 'FOLLOWING'
         AND ${privacyWhere}
       ORDER BY r."createdAt" DESC`,
    );

    console.log(
      `[audit-private-follows] Found ${rows.length} existing FOLLOWING relationship(s) targeting private accounts (read-only audit; no rows modified).`,
    );
    if (rows.length > 0) {
      console.table(
        rows.map((r) => ({
          follower: r.followerUsername ? `@${r.followerUsername}` : r.followerId,
          followerId: r.followerId,
          target: r.targetUsername ? `@${r.targetUsername}` : r.targetId,
          targetId: r.targetId,
          profileIsPrivate: r.profileIsPrivate,
          trustPrivateAccount: r.trustPrivateAccount,
          createdAt: new Date(r.followedAt).toISOString(),
        })),
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  console.error('[audit-private-follows] failed:', err);
  process.exit(1);
});
