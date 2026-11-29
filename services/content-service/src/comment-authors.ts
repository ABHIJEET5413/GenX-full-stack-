import type { PrismaClient } from './generated/prisma/index.js';
import { assertViewerCanAccessPost, type MediaUrlSigner } from './profile-content.js';

export type HydratedAuthorSummary = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  avatarObjectKey?: string | null;
  verified: boolean;
  verifiedBadge: boolean;
  isPrivate: boolean;
  isFollowedByMe: boolean;
  followStatus: 'NONE' | 'PENDING' | 'FOLLOWING';
  activeStoryId: string | null;
};

export type EnrichedPostV2 = {
  id: string;
  authorId: string;
  kind: string;
  caption: string | null;
  location: string | null;
  status: string;
  hideLikeCount: boolean;
  commentsDisabled: boolean;
  pinnedAt: Date | null;
  scheduledAt: Date | null;
  createdAt: Date;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  isLikedByMe: boolean;
  likedByMe: boolean;
  isSavedByMe: boolean;
  savedByMe: boolean;
  media: Array<{
    contentType: string;
    altText: string | null;
    aspectRatio?: string | null;
    filterName?: string | null;
    coverFrameMs?: number | null;
    trimStartMs?: number | null;
    trimEndMs?: number | null;
    taggedUsers?: unknown;
    url?: string;
    objectKey?: string;
  }>;
  author: HydratedAuthorSummary;
};

type CrossSocialRefs = {
  userTbl: string | null;
  profileTbl: string | null;
  relTbl: string | null;
  mediaTbl: string | null;
};

let cachedRefs: CrossSocialRefs | null = null;
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function resolveCrossRefs(prisma: PrismaClient): Promise<CrossSocialRefs> {
  if (cachedRefs) return cachedRefs;
  try {
    const rows = await prisma.$queryRawUnsafe<CrossSocialRefs[]>(
      `SELECT
        COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END, CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS "userTbl",
        COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END, CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS "profileTbl",
        COALESCE(CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"' END, CASE WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END) AS "relTbl",
        COALESCE(CASE WHEN to_regclass('content."MediaAsset"') IS NOT NULL THEN 'content."MediaAsset"' END, CASE WHEN to_regclass('public."MediaAsset"') IS NOT NULL THEN 'public."MediaAsset"' END) AS "mediaTbl"`,
    );
    const ref = rows[0];
    if (ref && ref.userTbl) {
      cachedRefs = ref;
      return ref;
    }
  } catch {
    // Non-cross-schema or unit environment
  }
  return { userTbl: null, profileTbl: null, relTbl: null, mediaTbl: null };
}

export async function hydrateAuthors(
  prisma: PrismaClient,
  viewerId: string,
  authorIds: string[],
  signer?: MediaUrlSigner,
): Promise<Map<string, HydratedAuthorSummary>> {
  const unique = [...new Set(authorIds.filter((id) => UUID_RE.test(id)))];
  const result = new Map<string, HydratedAuthorSummary>();
  for (const id of unique) {
    result.set(id, {
      id,
      username: 'user',
      name: 'GenX user',
      avatarUrl: null,
      verified: false,
      verifiedBadge: false,
      isPrivate: false,
      isFollowedByMe: false,
      followStatus: 'NONE',
      activeStoryId: null,
    });
  }
  if (unique.length === 0) return result;
  const refs = await resolveCrossRefs(prisma);
  if (!refs.userTbl) return result;

  const profJoin = refs.profileTbl ? `LEFT JOIN ${refs.profileTbl} prof ON prof."userId" = u.id` : '';
  const mediaJoin =
    refs.profileTbl && refs.mediaTbl
      ? `LEFT JOIN ${refs.mediaTbl} ma ON ma.id = prof."avatarMediaId" AND ma.status = 'READY'`
      : '';
  const relSelect =
    refs.relTbl && UUID_RE.test(viewerId)
      ? `(SELECT rel.status FROM ${refs.relTbl} rel WHERE rel."sourceUserId" = $2::uuid AND rel."targetUserId" = u.id LIMIT 1)`
      : `NULL::text`;

  type Row = {
    id: string;
    username: string;
    name: string | null;
    avatarObjectKey: string | null;
    verifiedBadge: boolean;
    isPrivate: boolean;
    followStatus: string | null;
  };
  const params: unknown[] = refs.relTbl && UUID_RE.test(viewerId) ? [unique, viewerId] : [unique];
  const rows = await prisma
    .$queryRawUnsafe<Row[]>(
      `SELECT
        u.id::text AS id,
        u.username,
        COALESCE(${refs.profileTbl ? "NULLIF(TRIM(prof.\"displayName\"), '')," : ''} NULLIF(TRIM(u.name), ''), u.username) AS name,
        ${refs.profileTbl && refs.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
        ${refs.profileTbl ? 'COALESCE(prof."verifiedBadge", false)' : 'false'} AS "verifiedBadge",
        ${refs.profileTbl ? 'COALESCE(prof."isPrivate", false)' : 'false'} AS "isPrivate",
        ${relSelect} AS "followStatus"
       FROM ${refs.userTbl} u
       ${profJoin}
       ${mediaJoin}
       WHERE u.id::text = ANY($1::text[])`,
      ...params,
    )
    .catch(() => []);

  const now = new Date();
  const activeStories = await prisma.story
    .findMany({
      where: { authorId: { in: unique }, expiresAt: { gt: now } },
      orderBy: [{ createdAt: 'desc' }],
      select: { id: true, authorId: true },
    })
    .catch(() => []);
  const storyByAuthor = new Map<string, string>();
  for (const st of activeStories) {
    if (!storyByAuthor.has(st.authorId)) storyByAuthor.set(st.authorId, st.id);
  }

  for (const row of rows) {
    const status =
      row.followStatus === 'FOLLOWING' ? 'FOLLOWING' : row.followStatus === 'PENDING' ? 'PENDING' : 'NONE';
    const avatarUrl = row.avatarObjectKey && signer ? signer.createDownload(row.avatarObjectKey) : null;
    result.set(row.id, {
      id: row.id,
      username: row.username,
      name: row.name || row.username,
      avatarUrl,
      ...(row.avatarObjectKey ? { avatarObjectKey: row.avatarObjectKey } : {}),
      verified: Boolean(row.verifiedBadge),
      verifiedBadge: Boolean(row.verifiedBadge),
      isPrivate: Boolean(row.isPrivate),
      isFollowedByMe: status === 'FOLLOWING',
      followStatus: status,
      activeStoryId: storyByAuthor.get(row.id) ?? null,
    });
  }
  return result;
}

export async function getEnrichedPostV2(
  prisma: PrismaClient,
  postId: string,
  viewerId: string,
  signer?: MediaUrlSigner,
): Promise<EnrichedPostV2 | null> {
  await assertViewerCanAccessPost(prisma, viewerId, postId);
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: {
      id: true,
      authorId: true,
      kind: true,
      caption: true,
      location: true,
      status: true,
      hideLikeCount: true,
      commentsDisabled: true,
      pinnedAt: true,
      scheduledAt: true,
      createdAt: true,
      likeCount: true,
      commentCount: true,
      shareCount: true,
      media: {
        orderBy: { ordinal: 'asc' },
        select: {
          altText: true,
          aspectRatio: true,
          filterName: true,
          coverFrameMs: true,
          trimStartMs: true,
          trimEndMs: true,
          taggedUsers: true,
          media: { select: { objectKey: true, contentType: true } },
        },
      },
      _count: { select: { likes: true } },
      likes: { where: { userId: viewerId }, select: { userId: true } },
      saves: { where: { userId: viewerId }, select: { userId: true } },
    },
  });
  if (!post || (post.status !== 'PUBLISHED' && post.authorId !== viewerId)) return null;
  const activeCommentCount = await prisma.comment.count({ where: { postId, deletedAt: null } });
  const authors = await hydrateAuthors(prisma, viewerId, [post.authorId], signer);
  const author = authors.get(post.authorId)!;
  const liked = post.likes.length > 0;
  const saved = post.saves.length > 0;
  const likeCount = Math.max(post.likeCount, post._count.likes);

  const hideLikeCount = Boolean((post as { hideLikeCount?: boolean }).hideLikeCount);
  const commentsDisabled = Boolean((post as { commentsDisabled?: boolean }).commentsDisabled);

  return {
    id: post.id,
    authorId: post.authorId,
    kind: post.kind,
    caption: post.caption,
    location: post.location,
    status: post.status,
    hideLikeCount,
    commentsDisabled,
    pinnedAt: post.pinnedAt,
    scheduledAt: post.scheduledAt,
    createdAt: post.createdAt,
    likeCount: hideLikeCount && post.authorId !== viewerId ? 0 : likeCount,
    commentCount: activeCommentCount,
    shareCount: post.shareCount,
    isLikedByMe: liked,
    likedByMe: liked,
    isSavedByMe: saved,
    savedByMe: saved,
    media: post.media.map((m) => ({
      contentType: m.media.contentType,
      altText: m.altText,
      ...(m.aspectRatio ? { aspectRatio: m.aspectRatio } : {}),
      ...(m.filterName ? { filterName: m.filterName } : {}),
      ...(m.coverFrameMs !== null && m.coverFrameMs !== undefined ? { coverFrameMs: m.coverFrameMs } : {}),
      ...(m.trimStartMs !== null && m.trimStartMs !== undefined ? { trimStartMs: m.trimStartMs } : {}),
      ...(m.trimEndMs !== null && m.trimEndMs !== undefined ? { trimEndMs: m.trimEndMs } : {}),
      ...(m.taggedUsers ? { taggedUsers: m.taggedUsers } : {}),
      ...(signer ? { url: signer.createDownload(m.media.objectKey) } : { objectKey: m.media.objectKey }),
    })),
    author,
  };
}

export async function validateAndIncrementShareCount(
  prisma: PrismaClient,
  viewerId: string,
  postId: string,
  incrementBy: number,
): Promise<{ ok: true; postId: string; shareCount: number }> {
  await assertViewerCanAccessPost(prisma, viewerId, postId);
  const updated = await prisma.post.update({
    where: { id: postId },
    data: { shareCount: { increment: Math.max(1, incrementBy) } },
    select: { shareCount: true },
  });
  return { ok: true, postId, shareCount: updated.shareCount };
}
