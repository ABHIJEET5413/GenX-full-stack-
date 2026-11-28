import type { PrismaClient } from './generated/prisma/index.js';
import { resolveDmTables, type DmTableRefs } from './dm-tables.js';
import { formatInboxPreview, normalizeMessageType, parseMediaArray } from './dm-preview.js';
import {
  BlockedInteractionError,
  type DmConversationDetail,
  type DmConversationListItem,
  type DmFolder,
  type DmFolderPage,
  type DmMediaAttachment,
  type DmMemberRole,
  type DmMessageView,
  type DmPeerSummary,
  type DmSharedMediaEntry,
  type DmSharedPostPreview,
} from './dm-types.js';
import type { PresenceStore } from './presence.js';
import { ConversationAccessError, InvalidCursorError } from './repository.js';

const encodeCursor = (timestamp: Date, id: string): string =>
  Buffer.from(JSON.stringify([timestamp.toISOString(), id])).toString('base64url');

const decodeCursor = (cursor: string): { timestamp: Date; id: string } => {
  try {
    const [ts, id] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[];
    if (typeof ts !== 'string' || typeof id !== 'string') throw new Error();
    const timestamp = new Date(ts);
    if (Number.isNaN(timestamp.valueOf())) throw new Error();
    return { timestamp, id };
  } catch {
    throw new InvalidCursorError();
  }
};

export class DmReadService {
  private tablesPromise: Promise<DmTableRefs> | null = null;

  constructor(
    private readonly prisma: PrismaClient,
    private readonly presenceStore?: PresenceStore,
  ) {}

  getTables(): Promise<DmTableRefs> {
    if (!this.tablesPromise) {
      this.tablesPromise = resolveDmTables(this.prisma).catch((err) => {
        this.tablesPromise = null;
        throw err;
      });
    }
    return this.tablesPromise;
  }

  async isBlockedPair(tables: DmTableRefs, userA: string, userB: string): Promise<boolean> {
    if (!tables.blockTbl || userA === userB) return false;
    const rows = await this.prisma.$queryRawUnsafe<Array<{ blocked: number }>>(
      `SELECT 1 AS blocked FROM ${tables.blockTbl}
       WHERE ("sourceUserId"::text = $1 AND "targetUserId"::text = $2)
          OR ("sourceUserId"::text = $2 AND "targetUserId"::text = $1)
       LIMIT 1`,
      userA,
      userB,
    );
    return rows.length > 0;
  }

  private async hydratePeers(
    tables: DmTableRefs,
    viewerId: string,
    peerIds: string[],
    allowActivityIds: Set<string>,
  ): Promise<Map<string, DmPeerSummary>> {
    const unique = [...new Set(peerIds.filter(Boolean))];
    const map = new Map<string, DmPeerSummary>();
    if (unique.length === 0 || !tables.userTbl) return map;

    const profJoin = tables.profileTbl ? `LEFT JOIN ${tables.profileTbl} prof ON prof."userId" = u.id` : '';
    const mediaJoin =
      tables.profileTbl && tables.mediaTbl
        ? `LEFT JOIN ${tables.mediaTbl} ma ON ma.id = prof."avatarMediaId" AND ma.status = 'READY'`
        : '';

    type PeerSql = {
      id: string;
      username: string;
      name: string | null;
      avatarObjectKey: string | null;
      verifiedBadge: boolean;
      showActivityStatus: boolean;
      lastActiveAt: Date | null;
    };
    const rows = await this.prisma.$queryRawUnsafe<PeerSql[]>(
      `SELECT
         u.id::text AS id,
         u.username,
         COALESCE(${tables.profileTbl ? "NULLIF(TRIM(prof.\"displayName\"), '')," : ''} NULLIF(TRIM(u.name), ''), u.username) AS name,
         ${tables.profileTbl && tables.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
         ${tables.profileTbl ? 'COALESCE(prof."verifiedBadge", false)' : 'false'} AS "verifiedBadge",
         COALESCE(u."showActivityStatus", true) AS "showActivityStatus",
         u."lastActiveAt" AS "lastActiveAt"
       FROM ${tables.userTbl} u
       ${profJoin}
       ${mediaJoin}
       WHERE u.id::text = ANY($1::text[])`,
      unique,
    );

    const presenceIds = rows
      .filter((r) => r.showActivityStatus && allowActivityIds.has(r.id))
      .map((r) => r.id);
    const livePresence =
      this.presenceStore && presenceIds.length > 0
        ? await this.presenceStore.getStatuses(viewerId, presenceIds).catch(() => [])
        : [];
    const liveSet = new Set(livePresence.filter((p) => p.status === 'ONLINE').map((p) => p.userId));

    for (const row of rows) {
      const canShowActivity = Boolean(row.showActivityStatus) && allowActivityIds.has(row.id);
      const recentActive =
        canShowActivity && row.lastActiveAt && Date.now() - new Date(row.lastActiveAt).valueOf() <= 120_000;
      const online = canShowActivity && (liveSet.has(row.id) || Boolean(recentActive));
      map.set(row.id, {
        id: row.id,
        username: row.username,
        name: row.name ?? row.username,
        avatarObjectKey: row.avatarObjectKey ?? null,
        avatarUrl: null,
        verifiedBadge: Boolean(row.verifiedBadge),
        showActivityStatus: Boolean(row.showActivityStatus),
        online,
        lastActiveAt: canShowActivity && row.lastActiveAt ? new Date(row.lastActiveAt).toISOString() : null,
      });
    }
    return map;
  }

  private async hydrateSharedPosts(
    tables: DmTableRefs,
    postIds: string[],
    viewerId: string,
  ): Promise<Map<string, DmSharedPostPreview>> {
    const unique = [...new Set(postIds.filter(Boolean))];
    const out = new Map<string, DmSharedPostPreview>();
    if (unique.length === 0 || !tables.postTbl || !tables.userTbl) return out;

    const profJoin = tables.profileTbl ? `LEFT JOIN ${tables.profileTbl} prof ON prof."userId" = p."authorId"` : '';
    const blockCond = tables.blockTbl
      ? `AND NOT EXISTS (SELECT 1 FROM ${tables.blockTbl} b WHERE (b."sourceUserId"::text = $2 AND b."targetUserId" = p."authorId") OR (b."sourceUserId" = p."authorId" AND b."targetUserId"::text = $2))`
      : '';
    const mediaExpr =
      tables.postMediaTbl && tables.mediaTbl
        ? `(SELECT jsonb_build_object('objectKey', ma."objectKey", 'contentType', ma."contentType")
            FROM ${tables.postMediaTbl} pm
            JOIN ${tables.mediaTbl} ma ON ma.id = pm."mediaId"
            WHERE pm."postId" = p.id AND ma.status = 'READY'
            ORDER BY pm.ordinal ASC LIMIT 1)`
        : 'NULL::jsonb';

    type PostRow = {
      id: string;
      kind: string;
      caption: string | null;
      authorId: string;
      authorUsername: string;
      authorName: string | null;
      isPrivate: boolean;
      viewerFollowsAuthor: boolean;
      firstMedia: { objectKey?: string; contentType?: string } | null;
    };
    const followsExpr = tables.relTbl
      ? `EXISTS (SELECT 1 FROM ${tables.relTbl} rel WHERE rel."sourceUserId"::text = $2 AND rel."targetUserId" = p."authorId" AND rel.status = 'FOLLOWING')`
      : 'false';
    const rows = await this.prisma.$queryRawUnsafe<PostRow[]>(
      `SELECT
         p.id::text AS id,
         p.kind,
         p.caption,
         p."authorId"::text AS "authorId",
         u.username AS "authorUsername",
         COALESCE(${tables.profileTbl ? "NULLIF(TRIM(prof.\"displayName\"), '')," : ''} NULLIF(TRIM(u.name), ''), u.username) AS "authorName",
         ${tables.profileTbl ? 'COALESCE(prof."isPrivate", false)' : 'false'} AS "isPrivate",
         ${followsExpr} AS "viewerFollowsAuthor",
         ${mediaExpr} AS "firstMedia"
       FROM ${tables.postTbl} p
       JOIN ${tables.userTbl} u ON u.id = p."authorId" AND u."accountType" = 'NORMAL'
       ${profJoin}
       WHERE p.id::text = ANY($1::text[])
         AND p.status = 'PUBLISHED'
         ${blockCond}`,
      unique,
      viewerId,
    );
    for (const r of rows) {
      const restricted = Boolean(r.isPrivate) && r.authorId !== viewerId && !r.viewerFollowsAuthor;
      if (restricted) {
        out.set(r.id, {
          id: r.id,
          kind: r.kind,
          caption: null,
          authorId: r.authorId,
          authorUsername: r.authorUsername,
          authorName: r.authorName ?? r.authorUsername,
          thumbnailObjectKey: null,
          thumbnailUrl: null,
          mediaType: 'TEXT',
          isPrivateRestricted: true,
        });
        continue;
      }
      const ct = r.firstMedia?.contentType ?? '';
      out.set(r.id, {
        id: r.id,
        kind: r.kind,
        caption: r.caption,
        authorId: r.authorId,
        authorUsername: r.authorUsername,
        authorName: r.authorName ?? r.authorUsername,
        thumbnailObjectKey: r.firstMedia?.objectKey ?? null,
        thumbnailUrl: null,
        mediaType: ct.startsWith('video/') ? 'VIDEO' : ct.startsWith('image/') ? 'IMAGE' : 'TEXT',
        isPrivateRestricted: false,
      });
    }
    return out;
  }

  async listFolder(viewerId: string, folder: DmFolder, cursor: string | undefined, limit: number): Promise<DmFolderPage> {
    const tables = await this.getTables();
    const key = cursor ? decodeCursor(cursor) : undefined;
    const blockFilter = tables.blockTbl
      ? `AND NOT EXISTS (
           SELECT 1 FROM ${tables.blockTbl} b
           WHERE (b."sourceUserId"::text = $1 AND b."targetUserId" = peer.id)
              OR (b."sourceUserId" = peer.id AND b."targetUserId"::text = $1)
         )`
      : '';
    const folderCond =
      folder === 'requests'
        ? `c.status = 'PENDING' AND cm.role = 'RECIPIENT'`
        : folder === 'archived'
          ? `c.status = 'ACTIVE' AND cm."archivedAt" IS NOT NULL`
          : `cm."archivedAt" IS NULL AND (c.status = 'ACTIVE' OR (c.status = 'PENDING' AND cm.role = 'SENDER'))`;
    const cursorCond = key
      ? `AND (cm."lastMessageAt" < $3::timestamptz OR (cm."lastMessageAt" = $3::timestamptz AND cm."conversationId"::text < $4))`
      : '';
    const params: unknown[] = key ? [viewerId, limit + 1, key.timestamp, key.id] : [viewerId, limit + 1];

    type FolderSql = {
      id: string;
      status: 'ACTIVE' | 'PENDING';
      myRole: DmMemberRole;
      createdAt: Date;
      lastMessageAt: Date;
      lastReadAt: Date | null;
      peerLastReadAt: Date | null;
      mutedAt: Date | null;
      archivedAt: Date | null;
      peerId: string;
      unreadCount: number;
      lastMsgId: string | null;
      lastMsgSender: string | null;
      lastMsgType: string | null;
      lastMsgBody: string | null;
      lastMsgCreatedAt: Date | null;
      lastMsgUnsentAt: Date | null;
      lastMsgAttachType: string | null;
    };

    const sql = `
      SELECT
        c.id::text AS id,
        c.status AS status,
        cm.role AS "myRole",
        c."createdAt",
        cm."lastMessageAt",
        cm."lastReadAt",
        CASE WHEN c.status = 'ACTIVE' THEN peer."lastReadAt" ELSE NULL END AS "peerLastReadAt",
        cm."mutedAt",
        cm."archivedAt",
        peer."userId"::text AS "peerId",
        (
          SELECT COUNT(*)::int FROM ${tables.msgTbl} um
          WHERE um."conversationId" = c.id
            AND um."senderId"::text <> $1
            AND um."unsentAt" IS NULL
            AND (cm."deletedAt" IS NULL OR um."createdAt" > cm."deletedAt")
            AND (cm."lastReadAt" IS NULL OR um."createdAt" > cm."lastReadAt")
        ) AS "unreadCount",
        lm.id::text AS "lastMsgId",
        lm."senderId"::text AS "lastMsgSender",
        lm.type AS "lastMsgType",
        lm.body AS "lastMsgBody",
        lm."createdAt" AS "lastMsgCreatedAt",
        lm."unsentAt" AS "lastMsgUnsentAt",
        lm."attachmentType" AS "lastMsgAttachType"
      FROM ${tables.memberTbl} cm
      JOIN ${tables.convTbl} c ON c.id = cm."conversationId"
      JOIN LATERAL (
        SELECT pm."userId" AS id, pm."userId", pm."lastReadAt"
        FROM ${tables.memberTbl} pm
        WHERE pm."conversationId" = c.id AND pm."userId"::text <> $1
        LIMIT 1
      ) peer ON true
      LEFT JOIN LATERAL (
        SELECT m.id, m."senderId", m.type, m.body, m."createdAt", m."unsentAt", m."attachmentType"
        FROM ${tables.msgTbl} m
        WHERE m."conversationId" = c.id
          AND (cm."deletedAt" IS NULL OR m."createdAt" > cm."deletedAt")
        ORDER BY m."createdAt" DESC, m.id DESC
        LIMIT 1
      ) lm ON true
      WHERE cm."userId"::text = $1
        AND (cm."deletedAt" IS NULL OR c."lastMessageAt" > cm."deletedAt")
        AND ${folderCond}
        ${blockFilter}
        ${cursorCond}
      ORDER BY cm."lastMessageAt" DESC, cm."conversationId" DESC
      LIMIT $2
    `;

    const rows = await this.prisma.$queryRawUnsafe<FolderSql[]>(sql, ...params);
    const reqCountRows = await this.prisma.$queryRawUnsafe<Array<{ cnt: number }>>(
      `SELECT COUNT(*)::int AS cnt
       FROM ${tables.memberTbl} cm
       JOIN ${tables.convTbl} c ON c.id = cm."conversationId"
       JOIN LATERAL (
         SELECT pm."userId" AS id FROM ${tables.memberTbl} pm
         WHERE pm."conversationId" = c.id AND pm."userId"::text <> $1 LIMIT 1
       ) peer ON true
       WHERE cm."userId"::text = $1
         AND c.status = 'PENDING'
         AND cm.role = 'RECIPIENT'
         AND (cm."deletedAt" IS NULL OR c."lastMessageAt" > cm."deletedAt")
         ${blockFilter}`,
      viewerId,
    );

    const pageRows = rows.slice(0, limit);
    const allowActivityIds = new Set(pageRows.filter((r) => r.status === 'ACTIVE').map((r) => r.peerId));
    const peers = await this.hydratePeers(tables, viewerId, pageRows.map((r) => r.peerId), allowActivityIds);

    const items: DmConversationListItem[] = pageRows.map((row) => {
      const msgType = normalizeMessageType(row.lastMsgType, row.lastMsgAttachType);
      const lastMsg = row.lastMsgId
        ? {
            id: row.lastMsgId,
            senderId: row.lastMsgSender ?? '',
            type: msgType,
            text: row.lastMsgUnsentAt ? null : row.lastMsgBody,
            createdAt: new Date(row.lastMsgCreatedAt ?? row.lastMessageAt).toISOString(),
            unsentAt: row.lastMsgUnsentAt ? new Date(row.lastMsgUnsentAt).toISOString() : null,
          }
        : null;
      const previewText = formatInboxPreview(
        row.lastMsgId
          ? {
              id: row.lastMsgId,
              senderId: row.lastMsgSender ?? '',
              type: msgType,
              body: row.lastMsgBody,
              unsentAt: row.lastMsgUnsentAt ? new Date(row.lastMsgUnsentAt) : null,
              attachmentType: row.lastMsgAttachType,
            }
          : null,
        viewerId,
      );
      const peer = peers.get(row.peerId) ?? {
        id: row.peerId,
        username: 'member',
        name: 'Member',
        avatarObjectKey: null,
        avatarUrl: null,
        verifiedBadge: false,
        showActivityStatus: false,
        online: false,
        lastActiveAt: null,
      };
      return {
        id: row.id,
        status: row.status,
        myRole: row.myRole,
        createdAt: new Date(row.createdAt).toISOString(),
        lastMessageAt: new Date(row.lastMessageAt).toISOString(),
        lastReadAt: row.lastReadAt ? new Date(row.lastReadAt).toISOString() : null,
        peerLastReadAt: row.peerLastReadAt ? new Date(row.peerLastReadAt).toISOString() : null,
        mutedAt: row.mutedAt ? new Date(row.mutedAt).toISOString() : null,
        archivedAt: row.archivedAt ? new Date(row.archivedAt).toISOString() : null,
        unreadCount: Number(row.unreadCount),
        previewText,
        peer,
        lastMessage: lastMsg,
      };
    });

    const last = items.at(-1);
    return {
      items,
      unreadRequestsCount: Number(reqCountRows[0]?.cnt ?? 0),
      ...(rows.length > limit && last
        ? { nextCursor: encodeCursor(new Date(last.lastMessageAt), last.id) }
        : {}),
    };
  }

  async getConversationDetail(viewerId: string, conversationId: string): Promise<DmConversationDetail> {
    const tables = await this.getTables();
    const rows = await this.prisma.$queryRawUnsafe<Array<{
      id: string;
      status: 'ACTIVE' | 'PENDING';
      myRole: DmMemberRole;
      createdAt: Date;
      lastMessageAt: Date;
      lastReadAt: Date | null;
      peerLastReadAt: Date | null;
      mutedAt: Date | null;
      archivedAt: Date | null;
      peerId: string;
      sentByMeCount: number;
    }>>(
      `SELECT c.id::text AS id, c.status, cm.role AS "myRole", c."createdAt", cm."lastMessageAt",
              cm."lastReadAt",
              CASE WHEN c.status = 'ACTIVE' THEN peer."lastReadAt" ELSE NULL END AS "peerLastReadAt",
              cm."mutedAt", cm."archivedAt", peer."userId"::text AS "peerId",
              (SELECT COUNT(*)::int FROM ${tables.msgTbl} m WHERE m."conversationId" = c.id AND m."senderId"::text = $1) AS "sentByMeCount"
       FROM ${tables.memberTbl} cm
       JOIN ${tables.convTbl} c ON c.id = cm."conversationId"
       JOIN ${tables.memberTbl} peer ON peer."conversationId" = c.id AND peer."userId"::text <> $1
       WHERE cm."conversationId"::text = $2 AND cm."userId"::text = $1
       LIMIT 1`,
      viewerId,
      conversationId,
    );
    const row = rows[0];
    if (!row) throw new ConversationAccessError();
    const isBlocked = await this.isBlockedPair(tables, viewerId, row.peerId);
    if (isBlocked) throw new BlockedInteractionError();
    const allow = new Set(row.status === 'ACTIVE' ? [row.peerId] : []);
    const peers = await this.hydratePeers(tables, viewerId, [row.peerId], allow);
    const peer = peers.get(row.peerId) ?? {
      id: row.peerId,
      username: 'member',
      name: 'Member',
      avatarObjectKey: null,
      avatarUrl: null,
      verifiedBadge: false,
      showActivityStatus: false,
      online: false,
      lastActiveAt: null,
    };
    return {
      id: row.id,
      status: row.status,
      myRole: row.myRole,
      createdAt: new Date(row.createdAt).toISOString(),
      lastMessageAt: new Date(row.lastMessageAt).toISOString(),
      lastReadAt: row.lastReadAt ? new Date(row.lastReadAt).toISOString() : null,
      peerLastReadAt: row.peerLastReadAt ? new Date(row.peerLastReadAt).toISOString() : null,
      mutedAt: row.mutedAt ? new Date(row.mutedAt).toISOString() : null,
      archivedAt: row.archivedAt ? new Date(row.archivedAt).toISOString() : null,
      unreadCount: 0,
      previewText: '',
      peer,
      lastMessage: null,
      sentByMeCount: Number(row.sentByMeCount),
      isBlocked: false,
    };
  }

  async listMessages(
    viewerId: string,
    conversationId: string,
    cursor: string | undefined,
    limit: number,
  ): Promise<{ items: DmMessageView[]; nextCursor?: string }> {
    const detail = await this.getConversationDetail(viewerId, conversationId);
    if (detail.isBlocked) throw new BlockedInteractionError();
    const tables = await this.getTables();
    const key = cursor ? decodeCursor(cursor) : undefined;
    const memberRows = await this.prisma.$queryRawUnsafe<Array<{ deletedAt: Date | null }>>(
      `SELECT "deletedAt" FROM ${tables.memberTbl} WHERE "conversationId"::text = $1 AND "userId"::text = $2`,
      conversationId,
      viewerId,
    );
    const deletedAt = memberRows[0]?.deletedAt ?? null;
    const params: unknown[] = [conversationId, limit + 1];
    const delCond = deletedAt ? `AND m."createdAt" > $3::timestamptz` : '';
    if (deletedAt) params.push(deletedAt);
    const curCond = key
      ? `AND (m."createdAt" < $${params.length + 1}::timestamptz OR (m."createdAt" = $${params.length + 1}::timestamptz AND m.id::text < $${params.length + 2}))`
      : '';
    if (key) params.push(key.timestamp, key.id);

    type MsgSql = {
      id: string;
      conversationId: string;
      senderId: string;
      type: string;
      body: string | null;
      mediaUrls: unknown;
      mediaMeta: unknown;
      sharedPostId: string | null;
      replyToMessageId: string | null;
      attachmentMediaId: string | null;
      attachmentType: string | null;
      linkPreviewUrl: string | null;
      linkPreviewTitle: string | null;
      linkPreviewDescription: string | null;
      createdAt: Date;
      editedAt: Date | null;
      unsentAt: Date | null;
      reactions: unknown;
    };
    const reactExpr = tables.reactionTbl
      ? `COALESCE((SELECT jsonb_agg(jsonb_build_object('userId', r."userId"::text, 'emoji', r.emoji, 'createdAt', r."createdAt") ORDER BY r."createdAt" ASC) FROM ${tables.reactionTbl} r WHERE r."messageId" = m.id), '[]'::jsonb)`
      : `'[]'::jsonb`;
    const rows = await this.prisma.$queryRawUnsafe<MsgSql[]>(
      `SELECT m.id::text AS id, m."conversationId"::text AS "conversationId", m."senderId"::text AS "senderId",
              m.type, m.body, m."mediaUrls", m."mediaMeta", m."sharedPostId"::text AS "sharedPostId",
              m."replyToMessageId"::text AS "replyToMessageId", m."attachmentMediaId"::text AS "attachmentMediaId",
              m."attachmentType", m."linkPreviewUrl", m."linkPreviewTitle", m."linkPreviewDescription",
              m."createdAt", m."editedAt", m."unsentAt", ${reactExpr} AS reactions
       FROM ${tables.msgTbl} m
       WHERE m."conversationId"::text = $1
         ${delCond}
         ${curCond}
       ORDER BY m."createdAt" DESC, m.id DESC
       LIMIT $2`,
      ...params,
    );

    const pageRows = rows.slice(0, limit);
    const sharedPostIds = pageRows
      .filter((r) => !r.unsentAt && r.sharedPostId)
      .map((r) => r.sharedPostId as string);
    const sharedPosts = await this.hydrateSharedPosts(tables, sharedPostIds, viewerId);

    const items: DmMessageView[] = pageRows.map((row) => {
      const unsent = Boolean(row.unsentAt);
      const parsedMedia = unsent ? [] : parseMediaArray(row.mediaUrls);
      const reactions = Array.isArray(row.reactions)
        ? (row.reactions as Array<{ userId: string; emoji: string; createdAt: string }>)
        : [];
      return {
        id: row.id,
        conversationId: row.conversationId,
        senderId: row.senderId,
        type: normalizeMessageType(row.type, row.attachmentType),
        body: unsent ? null : row.body,
        text: unsent ? null : row.body,
        mediaUrls: parsedMedia,
        mediaMeta: unsent || !row.mediaMeta || typeof row.mediaMeta !== 'object' ? null : (row.mediaMeta as Record<string, unknown>),
        sharedPostId: unsent ? null : row.sharedPostId,
        sharedPost: unsent || !row.sharedPostId ? null : (sharedPosts.get(row.sharedPostId) ?? null),
        replyToMessageId: row.replyToMessageId,
        attachmentMediaId: unsent ? null : row.attachmentMediaId,
        attachmentType: unsent ? null : row.attachmentType,
        linkPreviewUrl: unsent ? null : row.linkPreviewUrl,
        linkPreviewTitle: unsent ? null : row.linkPreviewTitle,
        linkPreviewDescription: unsent ? null : row.linkPreviewDescription,
        createdAt: new Date(row.createdAt).toISOString(),
        editedAt: row.editedAt ? new Date(row.editedAt).toISOString() : null,
        unsentAt: row.unsentAt ? new Date(row.unsentAt).toISOString() : null,
        reactions,
      };
    });

    const last = pageRows.at(-1);
    return {
      items,
      ...(rows.length > limit && last
        ? { nextCursor: encodeCursor(new Date(last.createdAt), last.id) }
        : {}),
    };
  }

  async listSharedMedia(
    viewerId: string,
    conversationId: string,
    cursor: string | undefined,
    limit: number,
  ): Promise<{ items: DmSharedMediaEntry[]; nextCursor?: string }> {
    await this.getConversationDetail(viewerId, conversationId);
    const tables = await this.getTables();
    const key = cursor ? decodeCursor(cursor) : undefined;
    const rows = await this.prisma.$queryRawUnsafe<Array<{ id: string; createdAt: Date; mediaUrls: unknown }>>(
      `SELECT m.id::text AS id, m."createdAt", m."mediaUrls"
       FROM ${tables.msgTbl} m
       JOIN ${tables.memberTbl} cm ON cm."conversationId" = m."conversationId" AND cm."userId"::text = $1
       WHERE m."conversationId"::text = $2
         AND m."unsentAt" IS NULL
         AND m.type IN ('IMAGE', 'VIDEO')
         AND (cm."deletedAt" IS NULL OR m."createdAt" > cm."deletedAt")
         ${key ? `AND (m."createdAt" < $4::timestamptz OR (m."createdAt" = $4::timestamptz AND m.id::text < $5))` : ''}
       ORDER BY m."createdAt" DESC, m.id DESC
       LIMIT $3`,
      ...(key ? [viewerId, conversationId, limit + 1, key.timestamp, key.id] : [viewerId, conversationId, limit + 1]),
    );
    const items: DmSharedMediaEntry[] = [];
    for (const r of rows.slice(0, limit)) {
      for (const att of parseMediaArray(r.mediaUrls)) {
        items.push({ messageId: r.id, createdAt: new Date(r.createdAt).toISOString(), attachment: att });
      }
    }
    const last = rows.slice(0, limit).at(-1);
    return {
      items,
      ...(rows.length > limit && last ? { nextCursor: encodeCursor(new Date(last.createdAt), last.id) } : {}),
    };
  }
}
