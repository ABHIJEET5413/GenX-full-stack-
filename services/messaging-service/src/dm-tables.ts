import type { PrismaClient } from './generated/prisma/index.js';

export type DmTableRefs = {
  convTbl: string;
  memberTbl: string;
  msgTbl: string;
  reqTbl: string | null;
  reactionTbl: string | null;
  notifTbl: string | null;
  outboxTbl: string | null;
  userTbl: string | null;
  profileTbl: string | null;
  relTbl: string | null;
  blockTbl: string | null;
  postTbl: string | null;
  postMediaTbl: string | null;
  mediaTbl: string | null;
};

export async function resolveDmTables(prisma: PrismaClient): Promise<DmTableRefs> {
  type Row = Record<string, string | null>;
  const rows = await prisma.$queryRawUnsafe<Row[]>(
    `SELECT
       COALESCE(CASE WHEN to_regclass('messaging."Conversation"') IS NOT NULL THEN 'messaging."Conversation"' END,
                CASE WHEN to_regclass('public."Conversation"') IS NOT NULL THEN 'public."Conversation"' END) AS conv_tbl,
       COALESCE(CASE WHEN to_regclass('messaging."ConversationMember"') IS NOT NULL THEN 'messaging."ConversationMember"' END,
                CASE WHEN to_regclass('public."ConversationMember"') IS NOT NULL THEN 'public."ConversationMember"' END) AS member_tbl,
       COALESCE(CASE WHEN to_regclass('messaging."Message"') IS NOT NULL THEN 'messaging."Message"' END,
                CASE WHEN to_regclass('public."Message"') IS NOT NULL THEN 'public."Message"' END) AS msg_tbl,
       COALESCE(CASE WHEN to_regclass('messaging."MessageRequest"') IS NOT NULL THEN 'messaging."MessageRequest"' END,
                CASE WHEN to_regclass('public."MessageRequest"') IS NOT NULL THEN 'public."MessageRequest"' END) AS req_tbl,
       COALESCE(CASE WHEN to_regclass('messaging."MessageReaction"') IS NOT NULL THEN 'messaging."MessageReaction"' END,
                CASE WHEN to_regclass('public."MessageReaction"') IS NOT NULL THEN 'public."MessageReaction"' END) AS reaction_tbl,
       COALESCE(CASE WHEN to_regclass('messaging."Notification"') IS NOT NULL THEN 'messaging."Notification"' END,
                CASE WHEN to_regclass('public."Notification"') IS NOT NULL THEN 'public."Notification"' END) AS notif_tbl,
       COALESCE(CASE WHEN to_regclass('messaging."OutboxEvent"') IS NOT NULL THEN 'messaging."OutboxEvent"' END,
                CASE WHEN to_regclass('public."OutboxEvent"') IS NOT NULL THEN 'public."OutboxEvent"' END) AS outbox_tbl,
       COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
                CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS user_tbl,
       COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS profile_tbl,
       COALESCE(CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"' END,
                CASE WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END) AS rel_tbl,
       COALESCE(CASE WHEN to_regclass('users."Block"') IS NOT NULL THEN 'users."Block"' END,
                CASE WHEN to_regclass('public."Block"') IS NOT NULL THEN 'public."Block"' END) AS block_tbl,
       COALESCE(CASE WHEN to_regclass('content."Post"') IS NOT NULL THEN 'content."Post"' END,
                CASE WHEN to_regclass('public."Post"') IS NOT NULL THEN 'public."Post"' END) AS post_tbl,
       COALESCE(CASE WHEN to_regclass('content."PostMedia"') IS NOT NULL THEN 'content."PostMedia"' END,
                CASE WHEN to_regclass('public."PostMedia"') IS NOT NULL THEN 'public."PostMedia"' END) AS post_media_tbl,
       COALESCE(CASE WHEN to_regclass('content."MediaAsset"') IS NOT NULL THEN 'content."MediaAsset"' END,
                CASE WHEN to_regclass('public."MediaAsset"') IS NOT NULL THEN 'public."MediaAsset"' END) AS media_tbl`,
  );
  const r = rows[0];
  if (!r?.conv_tbl || !r.member_tbl || !r.msg_tbl) {
    throw new Error('MESSAGING_TABLES_UNAVAILABLE');
  }
  return {
    convTbl: r.conv_tbl,
    memberTbl: r.member_tbl,
    msgTbl: r.msg_tbl,
    reqTbl: r.req_tbl ?? null,
    reactionTbl: r.reaction_tbl ?? null,
    notifTbl: r.notif_tbl ?? null,
    outboxTbl: r.outbox_tbl ?? null,
    userTbl: r.user_tbl ?? null,
    profileTbl: r.profile_tbl ?? null,
    relTbl: r.rel_tbl ?? null,
    blockTbl: r.block_tbl ?? null,
    postTbl: r.post_tbl ?? null,
    postMediaTbl: r.post_media_tbl ?? null,
    mediaTbl: r.media_tbl ?? null,
  };
}
