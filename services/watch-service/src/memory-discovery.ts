import {
  WATCH_MAX_ACTIVE_CAMERAS,
  WATCH_MAX_ACTIVE_MICS,
  WATCH_MAX_PARTICIPANTS,
  WATCH_MAX_QUEUE_ITEMS,
} from '@genx/shared-types';
import { buildCursorPage, decodeCursor } from '@genx/cursor';
import {
  computeEffectivePositionMs,
  type WatchAvatarPreview,
  type WatchLobbyResponse,
  type WatchPartyInviteRecord,
  type WatchPartyMemberRecord,
  type WatchPartyPage,
  type WatchPartyRecord,
  type WatchPartySummary,
  type WatchPublicQuery,
  type WatchViewerContext,
} from './repository.js';

export interface MemoryDiscoveryStores {
  parties: Map<string, WatchPartyRecord>;
  members: Map<string, WatchPartyMemberRecord[]>;
  invites: Map<string, WatchPartyInviteRecord>;
  bans: Map<string, Set<string>>;
  nowMs: () => number;
}

type PublicCursor = { activeMemberCount: number; createdAt: string; lastActivityAt: string; id: string };

export function toMemorySummary(
  s: MemoryDiscoveryStores,
  p: WatchPartyRecord,
  viewerId: string,
  myInv?: WatchPartyInviteRecord | null,
): WatchPartySummary {
  const active = (s.members.get(p.id) ?? []).filter((m) => m.active);
  const hostMember = active.find((m) => m.userId === p.hostId) ?? (s.members.get(p.id) ?? []).find((m) => m.userId === p.hostId);
  const host: WatchAvatarPreview = {
    userId: p.hostId,
    username: hostMember?.username ?? `user_${p.hostId.slice(0, 6)}`,
    displayName: hostMember?.displayName ?? `Host`,
    avatarUrl: hostMember?.avatarUrl ?? null,
  };
  const participantPreviews: WatchAvatarPreview[] = active.slice(0, 5).map((m) => ({
    userId: m.userId,
    username: m.username,
    displayName: m.displayName,
    avatarUrl: m.avatarUrl,
  }));
  return {
    ...p,
    // Never leak private shareCode into lobby discovery cards.
    shareCode: p.hostId === viewerId ? p.shareCode : null,
    effectivePositionMs: computeEffectivePositionMs(p, s.nowMs()),
    memberCount: active.length,
    activeMicCount: active.filter((m) => m.micEnabled).length,
    host,
    participantPreviews,
    myInviteId: myInv?.id ?? null,
    myInviteStatus: myInv?.status ?? null,
    myInviteExpiresAt: myInv?.expiresAt ?? null,
    limits: {
      maxParticipants: WATCH_MAX_PARTICIPANTS,
      maxActiveCameras: WATCH_MAX_ACTIVE_CAMERAS,
      maxActiveMics: WATCH_MAX_ACTIVE_MICS,
      maxQueueItems: WATCH_MAX_QUEUE_ITEMS,
    },
  };
}

function isRoomVisibleInPublic(
  s: MemoryDiscoveryStores,
  p: WatchPartyRecord,
  viewerId: string,
  blocked: Set<string>,
  query: WatchPublicQuery,
): boolean {
  if (p.roomState !== 'ACTIVE' || p.privacy !== 'PUBLIC' || p.locked) return false;
  if (s.bans.get(p.id)?.has(viewerId)) return false;
  if (blocked.has(p.hostId)) return false;
  if (query.tag && query.tag !== 'ALL') {
    const t = query.tag.toLowerCase();
    if (!p.tags.some((x) => x.toLowerCase() === t)) return false;
  }
  if (query.language && query.language !== 'ALL' && p.language.toLowerCase() !== query.language.toLowerCase()) {
    return false;
  }
  if (query.q?.trim()) {
    const q = query.q.trim().toLowerCase();
    const hostMember = (s.members.get(p.id) ?? []).find((m) => m.userId === p.hostId);
    const hay = `${p.title} ${p.videoTitle} ${p.tags.join(' ')} ${hostMember?.displayName ?? ''} ${hostMember?.username ?? ''}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

export function listMemoryPublicParties(
  s: MemoryDiscoveryStores,
  viewerId: string,
  query: WatchPublicQuery,
  ctx?: WatchViewerContext,
): WatchPartyPage {
  const blocked = new Set(ctx?.blockedUserIds ?? []);
  const key = query.cursor ? decodeCursor<PublicCursor>(query.cursor) : undefined;
  let rows = [...s.parties.values()]
    .filter((p) => isRoomVisibleInPublic(s, p, viewerId, blocked, query))
    .map((p) => toMemorySummary(s, p, viewerId, null));

  rows.sort((a, b) => {
    if (query.sort === 'ACTIVE') {
      if (b.memberCount !== a.memberCount) return b.memberCount - a.memberCount;
      if (b.createdAt.getTime() !== a.createdAt.getTime()) return b.createdAt.getTime() - a.createdAt.getTime();
      return b.id.localeCompare(a.id);
    }
    if (query.sort === 'RECENT') {
      if (b.lastActivityAt.getTime() !== a.lastActivityAt.getTime()) return b.lastActivityAt.getTime() - a.lastActivityAt.getTime();
      return b.id.localeCompare(a.id);
    }
    if (b.createdAt.getTime() !== a.createdAt.getTime()) return b.createdAt.getTime() - a.createdAt.getTime();
    return b.id.localeCompare(a.id);
  });

  if (key) {
    const keyCreatedMs = new Date(key.createdAt).getTime();
    const keyRecentMs = new Date(key.lastActivityAt).getTime();
    rows = rows.filter((r) => {
      if (query.sort === 'ACTIVE') {
        if (r.memberCount !== key.activeMemberCount) return r.memberCount < key.activeMemberCount;
        if (r.createdAt.getTime() !== keyCreatedMs) return r.createdAt.getTime() < keyCreatedMs;
        return r.id.localeCompare(key.id) < 0;
      }
      if (query.sort === 'RECENT') {
        if (r.lastActivityAt.getTime() !== keyRecentMs) return r.lastActivityAt.getTime() < keyRecentMs;
        return r.id.localeCompare(key.id) < 0;
      }
      if (r.createdAt.getTime() !== keyCreatedMs) return r.createdAt.getTime() < keyCreatedMs;
      return r.id.localeCompare(key.id) < 0;
    });
  }

  const page = buildCursorPage(rows.slice(0, query.limit + 1), query.limit, (r) => ({
    activeMemberCount: r.memberCount,
    createdAt: r.createdAt.toISOString(),
    lastActivityAt: r.lastActivityAt.toISOString(),
    id: r.id,
  }));
  return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
}

export function getMemoryLobby(
  s: MemoryDiscoveryStores,
  viewerId: string,
  ctx?: WatchViewerContext,
): WatchLobbyResponse {
  const now = s.nowMs();
  const blocked = new Set(ctx?.blockedUserIds ?? []);
  const friendHosts = new Set(ctx?.friendHostIds ?? []);
  const isAnon = Boolean(ctx?.isAnonymous);

  const invited: WatchPartySummary[] = [];
  const myRooms: WatchPartySummary[] = [];
  const friendsWatching: WatchPartySummary[] = [];

  if (!isAnon) {
    for (const p of s.parties.values()) {
      if (p.roomState !== 'ACTIVE') continue;
      if (s.bans.get(p.id)?.has(viewerId)) continue;
      if (blocked.has(p.hostId)) continue;

      const members = s.members.get(p.id) ?? [];
      const isActiveMember = members.some((m) => m.userId === viewerId && m.active);
      const pendingInv = [...s.invites.values()].find(
        (i) => i.partyId === p.id && i.inviteeId === viewerId && i.status === 'PENDING' && i.expiresAt.getTime() > now,
      );

      if (pendingInv && !isActiveMember) {
        invited.push(toMemorySummary(s, p, viewerId, pendingInv));
      } else if (isActiveMember || p.hostId === viewerId) {
        myRooms.push(toMemorySummary(s, p, viewerId, null));
      } else if (
        !p.locked &&
        friendHosts.has(p.hostId) &&
        (p.privacy === 'FRIENDS' || p.privacy === 'PUBLIC')
      ) {
        friendsWatching.push(toMemorySummary(s, p, viewerId, null));
      }
    }
  }

  invited.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  myRooms.sort((a, b) => b.lastActivityAt.getTime() - a.lastActivityAt.getTime());
  friendsWatching.sort((a, b) => b.memberCount - a.memberCount || b.createdAt.getTime() - a.createdAt.getTime());

  const pubPage = listMemoryPublicParties(s, viewerId, { limit: 18, sort: 'ACTIVE' }, ctx);
  const livePublicCount = [...s.parties.values()].filter(
    (p) => p.roomState === 'ACTIVE' && p.privacy === 'PUBLIC' && !p.locked && !blocked.has(p.hostId) && !s.bans.get(p.id)?.has(viewerId),
  ).length;

  return {
    invited,
    myRooms,
    friendsWatching,
    publicRooms: pubPage.items,
    ...(pubPage.nextCursor ? { publicNextCursor: pubPage.nextCursor } : {}),
    livePublicCount,
  };
}
