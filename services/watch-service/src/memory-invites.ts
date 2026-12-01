import { randomUUID } from 'node:crypto';
import { WATCH_INVITE_TTL_MS } from '@genx/shared-types';
import {
  InviteExpiredError,
  InviteNotFoundError,
  PartyEndedError,
  PartyHostOnlyError,
  type WatchInviteRespondResult,
  type WatchJoinInput,
  type WatchPartyInviteRecord,
  type WatchPartyRecord,
  type WatchPartyState,
  type WatchRespondInviteInput,
} from './repository.js';
import type { MemoryRoomStores } from './memory-mutations.js';

export function createMemoryInvites(
  s: MemoryRoomStores,
  inviterId: string,
  role: 'HOST' | 'MODERATOR' | 'GUEST',
  partyId: string,
  recipientIds: string[],
): { party: WatchPartyState; invites: WatchPartyInviteRecord[] } {
  if (role === 'GUEST') throw new PartyHostOnlyError();
  const p = s.parties.get(partyId)!;
  if (p.roomState !== 'ACTIVE') throw new PartyEndedError();

  const now = new Date(s.nowMs());
  const expiresAt = new Date(s.nowMs() + WATCH_INVITE_TTL_MS);
  const out: WatchPartyInviteRecord[] = [];
  for (const inviteeId of [...new Set(recipientIds.filter((id) => id !== inviterId))]) {
    if (s.bans.get(partyId)?.has(inviteeId)) continue;
    const existing = [...s.invites.values()].find((i) => i.partyId === partyId && i.inviteeId === inviteeId);
    const rec: WatchPartyInviteRecord = existing
      ? { ...existing, inviterId, status: 'PENDING', expiresAt, respondedAt: null }
      : { id: randomUUID(), partyId, inviterId, inviteeId, status: 'PENDING', dmConversationId: null, dmMessageId: null, notificationId: null, expiresAt, respondedAt: null, createdAt: now };
    s.invites.set(rec.id, rec);
    out.push({ ...rec });
  }
  return { party: s.toState(partyId, true), invites: out };
}

export async function respondMemoryInvite(
  s: MemoryRoomStores,
  joinParty: (userId: string, partyId: string, input?: WatchJoinInput) => Promise<WatchPartyState>,
  userId: string,
  inviteId: string,
  input: WatchRespondInviteInput,
): Promise<WatchInviteRespondResult> {
  const inv = s.invites.get(inviteId);
  if (!inv || inv.inviteeId !== userId) throw new InviteNotFoundError();
  const p = s.parties.get(inv.partyId);
  if (!p || p.roomState !== 'ACTIVE') {
    inv.status = 'ROOM_ENDED';
    inv.respondedAt = new Date(s.nowMs());
    throw new InviteExpiredError('This watch room has ended');
  }
  if (inv.expiresAt.getTime() <= s.nowMs()) {
    inv.status = 'EXPIRED';
    inv.respondedAt = new Date(s.nowMs());
    throw new InviteExpiredError('This invite has expired');
  }
  if (input.action === 'IGNORE') {
    inv.status = 'IGNORED';
    inv.respondedAt = new Date(s.nowMs());
    return { invite: { ...inv }, party: null };
  }
  const party = await joinParty(userId, inv.partyId, {
    inviteId,
    ...(input.username ? { username: input.username } : {}),
    ...(input.displayName ? { displayName: input.displayName } : {}),
    ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
  });
  inv.status = 'ACCEPTED';
  inv.respondedAt = new Date(s.nowMs());
  return { invite: { ...inv }, party };
}

export function getMemoryInvite(
  s: MemoryRoomStores,
  viewerId: string,
  inviteId: string,
): { invite: WatchPartyInviteRecord; party: WatchPartyRecord } | null {
  const inv = s.invites.get(inviteId);
  if (!inv || (inv.inviteeId !== viewerId && inv.inviterId !== viewerId)) return null;
  const p = s.parties.get(inv.partyId);
  return p ? { invite: { ...inv }, party: { ...p } } : null;
}
