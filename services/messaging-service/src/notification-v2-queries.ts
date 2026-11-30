import type { PrismaClient } from './generated/prisma/index.js';
import type { NotificationType, NotificationViewDto } from '@genx/shared-types';

export type NotifTables = {
  notifTbl: string;
  prefTbl: string | null;
  userTbl: string | null;
  profileTbl: string | null;
  relTbl: string | null;
  blockTbl: string | null;
  prefRelTbl: string | null;
  frTbl: string | null;
  postTbl: string | null;
  postMediaTbl: string | null;
  mediaTbl: string | null;
  commentTbl: string | null;
  convTbl: string | null;
};

export type RawNotificationItem = NotificationViewDto & {
  avatarObjectKey?: string | null;
  thumbnailObjectKey?: string | null;
};

let cachedTables: NotifTables | null = null;

export async function resolveNotifTables(prisma: PrismaClient): Promise<NotifTables | null> {
  if (cachedTables) return cachedTables;
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, string | null>>>(
    `SELECT
       COALESCE(CASE WHEN to_regclass('messaging."Notification"') IS NOT NULL THEN 'messaging."Notification"' END,
                CASE WHEN to_regclass('public."Notification"') IS NOT NULL THEN 'public."Notification"' END) AS notif_tbl,
       COALESCE(CASE WHEN to_regclass('messaging."NotificationPreference"') IS NOT NULL THEN 'messaging."NotificationPreference"' END,
                CASE WHEN to_regclass('public."NotificationPreference"') IS NOT NULL THEN 'public."NotificationPreference"' END) AS pref_tbl,
       COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
                CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS user_tbl,
       COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS profile_tbl,
       COALESCE(CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"' END,
                CASE WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END) AS rel_tbl,
       COALESCE(CASE WHEN to_regclass('users."Block"') IS NOT NULL THEN 'users."Block"' END,
                CASE WHEN to_regclass('public."Block"') IS NOT NULL THEN 'public."Block"' END) AS block_tbl,
       COALESCE(CASE WHEN to_regclass('users."RelationshipPreference"') IS NOT NULL THEN 'users."RelationshipPreference"' END,
                CASE WHEN to_regclass('public."RelationshipPreference"') IS NOT NULL THEN 'public."RelationshipPreference"' END) AS pref_rel_tbl,
       COALESCE(CASE WHEN to_regclass('users."FollowRequest"') IS NOT NULL THEN 'users."FollowRequest"' END,
                CASE WHEN to_regclass('public."FollowRequest"') IS NOT NULL THEN 'public."FollowRequest"' END) AS fr_tbl,
       COALESCE(CASE WHEN to_regclass('content."Post"') IS NOT NULL THEN 'content."Post"' END,
                CASE WHEN to_regclass('public."Post"') IS NOT NULL THEN 'public."Post"' END) AS post_tbl,
       COALESCE(CASE WHEN to_regclass('content."PostMedia"') IS NOT NULL THEN 'content."PostMedia"' END,
                CASE WHEN to_regclass('public."PostMedia"') IS NOT NULL THEN 'public."PostMedia"' END) AS pm_tbl,
       COALESCE(CASE WHEN to_regclass('content."MediaAsset"') IS NOT NULL THEN 'content."MediaAsset"' END,
                CASE WHEN to_regclass('public."MediaAsset"') IS NOT NULL THEN 'public."MediaAsset"' END) AS media_tbl,
       COALESCE(CASE WHEN to_regclass('content."Comment"') IS NOT NULL THEN 'content."Comment"' END,
                CASE WHEN to_regclass('public."Comment"') IS NOT NULL THEN 'public."Comment"' END) AS comment_tbl,
       COALESCE(CASE WHEN to_regclass('messaging."DmConversation"') IS NOT NULL THEN 'messaging."DmConversation"' END,
                CASE WHEN to_regclass('public."DmConversation"') IS NOT NULL THEN 'public."DmConversation"' END) AS conv_tbl`,
  );
  const r = rows[0];
  if (!r?.notif_tbl) return null;
  cachedTables = {
    notifTbl: r.notif_tbl,
    prefTbl: r.pref_tbl ?? null,
    userTbl: r.user_tbl ?? null,
    profileTbl: r.profile_tbl ?? null,
    relTbl: r.rel_tbl ?? null,
    blockTbl: r.block_tbl ?? null,
    prefRelTbl: r.pref_rel_tbl ?? null,
    frTbl: r.fr_tbl ?? null,
    postTbl: r.post_tbl ?? null,
    postMediaTbl: r.pm_tbl ?? null,
    mediaTbl: r.media_tbl ?? null,
    commentTbl: r.comment_tbl ?? null,
    convTbl: r.conv_tbl ?? null,
  };
  return cachedTables;
}

const encodeCursor = (ts: Date, id: string): string =>
  Buffer.from(JSON.stringify([ts.toISOString(), id])).toString('base64url');

export const decodeNotifCursor = (cursor: string): { ts: Date; id: string } | null => {
  try {
    const raw = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[];
    if (!Array.isArray(raw) || typeof raw[0] !== 'string' || typeof raw[1] !== 'string') return null;
    const ts = new Date(raw[0]);
    if (Number.isNaN(ts.valueOf())) return null;
    return { ts, id: raw[1] };
  } catch {
    return null;
  }
};

const visibilityFilters = (t: NotifTables, userParam = '$1'): string => {
  const parts: string[] = [
    `(n.type <> 'CALL' OR (n.metadata->>'status') = 'MISSED')`,
    `n."latestEventAt" >= NOW() - INTERVAL '90 days'`,
  ];
  if (t.blockTbl) {
    parts.push(
      `NOT EXISTS (SELECT 1 FROM ${t.blockTbl} b WHERE (b."sourceUserId" = ${userParam}::uuid AND b."targetUserId" = n."actorId") OR (b."sourceUserId" = n."actorId" AND b."targetUserId" = ${userParam}::uuid))`,
    );
  }
  if (t.prefRelTbl) {
    parts.push(
      `NOT EXISTS (SELECT 1 FROM ${t.prefRelTbl} rp WHERE rp."sourceUserId" = ${userParam}::uuid AND rp."targetUserId" = n."actorId" AND rp.preference = 'MUTE')`,
    );
  }
  return parts.join(' AND ');
};

const normalizeType = (rawType: string): NotificationType => {
  if (rawType === 'MESSAGE_RECEIVED') return 'MESSAGE';
  if (rawType === 'CALL') return 'MISSED_CALL';
  return rawType as NotificationType;
};

export async function fetchUnreadSummary(
  prisma: PrismaClient,
  t: NotifTables,
  userId: string,
): Promise<{ unreadCount: number; pendingFollowRequestsCount: number }> {
  const filter = visibilityFilters(t, '$1');
  const countRows = await prisma.$queryRawUnsafe<Array<{ unread: number }>>(
    `SELECT COUNT(*)::int AS unread FROM ${t.notifTbl} n WHERE n."recipientId" = $1::uuid AND n."readAt" IS NULL AND ${filter}`,
    userId,
  );
  let pendingFollowRequestsCount = 0;
  if (t.frTbl) {
    const frRows = await prisma.$queryRawUnsafe<Array<{ cnt: number }>>(
      `SELECT COUNT(*)::int AS cnt FROM ${t.frTbl} fr WHERE fr."targetId" = $1::uuid AND fr.status = 'PENDING'`,
      userId,
    );
    pendingFollowRequestsCount = Number(frRows[0]?.cnt ?? 0);
  } else if (t.relTbl) {
    const relRows = await prisma.$queryRawUnsafe<Array<{ cnt: number }>>(
      `SELECT COUNT(*)::int AS cnt FROM ${t.relTbl} r WHERE r."targetUserId" = $1::uuid AND r.status = 'PENDING'`,
      userId,
    );
    pendingFollowRequestsCount = Number(relRows[0]?.cnt ?? 0);
  }
  return {
    unreadCount: Number(countRows[0]?.unread ?? 0),
    pendingFollowRequestsCount,
  };
}

export async function fetchNotificationsPage(
  prisma: PrismaClient,
  t: NotifTables,
  userId: string,
  cursor: string | undefined,
  limit: number,
  notificationId?: string,
): Promise<{ items: RawNotificationItem[]; nextCursor?: string }> {
  const decoded = cursor ? decodeNotifCursor(cursor) : null;
  const filter = visibilityFilters(t, '$1');
  const extraConds: string[] = [];
  const params: unknown[] = [userId, limit + 1];
  if (notificationId) {
    params.push(notificationId);
    extraConds.push(`n.id::text = $${params.length}`);
  } else if (decoded) {
    params.push(decoded.ts, decoded.id);
    extraConds.push(`(n."latestEventAt" < $${params.length - 1} OR (n."latestEventAt" = $${params.length - 1} AND n.id::text < $${params.length}))`);
  }

  const userJoin = t.userTbl ? `LEFT JOIN ${t.userTbl} u ON u.id = n."actorId"` : '';
  const profJoin = t.profileTbl ? `LEFT JOIN ${t.profileTbl} prof ON prof."userId" = n."actorId"` : '';
  const avaJoin = t.profileTbl && t.mediaTbl ? `LEFT JOIN ${t.mediaTbl} ava ON ava.id = prof."avatarMediaId" AND ava.status = 'READY'` : '';
  const postJoin = t.postTbl ? `LEFT JOIN ${t.postTbl} p ON p.id = n."targetPostId"` : '';
  const pmJoin = t.postMediaTbl ? `LEFT JOIN LATERAL (SELECT "mediaId" FROM ${t.postMediaTbl} WHERE "postId" = n."targetPostId" ORDER BY ordinal ASC LIMIT 1) pm ON n."targetPostId" IS NOT NULL` : '';
  const thumbJoin = t.postMediaTbl && t.mediaTbl ? `LEFT JOIN ${t.mediaTbl} tma ON tma.id = pm."mediaId" AND tma.status = 'READY'` : '';
  const relJoin = t.relTbl ? `LEFT JOIN ${t.relTbl} rel ON rel."sourceUserId" = $1::uuid AND rel."targetUserId" = n."actorId"` : '';
  const relInJoin = t.relTbl ? `LEFT JOIN ${t.relTbl} rel_in ON rel_in."sourceUserId" = n."actorId" AND rel_in."targetUserId" = $1::uuid AND rel_in.status = 'FOLLOWING'` : '';
  const frOutJoin = t.frTbl ? `LEFT JOIN ${t.frTbl} fr_out ON fr_out."requesterId" = $1::uuid AND fr_out."targetId" = n."actorId" AND fr_out.status = 'PENDING'` : '';

  type SqlRow = {
    id: string;
    type: string;
    conversationId: string | null;
    actorId: string;
    count: number;
    targetType: string | null;
    targetPostId: string | null;
    targetCommentId: string | null;
    previewText: string | null;
    followRequestId: string | null;
    metadata: Record<string, unknown> | null;
    latestEventAt: Date;
    readAt: Date | null;
    actorUsername: string | null;
    actorName: string | null;
    avatarObjectKey: string | null;
    thumbObjectKey: string | null;
    postKind: string | null;
    relStatus: string | null;
    followsMeStatus: string | null;
    hasPendingReq: boolean | null;
    actorIsPrivate: boolean | null;
  };

  const rows = await prisma.$queryRawUnsafe<SqlRow[]>(
    `SELECT n.id::text AS id,
            n.type,
            n."conversationId"::text AS "conversationId",
            n."actorId"::text AS "actorId",
            n.count,
            n."targetType",
            n."targetPostId"::text AS "targetPostId",
            n."targetCommentId"::text AS "targetCommentId",
            n."previewText",
            n."followRequestId"::text AS "followRequestId",
            n.metadata,
            n."latestEventAt",
            n."readAt",
            ${t.userTbl ? 'u.username' : 'NULL::text'} AS "actorUsername",
            ${t.profileTbl ? 'COALESCE(NULLIF(prof."displayName", \'\'), ' + (t.userTbl ? 'COALESCE(u.name, u.username)' : '\'User\'') + ')' : (t.userTbl ? 'COALESCE(u.name, u.username)' : '\'User\'')} AS "actorName",
            ${t.profileTbl && t.mediaTbl ? 'ava."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
            ${t.postMediaTbl && t.mediaTbl ? 'tma."objectKey"' : 'NULL::text'} AS "thumbObjectKey",
            ${t.postTbl ? 'p.kind' : 'NULL::text'} AS "postKind",
            ${t.relTbl ? 'rel.status' : 'NULL::text'} AS "relStatus",
            ${t.relTbl ? 'rel_in.status' : 'NULL::text'} AS "followsMeStatus",
            ${t.frTbl ? '(fr_out.id IS NOT NULL)' : 'false'} AS "hasPendingReq",
            ${t.profileTbl ? 'COALESCE(prof."isPrivate", false)' : 'false'} AS "actorIsPrivate"
     FROM ${t.notifTbl} n
     ${userJoin}
     ${profJoin}
     ${avaJoin}
     ${postJoin}
     ${pmJoin}
     ${thumbJoin}
     ${relJoin}
     ${relInJoin}
     ${frOutJoin}
     WHERE n."recipientId" = $1::uuid AND ${filter}
     ${extraConds.length ? `AND ${extraConds.join(' AND ')}` : ''}
     ORDER BY n."latestEventAt" DESC, n.id DESC
     LIMIT $2`,
    ...params,
  );

  const pageRows = rows.slice(0, limit);
  const items: RawNotificationItem[] = pageRows.map((row) => {
    const type = normalizeType(row.type);
    const meta = row.metadata && typeof row.metadata === 'object' ? row.metadata : null;
    const convId = row.conversationId ?? (typeof meta?.conversationId === 'string' && meta.conversationId ? meta.conversationId : null);
    const targetKind =
      row.targetType === 'WATCH_PARTY' || type === 'WATCH_INVITE'
        ? 'WATCH_PARTY'
        : row.targetType === 'REEL' || row.postKind === 'REEL'
          ? 'REEL'
          : row.targetType === 'COMMENT'
            ? 'COMMENT'
            : row.targetType === 'POST'
              ? 'POST'
              : row.targetType === 'CALL' || type === 'MISSED_CALL'
                ? 'CALL'
                : row.targetType === 'CONVERSATION' || type === 'MESSAGE'
                  ? 'CONVERSATION'
                  : row.targetType === 'SYSTEM' || type === 'SYSTEM'
                    ? 'SYSTEM'
                    : 'USER';
    const targetId =
      targetKind === 'WATCH_PARTY'
        ? (typeof meta?.partyId === 'string' && meta.partyId ? meta.partyId : row.id)
        : targetKind === 'POST' || targetKind === 'REEL'
          ? (row.targetPostId ?? row.id)
          : targetKind === 'COMMENT'
            ? (row.targetPostId ?? row.targetCommentId ?? row.id)
            : targetKind === 'CONVERSATION' || targetKind === 'CALL'
              ? (convId ?? row.actorId)
              : targetKind === 'USER'
                ? row.actorId
                : row.id;

    const actorName = row.actorName ?? (typeof meta?.callerName === 'string' ? meta.callerName : null) ?? row.actorUsername ?? 'User';
    const actorUsername = row.actorUsername ?? (typeof meta?.callerUsername === 'string' ? meta.callerUsername : null) ?? 'user';

    return {
      id: row.id,
      type,
      createdAt: new Date(row.latestEventAt).toISOString(),
      readAt: row.readAt ? new Date(row.readAt).toISOString() : null,
      isRead: Boolean(row.readAt),
      count: Number(row.count ?? 1),
      otherActorsCount: Math.max(0, Number(row.count ?? 1) - 1),
      previewText: row.previewText ?? null,
      actor: {
        id: row.actorId,
        username: actorUsername,
        name: actorName,
        avatarUrl: null,
      },
      target: {
        kind: targetKind,
        id: targetId,
        thumbnailUrl: null,
        commentId: row.targetCommentId ?? null,
        conversationId: convId,
        mode: meta?.mode === 'VIDEO' || meta?.mode === 'AUDIO' ? meta.mode : null,
      },
      followState: row.relStatus === 'FOLLOWING' ? 'FOLLOWING' : (row.hasPendingReq || row.relStatus === 'PENDING') ? 'PENDING' : 'NONE',
      followsMe: row.followsMeStatus === 'FOLLOWING',
      targetIsPrivate: Boolean(row.actorIsPrivate),
      followRequestId: row.followRequestId ?? null,
      ...(meta ? { metadata: meta } : {}),
      ...(row.avatarObjectKey ? { avatarObjectKey: row.avatarObjectKey } : {}),
      ...(row.thumbObjectKey ? { thumbnailObjectKey: row.thumbObjectKey } : {}),
    };
  });

  const last = pageRows.at(-1);
  return {
    items,
    ...(!notificationId && rows.length > limit && last ? { nextCursor: encodeCursor(new Date(last.latestEventAt), last.id) } : {}),
  };
}
