import { randomUUID } from 'node:crypto';
import type { PrismaClient } from './generated/prisma/index.js';
import type { DmReadService } from './dm-read-queries.js';
import type { DmMutationService, SentDmEventPayload } from './dm-service.js';
import { InvalidRecipientError } from './dm-types.js';

export type ShareRecipientRow = {
  id: string;
  username: string;
  name: string;
  avatarObjectKey: string | null;
  avatarUrl: string | null;
  verified: boolean;
  isRecentChat: boolean;
};

type CandidateSql = {
  id: string;
  username: string;
  name: string;
  avatarObjectKey: string | null;
  verified: boolean;
  isRecentChat: boolean;
};

export async function listShareRecipients(
  prisma: PrismaClient,
  reader: DmReadService,
  viewerId: string,
  rawQuery: string,
): Promise<{ items: ShareRecipientRow[] }> {
  const tables = await reader.getTables();
  if (!tables.userTbl) return { items: [] };
  const query = rawQuery.trim().toLowerCase();

  const profJoin = tables.profileTbl ? `LEFT JOIN ${tables.profileTbl} prof ON prof."userId" = u.id` : '';
  const mediaJoin =
    tables.profileTbl && tables.mediaTbl
      ? `LEFT JOIN ${tables.mediaTbl} ma ON ma.id = prof."avatarMediaId" AND ma.status = 'READY'`
      : '';
  const notBlocked = tables.blockTbl
    ? `AND NOT EXISTS (SELECT 1 FROM ${tables.blockTbl} b WHERE (b."sourceUserId" = $1::uuid AND b."targetUserId" = u.id) OR (b."sourceUserId" = u.id AND b."targetUserId" = $1::uuid))`
    : '';

  const recentRows = await prisma
    .$queryRawUnsafe<CandidateSql[]>(
      `SELECT DISTINCT ON (u.id)
         u.id::text AS id,
         u.username,
         COALESCE(${tables.profileTbl ? "NULLIF(TRIM(prof.\"displayName\"), '')," : ''} NULLIF(TRIM(u.name), ''), u.username) AS name,
         ${tables.profileTbl && tables.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
         ${tables.profileTbl ? 'COALESCE(prof."verifiedBadge", false)' : 'false'} AS verified,
         true AS "isRecentChat",
         c."lastMessageAt" AS "sortTs"
       FROM ${tables.memberTbl} me
       JOIN ${tables.convTbl} c ON c.id = me."conversationId" AND c.status IN ('ACTIVE', 'PENDING')
       JOIN ${tables.memberTbl} peer ON peer."conversationId" = c.id AND peer."userId" <> me."userId"
       JOIN ${tables.userTbl} u ON u.id = peer."userId"
       ${profJoin}
       ${mediaJoin}
       WHERE me."userId" = $1::uuid
         AND u."accountType" = 'NORMAL'
         AND u.status <> 'DELETED'
         ${notBlocked}
       ORDER BY u.id, c."lastMessageAt" DESC`,
      viewerId,
    )
    .catch(() => []);

  const recentSorted = [...recentRows]
    .sort((a, b) => {
      const ta = Date.parse(String((a as unknown as { sortTs?: Date }).sortTs ?? ''));
      const tb = Date.parse(String((b as unknown as { sortTs?: Date }).sortTs ?? ''));
      return (Number.isNaN(tb) ? 0 : tb) - (Number.isNaN(ta) ? 0 : ta);
    });

  const graphRows = tables.relTbl
    ? await prisma
        .$queryRawUnsafe<CandidateSql[]>(
          `SELECT DISTINCT
             u.id::text AS id,
             u.username,
             COALESCE(${tables.profileTbl ? "NULLIF(TRIM(prof.\"displayName\"), '')," : ''} NULLIF(TRIM(u.name), ''), u.username) AS name,
             ${tables.profileTbl && tables.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
             ${tables.profileTbl ? 'COALESCE(prof."verifiedBadge", false)' : 'false'} AS verified,
             false AS "isRecentChat"
           FROM ${tables.relTbl} rel
           JOIN ${tables.userTbl} u ON u.id = CASE WHEN rel."sourceUserId" = $1::uuid THEN rel."targetUserId" ELSE rel."sourceUserId" END
           ${profJoin}
           ${mediaJoin}
           WHERE (rel."sourceUserId" = $1::uuid OR rel."targetUserId" = $1::uuid)
             AND rel.status = 'FOLLOWING'
             AND u.id <> $1::uuid
             AND u."accountType" = 'NORMAL'
             AND u.status <> 'DELETED'
             ${notBlocked}
           ORDER BY u.username ASC
           LIMIT 40`,
          viewerId,
        )
        .catch(() => [])
    : [];

  let searchRows: CandidateSql[] = [];
  if (query.length > 0) {
    const like = `%${query}%`;
    searchRows = await prisma
      .$queryRawUnsafe<CandidateSql[]>(
        `SELECT
           u.id::text AS id,
           u.username,
           COALESCE(${tables.profileTbl ? "NULLIF(TRIM(prof.\"displayName\"), '')," : ''} NULLIF(TRIM(u.name), ''), u.username) AS name,
           ${tables.profileTbl && tables.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
           ${tables.profileTbl ? 'COALESCE(prof."verifiedBadge", false)' : 'false'} AS verified,
           false AS "isRecentChat"
         FROM ${tables.userTbl} u
         ${profJoin}
         ${mediaJoin}
         WHERE u.id <> $1::uuid
           AND u."accountType" = 'NORMAL'
           AND u.status <> 'DELETED'
           AND (LOWER(u.username) LIKE $2 OR LOWER(COALESCE(${tables.profileTbl ? 'prof."displayName",' : ''} u.name, '')) LIKE $2)
           ${notBlocked}
         ORDER BY u.username ASC
         LIMIT 30`,
        viewerId,
        like,
      )
      .catch(() => []);
  }

  const seen = new Set<string>();
  const items: ShareRecipientRow[] = [];
  const pushIfMatches = (row: CandidateSql) => {
    if (seen.has(row.id)) return;
    if (query && !row.username.toLowerCase().includes(query) && !row.name.toLowerCase().includes(query)) {
      return;
    }
    seen.add(row.id);
    items.push({
      id: row.id,
      username: row.username,
      name: row.name || row.username,
      avatarObjectKey: row.avatarObjectKey ?? null,
      avatarUrl: null,
      verified: Boolean(row.verified),
      isRecentChat: Boolean(row.isRecentChat),
    });
  };

  for (const r of recentSorted) pushIfMatches(r);
  for (const g of graphRows) pushIfMatches(g);
  for (const s of searchRows) pushIfMatches(s);

  return { items: items.slice(0, 30) };
}

export async function sendPostShareBatch(
  mutations: DmMutationService,
  senderId: string,
  input: { postId: string; recipientIds: string[]; message?: string | undefined },
  onDmSent?: (payload: SentDmEventPayload) => void,
): Promise<{
  ok: true;
  postId: string;
  sentCount: number;
  recipients: Array<{ recipientId: string; conversationId: string }>;
}> {
  const uniqueIds = [...new Set(input.recipientIds.filter((id) => id !== senderId))];
  if (uniqueIds.length === 0) throw new InvalidRecipientError('Choose at least one valid recipient');
  if (uniqueIds.length > 15) throw new InvalidRecipientError('Cannot share to more than 15 recipients at once');

  const cleanNote = input.message?.trim() || undefined;
  const sent: Array<{ recipientId: string; conversationId: string }> = [];
  let firstError: unknown = null;

  for (const recipientId of uniqueIds) {
    try {
      const conv = await mutations.resolveOrCreateDirect(senderId, recipientId);
      const isPending = conv.status === 'PENDING';
      const sharePayload = await mutations.sendMessage(senderId, {
        conversationId: conv.conversationId,
        type: 'POST_SHARE',
        sharedPostId: input.postId,
        ...(isPending && cleanNote ? { text: cleanNote } : {}),
        idempotencyKey: randomUUID(),
      });
      onDmSent?.(sharePayload);

      if (!isPending && cleanNote) {
        const notePayload = await mutations.sendMessage(senderId, {
          conversationId: conv.conversationId,
          type: 'TEXT',
          text: cleanNote,
          idempotencyKey: randomUUID(),
        });
        onDmSent?.(notePayload);
      }
      sent.push({ recipientId, conversationId: conv.conversationId });
    } catch (err) {
      if (firstError === null) firstError = err;
    }
  }

  if (sent.length === 0 && firstError) throw firstError;
  return { ok: true as const, postId: input.postId, sentCount: sent.length, recipients: sent };
}
