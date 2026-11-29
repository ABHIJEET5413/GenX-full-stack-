import { randomUUID } from 'node:crypto';
import type { InternalNotificationEvent } from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import type { NotifTables } from './notification-v2-queries.js';

const GROUP_WINDOW_MS = 24 * 60 * 60 * 1000;

export const truncateNotifPreview = (text: string | null | undefined, max = 140): string | null => {
  if (!text) return null;
  const trimmed = text.trim();
  if (!trimmed) return null;
  return trimmed.length > max ? `${trimmed.slice(0, max)}…` : trimmed;
};

const uniqueActorList = (raw: unknown, appendActorId: string): string[] => {
  const list = Array.isArray(raw) ? raw.filter((v): v is string => typeof v === 'string') : [];
  return [...list.filter((id) => id !== appendActorId), appendActorId];
};

export interface NotifEventContext {
  prisma: PrismaClient;
  canNotifyActor: (t: NotifTables, recipientId: string, actorId: string | undefined) => Promise<boolean>;
  isCategoryEnabled: (userId: string, kind: string) => Promise<boolean>;
  emitById: (t: NotifTables, recipientId: string, notifId: string, isNew: boolean) => Promise<void>;
  emitUpdatedSummary: (t: NotifTables, recipientId: string, extra: { deletedId?: string }) => Promise<void>;
  emitFollowAccepted?: (requesterId: string, payload: { targetUserId: string; targetUsername?: string }) => void;
}

async function upsert24hLikeGroup(
  ctx: NotifEventContext,
  t: NotifTables,
  params: {
    recipientId: string;
    actorId: string;
    type: 'LIKE_POST' | 'LIKE_REEL' | 'LIKE_COMMENT';
    targetType: 'POST' | 'REEL' | 'COMMENT';
    postId: string;
    commentId?: string;
  },
): Promise<void> {
  if (!(await ctx.canNotifyActor(t, params.recipientId, params.actorId))) return;
  if (!(await ctx.isCategoryEnabled(params.recipientId, params.type))) return;
  const since = new Date(Date.now() - GROUP_WINDOW_MS);
  const existing = await ctx.prisma.notification.findFirst({
    where: {
      recipientId: params.recipientId,
      type: params.type,
      targetPostId: params.postId,
      ...(params.commentId ? { targetCommentId: params.commentId } : {}),
      latestEventAt: { gte: since },
    },
    orderBy: { latestEventAt: 'desc' },
  });
  const now = new Date();
  if (existing) {
    const actors = uniqueActorList(existing.actorIds, params.actorId);
    await ctx.prisma.notification.update({
      where: { id: existing.id },
      data: { actorId: params.actorId, actorIds: actors, count: actors.length, latestEventAt: now, readAt: null },
    });
    await ctx.emitById(t, params.recipientId, existing.id, false);
    return;
  }
  const id = randomUUID();
  const targetKey = params.commentId ? `c:${params.commentId}` : `p:${params.postId}`;
  await ctx.prisma.notification.create({
    data: {
      id,
      recipientId: params.recipientId,
      groupKey: `like:${params.type}:${targetKey}:${id.slice(0, 8)}`,
      type: params.type,
      targetType: params.targetType,
      targetPostId: params.postId,
      ...(params.commentId ? { targetCommentId: params.commentId } : {}),
      actorId: params.actorId,
      actorIds: [params.actorId],
      count: 1,
      latestEventAt: now,
    },
  });
  await ctx.emitById(t, params.recipientId, id, true);
}

async function removeActorFromLikeGroup(
  ctx: NotifEventContext,
  t: NotifTables,
  params: { actorId: string; postId?: string; commentId?: string },
): Promise<void> {
  const candidates = await ctx.prisma.notification.findMany({
    where: {
      type: { in: ['LIKE_POST', 'LIKE_REEL', 'LIKE_COMMENT'] },
      ...(params.postId ? { targetPostId: params.postId } : {}),
      ...(params.commentId ? { targetCommentId: params.commentId } : {}),
    },
    orderBy: { latestEventAt: 'desc' },
  });
  for (const row of candidates) {
    const current = Array.isArray(row.actorIds)
      ? row.actorIds.filter((v): v is string => typeof v === 'string')
      : row.actorId ? [row.actorId] : [];
    if (!current.includes(params.actorId)) continue;
    const next = current.filter((id) => id !== params.actorId);
    if (next.length === 0) {
      await ctx.prisma.notification.deleteMany({ where: { id: row.id } });
      await ctx.emitUpdatedSummary(t, row.recipientId, { deletedId: row.id });
    } else {
      await ctx.prisma.notification.update({
        where: { id: row.id },
        data: { actorId: next[next.length - 1]!, actorIds: next, count: next.length },
      });
      await ctx.emitById(t, row.recipientId, row.id, false);
    }
  }
}

async function processCommentAndMention(
  ctx: NotifEventContext,
  t: NotifTables,
  event: InternalNotificationEvent,
  now: Date,
): Promise<void> {
  if (!event.actorId || !event.postId) return;
  const notifiedUsers = new Set<string>([event.actorId]);
  let commentBody: string | null = event.previewText ?? null;
  let parentCommentAuthorId: string | null = null;
  let postAuthorId: string | null = null;
  let postKind = 'POST';

  if (t.postTbl) {
    const posts = await ctx.prisma.$queryRawUnsafe<Array<{ authorId: string; kind: string; caption: string | null }>>(
      `SELECT "authorId"::text AS "authorId", kind, caption FROM ${t.postTbl} WHERE id = $1::uuid LIMIT 1`,
      event.postId,
    );
    if (posts[0]) {
      postAuthorId = posts[0].authorId;
      postKind = posts[0].kind;
      if (!event.commentId && !commentBody) commentBody = posts[0].caption;
    }
  }

  if (event.commentId && t.commentTbl) {
    const comments = await ctx.prisma.$queryRawUnsafe<Array<{ body: string; parentAuthorId: string | null }>>(
      `SELECT c.body, p."authorId"::text AS "parentAuthorId"
       FROM ${t.commentTbl} c
       LEFT JOIN ${t.commentTbl} p ON p.id = c."parentCommentId"
       WHERE c.id = $1::uuid LIMIT 1`,
      event.commentId,
    );
    if (comments[0]) {
      commentBody = comments[0].body;
      parentCommentAuthorId = comments[0].parentAuthorId;
    }
  }

  const preview = truncateNotifPreview(commentBody, 80);

  if (event.kind !== 'MENTION') {
    if (parentCommentAuthorId && !notifiedUsers.has(parentCommentAuthorId)) {
      notifiedUsers.add(parentCommentAuthorId);
      if ((await ctx.canNotifyActor(t, parentCommentAuthorId, event.actorId)) && (await ctx.isCategoryEnabled(parentCommentAuthorId, 'REPLY'))) {
        const id = randomUUID();
        await ctx.prisma.notification.create({
          data: {
            id,
            recipientId: parentCommentAuthorId,
            groupKey: `reply:${event.commentId ?? id}`,
            type: 'REPLY',
            targetType: 'COMMENT',
            targetPostId: event.postId,
            ...(event.commentId ? { targetCommentId: event.commentId } : {}),
            previewText: preview,
            actorId: event.actorId,
            latestEventAt: now,
          },
        });
        await ctx.emitById(t, parentCommentAuthorId, id, true);
      }
    }

    if (postAuthorId && !notifiedUsers.has(postAuthorId)) {
      notifiedUsers.add(postAuthorId);
      if ((await ctx.canNotifyActor(t, postAuthorId, event.actorId)) && (await ctx.isCategoryEnabled(postAuthorId, 'COMMENT'))) {
        const id = randomUUID();
        await ctx.prisma.notification.create({
          data: {
            id,
            recipientId: postAuthorId,
            groupKey: `comment:${event.commentId ?? id}`,
            type: 'COMMENT',
            targetType: postKind === 'REEL' ? 'REEL' : 'POST',
            targetPostId: event.postId,
            ...(event.commentId ? { targetCommentId: event.commentId } : {}),
            previewText: preview,
            actorId: event.actorId,
            latestEventAt: now,
          },
        });
        await ctx.emitById(t, postAuthorId, id, true);
      }
    }
  }

  if (t.userTbl && commentBody) {
    const matches = [...commentBody.matchAll(/@([a-zA-Z0-9._]{2,30})/g)].map((m) => m[1]!.toLowerCase());
    const handles = [...new Set(matches)].slice(0, 10);
    if (handles.length > 0) {
      const users = await ctx.prisma.$queryRawUnsafe<Array<{ id: string }>>(
        `SELECT id::text AS id FROM ${t.userTbl} WHERE LOWER(username) = ANY($1::text[]) AND "accountType" = 'NORMAL'`,
        handles,
      );
      for (const u of users) {
        if (notifiedUsers.has(u.id)) continue;
        notifiedUsers.add(u.id);
        if (!(await ctx.canNotifyActor(t, u.id, event.actorId))) continue;
        if (!(await ctx.isCategoryEnabled(u.id, 'MENTION'))) continue;
        const id = randomUUID();
        await ctx.prisma.notification.create({
          data: {
            id,
            recipientId: u.id,
            groupKey: `mention:${event.commentId ?? event.postId}:${u.id}`,
            type: 'MENTION',
            targetType: event.commentId ? 'COMMENT' : (postKind === 'REEL' ? 'REEL' : 'POST'),
            targetPostId: event.postId,
            ...(event.commentId ? { targetCommentId: event.commentId } : {}),
            previewText: preview,
            actorId: event.actorId,
            latestEventAt: now,
          },
        });
        await ctx.emitById(t, u.id, id, true);
      }
    }
  }
}

export async function processNotificationEvent(
  ctx: NotifEventContext,
  t: NotifTables,
  event: InternalNotificationEvent,
): Promise<void> {
  const now = new Date();

  if (event.kind === 'LIKE_POST' || event.kind === 'LIKE_REEL') {
    if (!event.actorId || !event.postId || !t.postTbl) return;
    const posts = await ctx.prisma.$queryRawUnsafe<Array<{ authorId: string; kind: string }>>(
      `SELECT "authorId"::text AS "authorId", kind FROM ${t.postTbl} WHERE id = $1::uuid LIMIT 1`,
      event.postId,
    );
    const post = posts[0];
    if (!post) return;
    await upsert24hLikeGroup(ctx, t, {
      recipientId: post.authorId,
      actorId: event.actorId,
      type: post.kind === 'REEL' ? 'LIKE_REEL' : 'LIKE_POST',
      targetType: post.kind === 'REEL' ? 'REEL' : 'POST',
      postId: event.postId,
    });
    return;
  }

  if (event.kind === 'UNLIKE_POST' && event.actorId && event.postId) {
    await removeActorFromLikeGroup(ctx, t, { actorId: event.actorId, postId: event.postId });
    return;
  }

  if (event.kind === 'LIKE_COMMENT') {
    if (!event.actorId || !event.commentId || !t.commentTbl) return;
    const rows = await ctx.prisma.$queryRawUnsafe<Array<{ authorId: string; postId: string }>>(
      `SELECT "authorId"::text AS "authorId", "postId"::text AS "postId" FROM ${t.commentTbl} WHERE id = $1::uuid LIMIT 1`,
      event.commentId,
    );
    const c = rows[0];
    if (!c) return;
    await upsert24hLikeGroup(ctx, t, {
      recipientId: c.authorId,
      actorId: event.actorId,
      type: 'LIKE_COMMENT',
      targetType: 'COMMENT',
      postId: c.postId,
      commentId: event.commentId,
    });
    return;
  }

  if (event.kind === 'UNLIKE_COMMENT' && event.actorId && event.commentId) {
    await removeActorFromLikeGroup(ctx, t, { actorId: event.actorId, commentId: event.commentId });
    return;
  }

  if (event.kind === 'COMMENT' || event.kind === 'REPLY' || event.kind === 'MENTION') {
    await processCommentAndMention(ctx, t, event, now);
    return;
  }

  if (event.kind === 'COMMENT_DELETED' && event.commentId) {
    const doomed = await ctx.prisma.notification.findMany({
      where: { targetCommentId: event.commentId },
      select: { id: true, recipientId: true },
    });
    if (doomed.length > 0) {
      await ctx.prisma.notification.deleteMany({ where: { id: { in: doomed.map((r) => r.id) } } });
      for (const row of doomed) {
        await ctx.emitUpdatedSummary(t, row.recipientId, { deletedId: row.id });
      }
    }
    return;
  }

  if ((event.kind === 'FOLLOW' || event.kind === 'FOLLOW_REQUEST') && event.actorId) {
    if (!(await ctx.canNotifyActor(t, event.recipientId, event.actorId))) return;
    if (!(await ctx.isCategoryEnabled(event.recipientId, event.kind))) return;
    const groupKey = `${event.kind === 'FOLLOW' ? 'follow' : 'follow_req'}:${event.actorId}:${event.recipientId}`;
    const existing = await ctx.prisma.notification.findUnique({ where: { recipientId_groupKey: { recipientId: event.recipientId, groupKey } } });
    const id = existing?.id ?? randomUUID();
    await ctx.prisma.notification.upsert({
      where: { recipientId_groupKey: { recipientId: event.recipientId, groupKey } },
      create: {
        id, recipientId: event.recipientId, groupKey, type: event.kind, targetType: 'USER',
        actorId: event.actorId, ...(event.followRequestId ? { followRequestId: event.followRequestId } : {}), latestEventAt: now,
      },
      update: {
        type: event.kind, actorId: event.actorId, ...(event.followRequestId ? { followRequestId: event.followRequestId } : {}),
        latestEventAt: now, readAt: null,
      },
    });
    await ctx.emitById(t, event.recipientId, id, !existing);
    return;
  }

  if ((event.kind === 'UNFOLLOW' || event.kind === 'FOLLOW_REQUEST_CANCEL' || event.kind === 'FOLLOW_REQUEST_DECLINED') && event.actorId) {
    const keys = [`follow:${event.actorId}:${event.recipientId}`, `follow_req:${event.actorId}:${event.recipientId}`];
    const rows = await ctx.prisma.notification.findMany({ where: { recipientId: event.recipientId, groupKey: { in: keys } }, select: { id: true } });
    if (rows.length > 0) {
      await ctx.prisma.notification.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
      for (const row of rows) await ctx.emitUpdatedSummary(t, event.recipientId, { deletedId: row.id });
    }
    return;
  }

  if (event.kind === 'FOLLOW_REQUEST_ACCEPTED' && event.actorId) {
    const reqKey = `follow_req:${event.recipientId}:${event.actorId}`;
    const oldReq = await ctx.prisma.notification.findUnique({ where: { recipientId_groupKey: { recipientId: event.actorId, groupKey: reqKey } } });
    if (oldReq) {
      await ctx.prisma.notification.update({
        where: { id: oldReq.id },
        data: { type: 'FOLLOW', groupKey: `follow:${event.recipientId}:${event.actorId}`, followRequestId: null, readAt: now },
      });
      await ctx.emitById(t, event.actorId, oldReq.id, false);
    } else {
      await ctx.emitUpdatedSummary(t, event.actorId, {});
    }
    let targetUsername: string | undefined;
    if (t.userTbl) {
      const uRows = await ctx.prisma.$queryRawUnsafe<Array<{ username: string }>>(
        `SELECT username FROM ${t.userTbl} WHERE id = $1::uuid LIMIT 1`,
        event.actorId,
      ).catch(() => []);
      targetUsername = uRows[0]?.username;
    }
    ctx.emitFollowAccepted?.(event.recipientId, {
      targetUserId: event.actorId,
      ...(targetUsername ? { targetUsername } : {}),
    });
    if (!(await ctx.canNotifyActor(t, event.recipientId, event.actorId))) return;
    if (!(await ctx.isCategoryEnabled(event.recipientId, 'FOLLOW_REQUEST_ACCEPTED'))) return;
    const accKey = `follow_req_acc:${event.actorId}:${event.recipientId}`;
    const existingAcc = await ctx.prisma.notification.findUnique({ where: { recipientId_groupKey: { recipientId: event.recipientId, groupKey: accKey } } });
    const id = existingAcc?.id ?? randomUUID();
    await ctx.prisma.notification.upsert({
      where: { recipientId_groupKey: { recipientId: event.recipientId, groupKey: accKey } },
      create: { id, recipientId: event.recipientId, groupKey: accKey, type: 'FOLLOW_REQUEST_ACCEPTED', targetType: 'USER', actorId: event.actorId, latestEventAt: now },
      update: { latestEventAt: now, readAt: null },
    });
    await ctx.emitById(t, event.recipientId, id, !existingAcc);
    return;
  }

  if (event.kind === 'AUTO_ACCEPT_FOLLOW_REQUESTS') {
    const reqRows = await ctx.prisma.notification.findMany({
      where: { recipientId: event.recipientId, type: 'FOLLOW_REQUEST' },
      select: { id: true, actorId: true },
    });
    for (const row of reqRows) {
      const followGroupKey = `follow:${row.actorId}:${event.recipientId}`;
      const dupFollow = await ctx.prisma.notification.findUnique({
        where: { recipientId_groupKey: { recipientId: event.recipientId, groupKey: followGroupKey } },
        select: { id: true },
      });
      if (dupFollow) {
        await ctx.prisma.notification.delete({ where: { id: row.id } }).catch(() => undefined);
      } else {
        await ctx.prisma.notification.update({
          where: { id: row.id },
          data: { type: 'FOLLOW', groupKey: followGroupKey, followRequestId: null },
        }).catch(() => undefined);
      }
    }
    await ctx.emitUpdatedSummary(t, event.recipientId, {});
    return;
  }

  if (event.kind === 'BLOCK_CLEANUP' && event.actorId) {
    await ctx.prisma.notification.deleteMany({
      where: {
        OR: [
          { recipientId: event.recipientId, actorId: event.actorId },
          { recipientId: event.actorId, actorId: event.recipientId },
        ],
      },
    });
    await Promise.all([
      ctx.emitUpdatedSummary(t, event.recipientId, {}),
      ctx.emitUpdatedSummary(t, event.actorId, {}),
    ]);
    return;
  }

  if (event.kind === 'SYSTEM') {
    const id = randomUUID();
    const preview = truncateNotifPreview(event.systemTitle ?? event.previewText ?? 'System notification');
    await ctx.prisma.notification.create({
      data: {
        id, recipientId: event.recipientId, groupKey: `system:${id}`, type: 'SYSTEM',
        targetType: 'SYSTEM', actorId: event.actorId ?? event.recipientId, previewText: preview, latestEventAt: now,
      },
    });
    await ctx.emitById(t, event.recipientId, id, true);
  }
}
