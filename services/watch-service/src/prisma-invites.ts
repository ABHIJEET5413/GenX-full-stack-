import { randomUUID } from 'node:crypto';
import { WATCH_INVITE_TTL_MS } from '@genx/shared-types';
import {
  InviteExpiredError,
  InviteNotFoundError,
  PartyEndedError,
  PartyHostOnlyError,
  PartyNotFoundError,
  type WatchInviteRespondResult,
  type WatchJoinInput,
  type WatchPartyInviteRecord,
  type WatchPartyRecord,
  type WatchPartyState,
  type WatchRespondInviteInput,
} from './repository.js';
import { toInviteRecord, toPartyRecord } from './prisma-helpers.js';
import type { PrismaRoomOpsContext } from './prisma-mutations.js';

export async function createPrismaInvites(
  ctx: PrismaRoomOpsContext,
  inviterId: string,
  partyId: string,
  recipientIds: string[],
): Promise<{ party: WatchPartyState; invites: WatchPartyInviteRecord[] }> {
  const { role } = await ctx.ensureAccess(inviterId, partyId, false);
  if (role === 'GUEST') throw new PartyHostOnlyError();
  const party = await ctx.prisma.watchParty.findUnique({ where: { id: partyId } });
  if (!party) throw new PartyNotFoundError();
  if (party.roomState !== 'ACTIVE') throw new PartyEndedError();
  const expiresAt = new Date(ctx.nowMs() + WATCH_INVITE_TTL_MS);
  const created: WatchPartyInviteRecord[] = [];
  for (const inviteeId of [...new Set(recipientIds.filter((id) => id !== inviterId))]) {
    const banned = await ctx.prisma.watchPartyBan.findUnique({ where: { partyId_userId: { partyId, userId: inviteeId } } });
    if (banned) continue;
    const row = await ctx.prisma.watchPartyInvite.upsert({
      where: { partyId_inviteeId: { partyId, inviteeId } },
      create: { id: randomUUID(), partyId, inviterId, inviteeId, status: 'PENDING', expiresAt },
      update: { inviterId, status: 'PENDING', expiresAt, respondedAt: null },
    });
    created.push(toInviteRecord(row));
  }
  return { party: await ctx.loadFullState(partyId, true), invites: created };
}

export async function getPrismaInvite(
  ctx: PrismaRoomOpsContext,
  viewerId: string,
  inviteId: string,
): Promise<{ invite: WatchPartyInviteRecord; party: WatchPartyRecord } | null> {
  const row = await ctx.prisma.watchPartyInvite.findUnique({ where: { id: inviteId }, include: { party: true } });
  if (!row || (row.inviteeId !== viewerId && row.inviterId !== viewerId)) return null;
  return { invite: toInviteRecord(row), party: toPartyRecord(row.party) };
}

export async function respondPrismaInvite(
  ctx: PrismaRoomOpsContext,
  joinParty: (userId: string, partyId: string, input?: WatchJoinInput) => Promise<WatchPartyState>,
  userId: string,
  inviteId: string,
  input: WatchRespondInviteInput,
): Promise<WatchInviteRespondResult> {
  const row = await ctx.prisma.watchPartyInvite.findUnique({ where: { id: inviteId }, include: { party: true } });
  if (!row || row.inviteeId !== userId) throw new InviteNotFoundError();
  if (row.party.roomState !== 'ACTIVE') {
    const updated = await ctx.prisma.watchPartyInvite.update({ where: { id: inviteId }, data: { status: 'ROOM_ENDED', respondedAt: new Date(ctx.nowMs()) } });
    throw new InviteExpiredError(`Room has ended (${updated.status})`);
  }
  if (row.expiresAt.getTime() <= ctx.nowMs()) {
    await ctx.prisma.watchPartyInvite.update({ where: { id: inviteId }, data: { status: 'EXPIRED', respondedAt: new Date(ctx.nowMs()) } });
    throw new InviteExpiredError('This invite has expired');
  }
  if (input.action === 'IGNORE') {
    const updated = await ctx.prisma.watchPartyInvite.update({ where: { id: inviteId }, data: { status: 'IGNORED', respondedAt: new Date(ctx.nowMs()) } });
    return { invite: toInviteRecord(updated), party: null };
  }
  const party = await joinParty(userId, row.partyId, {
    inviteId,
    ...(input.username ? { username: input.username } : {}),
    ...(input.displayName ? { displayName: input.displayName } : {}),
    ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
  });
  const updated = await ctx.prisma.watchPartyInvite.update({ where: { id: inviteId }, data: { status: 'ACCEPTED', respondedAt: new Date(ctx.nowMs()) } });
  return { invite: toInviteRecord(updated), party };
}
