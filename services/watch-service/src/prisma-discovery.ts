import { buildCursorPage, decodeCursor } from '@genx/cursor';
import type { Prisma, PrismaClient } from './generated/prisma/index.js';
import type {
  WatchLobbyResponse,
  WatchPartyPage,
  WatchPublicQuery,
  WatchViewerContext,
} from './repository.js';
import { toPartySummary } from './prisma-helpers.js';

type PublicCursor = { activeMemberCount: number; createdAt: string; lastActivityAt: string; id: string };

export async function listPrismaPublicParties(
  prisma: PrismaClient,
  nowMs: () => number,
  viewerId: string,
  query: WatchPublicQuery,
  ctx?: WatchViewerContext,
): Promise<WatchPartyPage> {
  const blocked = [...(ctx?.blockedUserIds ?? [])];
  const key = query.cursor ? decodeCursor<PublicCursor>(query.cursor) : undefined;
  const keyDate = key ? new Date(key.createdAt) : undefined;
  const keyRecent = key ? new Date(key.lastActivityAt) : undefined;

  const cursorFilter: Prisma.WatchPartyWhereInput | undefined = key && keyDate && keyRecent
    ? query.sort === 'ACTIVE'
      ? {
          OR: [
            { activeMemberCount: { lt: key.activeMemberCount } },
            { activeMemberCount: key.activeMemberCount, createdAt: { lt: keyDate } },
            { activeMemberCount: key.activeMemberCount, createdAt: keyDate, id: { lt: key.id } },
          ],
        }
      : query.sort === 'RECENT'
        ? { OR: [{ lastActivityAt: { lt: keyRecent } }, { lastActivityAt: keyRecent, id: { lt: key.id } }] }
        : { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] }
    : undefined;

  const searchTerm = query.q?.trim();
  const where: Prisma.WatchPartyWhereInput = {
    roomState: 'ACTIVE',
    privacy: 'PUBLIC',
    locked: false,
    bans: { none: { userId: viewerId } },
    ...(blocked.length > 0 ? { hostId: { notIn: blocked } } : {}),
    ...(query.language && query.language !== 'ALL' ? { language: query.language } : {}),
    ...(query.tag && query.tag !== 'ALL' ? { tags: { array_contains: [query.tag] } } : {}),
    ...(searchTerm
      ? {
          OR: [
            { title: { contains: searchTerm, mode: 'insensitive' } },
            { videoTitle: { contains: searchTerm, mode: 'insensitive' } },
          ],
        }
      : {}),
    ...(cursorFilter ? { AND: [cursorFilter] } : {}),
  };

  const orderBy: Prisma.WatchPartyOrderByWithRelationInput[] =
    query.sort === 'ACTIVE'
      ? [{ activeMemberCount: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }]
      : query.sort === 'RECENT'
        ? [{ lastActivityAt: 'desc' }, { id: 'desc' }]
        : [{ createdAt: 'desc' }, { id: 'desc' }];

  const rows = await prisma.watchParty.findMany({
    where,
    include: { members: { where: { active: true }, orderBy: { joinedAt: 'asc' } } },
    orderBy,
    take: query.limit + 1,
  });

  const mapped = rows.map((r) => toPartySummary(r, r.members, viewerId, nowMs(), null));
  const page = buildCursorPage(mapped, query.limit, (r) => ({
    activeMemberCount: r.memberCount,
    createdAt: r.createdAt.toISOString(),
    lastActivityAt: r.lastActivityAt.toISOString(),
    id: r.id,
  }));
  return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
}

export async function getPrismaLobby(
  prisma: PrismaClient,
  nowMs: () => number,
  viewerId: string,
  ctx?: WatchViewerContext,
): Promise<WatchLobbyResponse> {
  const now = new Date(nowMs());
  const blocked = [...(ctx?.blockedUserIds ?? [])];
  const friendHosts = [...(ctx?.friendHostIds ?? [])].filter((id) => !blocked.includes(id));
  const isAnon = Boolean(ctx?.isAnonymous);

  const [invitedRows, myRows, friendRows, pubPage, livePublicCount] = await Promise.all([
    isAnon
      ? Promise.resolve([])
      : prisma.watchParty.findMany({
          where: {
            roomState: 'ACTIVE',
            bans: { none: { userId: viewerId } },
            ...(blocked.length > 0 ? { hostId: { notIn: blocked } } : {}),
            invites: { some: { inviteeId: viewerId, status: 'PENDING', expiresAt: { gt: now } } },
            members: { none: { userId: viewerId, active: true } },
          },
          include: {
            members: { where: { active: true }, orderBy: { joinedAt: 'asc' } },
            invites: { where: { inviteeId: viewerId, status: 'PENDING' }, take: 1 },
          },
          orderBy: [{ createdAt: 'desc' }],
          take: 12,
        }),
    isAnon
      ? Promise.resolve([])
      : prisma.watchParty.findMany({
          where: {
            roomState: 'ACTIVE',
            OR: [{ hostId: viewerId }, { members: { some: { userId: viewerId, active: true } } }],
          },
          include: { members: { where: { active: true }, orderBy: { joinedAt: 'asc' } } },
          orderBy: [{ lastActivityAt: 'desc' }],
          take: 6,
        }),
    isAnon || friendHosts.length === 0
      ? Promise.resolve([])
      : prisma.watchParty.findMany({
          where: {
            roomState: 'ACTIVE',
            locked: false,
            privacy: { in: ['FRIENDS', 'PUBLIC'] },
            hostId: { in: friendHosts },
            bans: { none: { userId: viewerId } },
            members: { none: { userId: viewerId, active: true } },
          },
          include: { members: { where: { active: true }, orderBy: { joinedAt: 'asc' } } },
          orderBy: [{ activeMemberCount: 'desc' }, { createdAt: 'desc' }],
          take: 16,
        }),
    listPrismaPublicParties(prisma, nowMs, viewerId, { limit: 18, sort: 'ACTIVE' }, ctx),
    prisma.watchParty.count({
      where: {
        roomState: 'ACTIVE',
        privacy: 'PUBLIC',
        locked: false,
        bans: { none: { userId: viewerId } },
        ...(blocked.length > 0 ? { hostId: { notIn: blocked } } : {}),
      },
    }),
  ]);

  return {
    invited: invitedRows.map((r) => toPartySummary(r, r.members, viewerId, nowMs(), r.invites[0] ?? null)),
    myRooms: myRows.map((r) => toPartySummary(r, r.members, viewerId, nowMs(), null)),
    friendsWatching: friendRows.map((r) => toPartySummary(r, r.members, viewerId, nowMs(), null)),
    publicRooms: pubPage.items,
    ...(pubPage.nextCursor ? { publicNextCursor: pubPage.nextCursor } : {}),
    livePublicCount,
  };
}
