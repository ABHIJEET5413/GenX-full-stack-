import { Prisma, type PrismaClient } from './generated/prisma/index.js';
import { decodeKeysetCursor, encodeKeysetCursor, IdempotencyConflictError, PostNotFoundError } from './repository.js';

export type MediaUrlSigner = { createDownload(objectKey: string): string };

export type GridMediaEntry = {
  objectKey: string;
  contentType: string;
  altText: string | null;
};

export type GridPostRecord = {
  id: string;
  authorId: string;
  kind: 'POST' | 'REEL';
  caption: string | null;
  location: string | null;
  mediaCount: number;
  isCarousel: boolean;
  likeCount: number;
  commentCount: number;
  isLikedByMe: boolean;
  isSavedByMe: boolean;
  status: string;
  pinnedAt: Date | null;
  archivedAt: Date | null;
  createdAt: Date;
  media: Array<{ url?: string; contentType: string; altText: string | null }>;
};

export type GridPostPageRecord = {
  items: GridPostRecord[];
  nextCursor?: string;
};

export class PrivateGridForbiddenError extends Error {
  constructor() {
    super('This account is private.');
  }
}

export class PostForbiddenError extends Error {
  constructor() {
    super('You are not allowed to modify this post.');
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type SocialRefs = {
  userTbl: string | null;
  profileTbl: string | null;
  privacyTbl: string | null;
  relTbl: string | null;
  blockTbl: string | null;
};

async function resolveSocialRefs(prisma: PrismaClient): Promise<SocialRefs> {
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, string | null>>>(
    `SELECT
       COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
                CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS user_tbl,
       COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS profile_tbl,
       COALESCE(CASE WHEN to_regclass('trust."PrivacySettings"') IS NOT NULL THEN 'trust."PrivacySettings"' END,
                CASE WHEN to_regclass('public."PrivacySettings"') IS NOT NULL THEN 'public."PrivacySettings"' END) AS privacy_tbl,
       COALESCE(CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"' END,
                CASE WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END) AS rel_tbl,
       COALESCE(CASE WHEN to_regclass('users."Block"') IS NOT NULL THEN 'users."Block"' END,
                CASE WHEN to_regclass('public."Block"') IS NOT NULL THEN 'public."Block"' END) AS block_tbl`,
  );
  const r = rows[0] ?? {};
  return {
    userTbl: r.user_tbl ?? null,
    profileTbl: r.profile_tbl ?? null,
    privacyTbl: r.privacy_tbl ?? null,
    relTbl: r.rel_tbl ?? null,
    blockTbl: r.block_tbl ?? null,
  };
}

function presentGridRows(
  rows: Array<{
    id: string;
    authorId: string;
    kind: string;
    caption: string | null;
    location: string | null;
    status: string;
    pinnedAt: Date | null;
    archivedAt: Date | null;
    createdAt: Date;
    media: Array<{ altText: string | null; media: { objectKey: string; contentType: string } }>;
    _count: { likes: number; comments: number };
    likes?: Array<{ userId: string }>;
    saves?: Array<{ userId: string }>;
  }>,
  signer?: MediaUrlSigner,
): GridPostRecord[] {
  return rows.map((row) => ({
    id: row.id,
    authorId: row.authorId,
    kind: row.kind === 'REEL' ? 'REEL' : 'POST',
    caption: row.caption,
    location: row.location,
    mediaCount: row.media.length,
    isCarousel: row.media.length > 1,
    likeCount: row._count.likes,
    commentCount: row._count.comments,
    isLikedByMe: Array.isArray(row.likes) ? row.likes.length > 0 : false,
    isSavedByMe: Array.isArray(row.saves) ? row.saves.length > 0 : false,
    status: row.status,
    pinnedAt: row.pinnedAt,
    archivedAt: row.archivedAt,
    createdAt: row.createdAt,
    media: row.media.map((m) => ({
      contentType: m.media.contentType,
      altText: m.altText,
      ...(signer ? { url: signer.createDownload(m.media.objectKey) } : {}),
    })),
  }));
}

export async function resolveUserIdAndVisibility(
  prisma: PrismaClient,
  viewerId: string,
  identifier: string,
): Promise<{ authorId: string | null; forbiddenPrivate: boolean }> {
  const refs = await resolveSocialRefs(prisma);
  let authorId: string | null = UUID_RE.test(identifier) ? identifier : null;

  if (refs.userTbl) {
    const whereClause = authorId ? `id = $1::uuid` : `lower(username) = lower($1)`;
    const found = await prisma.$queryRawUnsafe<Array<{ id: string; accountType: string }>>(
      `SELECT id::text AS id, "accountType"::text AS "accountType" FROM ${refs.userTbl} WHERE ${whereClause} LIMIT 1`,
      identifier.trim(),
    );
    if (!found[0] || found[0].accountType === 'ANONYMOUS') return { authorId: null, forbiddenPrivate: false };
    authorId = found[0].id;
  }

  if (!authorId) return { authorId: null, forbiddenPrivate: false };
  if (authorId === viewerId) return { authorId, forbiddenPrivate: false };

  if (refs.blockTbl) {
    const blocked = await prisma.$queryRawUnsafe<Array<{ hit: number }>>(
      `SELECT 1 AS hit FROM ${refs.blockTbl}
       WHERE ("sourceUserId" = $1::uuid AND "targetUserId" = $2::uuid)
          OR ("sourceUserId" = $2::uuid AND "targetUserId" = $1::uuid)
       LIMIT 1`,
      viewerId,
      authorId,
    );
    if (blocked.length > 0) return { authorId: null, forbiddenPrivate: false };
  }

  if (refs.profileTbl) {
    const prof = await prisma.$queryRawUnsafe<Array<{ isPrivate: boolean }>>(
      `SELECT "isPrivate" FROM ${refs.profileTbl} WHERE "userId" = $1::uuid LIMIT 1`,
      authorId,
    );
    if (prof[0]?.isPrivate) {
      const follows = refs.relTbl
        ? await prisma.$queryRawUnsafe<Array<{ hit: number }>>(
            `SELECT 1 AS hit FROM ${refs.relTbl}
             WHERE "sourceUserId" = $1::uuid AND "targetUserId" = $2::uuid AND status = 'FOLLOWING'
             LIMIT 1`,
            viewerId,
            authorId,
          )
        : [];
      if (follows.length === 0) return { authorId, forbiddenPrivate: true };
    }
  }
  return { authorId, forbiddenPrivate: false };
}

export async function listUserGridContent(
  prisma: PrismaClient,
  viewerId: string,
  identifier: string,
  kind: 'POST' | 'REEL',
  cursor: string | undefined,
  limit: number,
  signer?: MediaUrlSigner,
): Promise<GridPostPageRecord | null> {
  const resolved = await resolveUserIdAndVisibility(prisma, viewerId, identifier);
  if (!resolved.authorId) return null;
  if (resolved.forbiddenPrivate) throw new PrivateGridForbiddenError();

  const key = cursor ? decodeKeysetCursor(cursor) : undefined;
  const rows = await prisma.post.findMany({
    where: {
      authorId: resolved.authorId,
      kind,
      status: 'PUBLISHED',
      ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}),
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    select: {
      id: true,
      authorId: true,
      kind: true,
      caption: true,
      location: true,
      status: true,
      pinnedAt: true,
      archivedAt: true,
      createdAt: true,
      media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } },
      _count: { select: { likes: true, comments: true } },
      likes: { where: { userId: viewerId }, select: { userId: true } },
      saves: { where: { userId: viewerId }, select: { userId: true } },
    },
  });

  const page = presentGridRows(rows.slice(0, limit), signer);
  const last = page.at(-1);
  return {
    items: page,
    ...(rows.length > limit && last ? { nextCursor: encodeKeysetCursor(last.createdAt, last.id) } : {}),
  };
}

export async function unsavePostTx(
  prisma: PrismaClient,
  userId: string,
  postId: string,
  idempotencyKey: string,
): Promise<void> {
  await prisma.$transaction(async (db: Prisma.TransactionClient) => {
    const prior = await db.postMutation.findUnique({ where: { authorId_idempotencyKey: { authorId: userId, idempotencyKey } } });
    if (prior) {
      if (prior.postId === postId && prior.action === 'UNSAVE') return;
      throw new IdempotencyConflictError();
    }
    const post = await db.post.findUnique({ where: { id: postId }, select: { id: true } });
    if (!post) throw new PostNotFoundError();
    await db.postSave.deleteMany({ where: { postId, userId } });
    await db.postMutation.create({ data: { authorId: userId, postId, action: 'UNSAVE', idempotencyKey } });
    await db.outboxEvent.create({ data: { topic: 'content.post.unsaved.v1', aggregateId: postId, payload: { postId, userId, idempotencyKey } } });
  });
}

export async function listMySavedGrid(
  prisma: PrismaClient,
  viewerId: string,
  cursor: string | undefined,
  limit: number,
  signer?: MediaUrlSigner,
): Promise<GridPostPageRecord> {
  const key = cursor ? decodeKeysetCursor(cursor) : undefined;
  const refs = await resolveSocialRefs(prisma);
  const cursorSql = key ? `AND (ps."createdAt" < $3 OR (ps."createdAt" = $3 AND ps."postId"::text < $4))` : '';
  const blockFilter = refs.blockTbl
    ? `AND NOT EXISTS (SELECT 1 FROM ${refs.blockTbl} b WHERE (b."sourceUserId" = $1::uuid AND b."targetUserId" = p."authorId") OR (b."sourceUserId" = p."authorId" AND b."targetUserId" = $1::uuid))`
    : '';
  const privacyFilter = refs.profileTbl
    ? `AND (
         p."authorId" = $1::uuid
         OR COALESCE(prof."isPrivate", false) = false
         ${refs.relTbl ? `OR EXISTS (SELECT 1 FROM ${refs.relTbl} rel WHERE rel."sourceUserId" = $1::uuid AND rel."targetUserId" = p."authorId" AND rel.status = 'FOLLOWING')` : ''}
       )`
    : '';
  const profJoin = refs.profileTbl ? `LEFT JOIN ${refs.profileTbl} prof ON prof."userId" = p."authorId"` : '';

  const params: unknown[] = key ? [viewerId, limit + 1, key.createdAt, key.id] : [viewerId, limit + 1];
  const savedRefs = await prisma.$queryRawUnsafe<Array<{ postId: string; savedAt: Date }>>(
    `SELECT ps."postId"::text AS "postId", ps."createdAt" AS "savedAt"
     FROM content."PostSave" ps
     INNER JOIN content."Post" p ON p.id = ps."postId"
     ${profJoin}
     WHERE ps."userId" = $1::uuid
       AND p.status = 'PUBLISHED'
       ${blockFilter}
       ${privacyFilter}
       ${cursorSql}
     ORDER BY ps."createdAt" DESC, ps."postId" DESC
     LIMIT $2`,
    ...params,
  );

  const pageRefs = savedRefs.slice(0, limit);
  const ids = pageRefs.map((r) => r.postId);
  if (ids.length === 0) return { items: [] };

  const posts = await prisma.post.findMany({
    where: { id: { in: ids } },
    select: {
      id: true,
      authorId: true,
      kind: true,
      caption: true,
      location: true,
      status: true,
      pinnedAt: true,
      archivedAt: true,
      createdAt: true,
      media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } },
      _count: { select: { likes: true, comments: true } },
      likes: { where: { userId: viewerId }, select: { userId: true } },
      saves: { where: { userId: viewerId }, select: { userId: true } },
    },
  });
  const byId = new Map(presentGridRows(posts, signer).map((p) => [p.id, p]));
  const ordered = ids.map((id) => byId.get(id)).filter((p): p is GridPostRecord => Boolean(p));
  const lastRef = pageRefs.at(-1);
  return {
    items: ordered,
    ...(savedRefs.length > limit && lastRef ? { nextCursor: encodeKeysetCursor(new Date(lastRef.savedAt), lastRef.postId) } : {}),
  };
}

export async function listMyArchivedGrid(
  prisma: PrismaClient,
  ownerId: string,
  cursor: string | undefined,
  limit: number,
  signer?: MediaUrlSigner,
): Promise<GridPostPageRecord> {
  const key = cursor ? decodeKeysetCursor(cursor) : undefined;
  const rows = await prisma.post.findMany({
    where: {
      authorId: ownerId,
      status: 'ARCHIVED',
      ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}),
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    select: {
      id: true,
      authorId: true,
      kind: true,
      caption: true,
      location: true,
      status: true,
      pinnedAt: true,
      archivedAt: true,
      createdAt: true,
      media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } },
      _count: { select: { likes: true, comments: true } },
      likes: { where: { userId: ownerId }, select: { userId: true } },
      saves: { where: { userId: ownerId }, select: { userId: true } },
    },
  });
  const items = presentGridRows(rows.slice(0, limit), signer);
  const last = items.at(-1);
  return {
    items,
    ...(rows.length > limit && last ? { nextCursor: encodeKeysetCursor(last.createdAt, last.id) } : {}),
  };
}

export async function deleteOwnPostTx(
  prisma: PrismaClient,
  ownerId: string,
  postId: string,
): Promise<{ orphanKeys: string[] }> {
  return prisma.$transaction(async (db: Prisma.TransactionClient) => {
    const existing = await db.post.findUnique({
      where: { id: postId },
      select: { id: true, authorId: true, media: { select: { mediaId: true } } },
    });
    if (!existing) throw new PostNotFoundError();
    if (existing.authorId !== ownerId) throw new PostForbiddenError();

    const mediaIds = existing.media.map((m) => m.mediaId);
    await db.post.delete({ where: { id: postId } });
    await db.outboxEvent.create({
      data: { topic: 'content.post.deleted.v1', aggregateId: postId, payload: { postId, authorId: ownerId } },
    });

    const orphanKeys: string[] = [];
    for (const mediaId of mediaIds) {
      const asset = await db.mediaAsset.findUnique({
        where: { id: mediaId },
        select: { id: true, objectKey: true, _count: { select: { posts: true, stories: true } } },
      });
      if (asset && asset._count.posts === 0 && asset._count.stories === 0) {
        await db.mediaAsset.delete({ where: { id: mediaId } }).catch(() => undefined);
        orphanKeys.push(asset.objectKey);
      }
    }
    return { orphanKeys };
  });
}

async function assertViewerCanAccessAuthor(
  prisma: PrismaClient,
  viewerId: string,
  authorId: string,
): Promise<void> {
  if (authorId === viewerId) return;
  const refs = await resolveSocialRefs(prisma);
  if (refs.blockTbl && UUID_RE.test(viewerId)) {
    const blocked = await prisma.$queryRawUnsafe<Array<{ hit: number }>>(
      `SELECT 1 AS hit FROM ${refs.blockTbl}
       WHERE ("sourceUserId" = $1::uuid AND "targetUserId" = $2::uuid)
          OR ("sourceUserId" = $2::uuid AND "targetUserId" = $1::uuid)
       LIMIT 1`,
      viewerId,
      authorId,
    );
    if (blocked.length > 0) throw new PostNotFoundError();
  }
  let authorPrivate = false;
  if (refs.profileTbl) {
    const prof = await prisma.$queryRawUnsafe<Array<{ isPrivate: boolean }>>(
      `SELECT "isPrivate" FROM ${refs.profileTbl} WHERE "userId" = $1::uuid LIMIT 1`,
      authorId,
    );
    if (prof[0]) authorPrivate = Boolean(prof[0].isPrivate);
    else if (refs.privacyTbl) {
      const ps = await prisma.$queryRawUnsafe<Array<{ privateAccount: boolean }>>(
        `SELECT "privateAccount" FROM ${refs.privacyTbl} WHERE "userId" = $1::uuid LIMIT 1`,
        authorId,
      );
      authorPrivate = Boolean(ps[0]?.privateAccount);
    }
  } else if (refs.privacyTbl) {
    const ps = await prisma.$queryRawUnsafe<Array<{ privateAccount: boolean }>>(
      `SELECT "privateAccount" FROM ${refs.privacyTbl} WHERE "userId" = $1::uuid LIMIT 1`,
      authorId,
    );
    authorPrivate = Boolean(ps[0]?.privateAccount);
  }
  if (!authorPrivate) return;
  if (!UUID_RE.test(viewerId) || !refs.relTbl) throw new PrivateGridForbiddenError();
  const follows = await prisma.$queryRawUnsafe<Array<{ hit: number }>>(
    `SELECT 1 AS hit FROM ${refs.relTbl}
     WHERE "sourceUserId" = $1::uuid AND "targetUserId" = $2::uuid AND status = 'FOLLOWING'
     LIMIT 1`,
    viewerId,
    authorId,
  );
  if (follows.length === 0) throw new PrivateGridForbiddenError();
}

export async function assertViewerCanAccessPost(
  prisma: PrismaClient,
  viewerId: string,
  postId: string,
): Promise<void> {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, authorId: true, status: true },
  });
  if (!post || (post.status !== 'PUBLISHED' && post.authorId !== viewerId)) {
    throw new PostNotFoundError();
  }
  await assertViewerCanAccessAuthor(prisma, viewerId, post.authorId);
}

export async function assertViewerCanAccessCommentPost(
  prisma: PrismaClient,
  viewerId: string,
  commentId: string,
): Promise<void> {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { post: { select: { authorId: true, status: true } } },
  });
  if (!comment?.post || (comment.post.status !== 'PUBLISHED' && comment.post.authorId !== viewerId)) {
    throw new PostNotFoundError();
  }
  await assertViewerCanAccessAuthor(prisma, viewerId, comment.post.authorId);
}
