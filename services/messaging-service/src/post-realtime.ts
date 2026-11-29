import type { PrismaClient } from './generated/prisma/index.js';
import type { DmReadService } from './dm-read-queries.js';

export const postRoom = (postId: string): string => `post:${postId}`;

export type PostRealtimeEventType = 'comment-new' | 'comment-deleted' | 'comment-like';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function canViewerJoinPostRoom(
  prisma: PrismaClient | undefined,
  dmReader: DmReadService | undefined,
  viewerId: string,
  postId: string,
): Promise<boolean> {
  if (!prisma || !dmReader) return true;
  if (!UUID_RE.test(viewerId) || !UUID_RE.test(postId)) return false;
  try {
    const tables = await dmReader.getTables();
    if (!tables.postTbl) return true;
    const rows = await prisma.$queryRawUnsafe<Array<{ authorId: string; status: string }>>(
      `SELECT "authorId"::text AS "authorId", status FROM ${tables.postTbl} WHERE id = $1::uuid LIMIT 1`,
      postId,
    );
    const post = rows[0];
    if (!post || (post.status !== 'PUBLISHED' && post.authorId !== viewerId)) return false;
    if (post.authorId === viewerId) return true;
    if (await dmReader.isBlockedPair(tables, viewerId, post.authorId)) return false;
    if (tables.profileTbl) {
      const profs = await prisma.$queryRawUnsafe<Array<{ isPrivate: boolean }>>(
        `SELECT COALESCE("isPrivate", false) AS "isPrivate" FROM ${tables.profileTbl} WHERE "userId" = $1::uuid LIMIT 1`,
        post.authorId,
      );
      if (profs[0]?.isPrivate) {
        if (!tables.relTbl) return false;
        const rels = await prisma.$queryRawUnsafe<Array<{ ok: number }>>(
          `SELECT 1 AS ok FROM ${tables.relTbl} WHERE "sourceUserId" = $1::uuid AND "targetUserId" = $2::uuid AND status = 'FOLLOWING' LIMIT 1`,
          viewerId,
          post.authorId,
        );
        return rels.length > 0;
      }
    }
    return true;
  } catch {
    return false;
  }
}
