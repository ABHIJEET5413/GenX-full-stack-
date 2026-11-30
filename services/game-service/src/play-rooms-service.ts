import crypto from 'node:crypto';
import type { PlayGameKey } from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';

export interface PlayRoomView {
  id: string;
  code: string;
  realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
  gameKey: PlayGameKey;
  hostUserId: string;
  guestUserId: string | null;
  status: string;
  createdAt: string;
}

export interface PlayInviteView {
  id: string;
  roomId: string;
  roomCode: string;
  fromUserId: string;
  fromUsername: string;
  toUserId: string;
  realm: string;
  gameKey: string;
  status: string;
  createdAt: string;
}

export class PlayNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PlayNotFoundError';
  }
}

const makeRoomCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i += 1) {
    out += chars[(bytes[i] ?? 0) % chars.length];
  }
  return out;
};

const toRoomView = (room: {
  id: string;
  code: string;
  realm: string;
  gameKey: string;
  hostUserId: string;
  guestUserId: string | null;
  status: string;
  createdAt: Date;
}): PlayRoomView => ({
  id: room.id,
  code: room.code,
  realm: room.realm as PlayRoomView['realm'],
  gameKey: room.gameKey as PlayGameKey,
  hostUserId: room.hostUserId,
  guestUserId: room.guestUserId,
  status: room.status,
  createdAt: room.createdAt.toISOString(),
});

export async function createPlayRoom(
  prisma: PrismaClient,
  userId: string,
  input: {
    realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
    gameKey: PlayGameKey;
    inviteeUserId?: string | undefined;
    fromUsername?: string | undefined;
  },
): Promise<{ room: PlayRoomView; inviteId?: string | undefined }> {
  const room = await prisma.playRoom.create({
    data: {
      id: crypto.randomUUID(),
      code: makeRoomCode(),
      realm: input.realm,
      gameKey: input.gameKey,
      hostUserId: userId,
      status: 'WAITING',
      state: {},
    },
  });
  let inviteId: string | undefined;
  if (input.inviteeUserId && input.inviteeUserId !== userId) {
    const inv = await prisma.playInvite.create({
      data: {
        id: crypto.randomUUID(),
        roomId: room.id,
        fromUserId: userId,
        fromUsername: input.fromUsername ?? null,
        toUserId: input.inviteeUserId,
        realm: input.realm,
        gameKey: input.gameKey,
        status: 'PENDING',
      },
    });
    inviteId = inv.id;
  }
  return { room: toRoomView(room), inviteId };
}

export async function joinPlayRoomByCode(prisma: PrismaClient, userId: string, code: string): Promise<PlayRoomView> {
  const room = await prisma.playRoom.findUnique({ where: { code: code.trim().toUpperCase() } });
  if (!room) throw new PlayNotFoundError('Room code not found.');
  const updated =
    room.hostUserId === userId || room.guestUserId === userId
      ? room
      : await prisma.playRoom.update({ where: { id: room.id }, data: { guestUserId: userId, status: 'ACTIVE' } });
  return toRoomView(updated);
}

export async function listPendingPlayInvites(prisma: PrismaClient, userId: string): Promise<PlayInviteView[]> {
  const rows = await prisma.playInvite.findMany({
    where: { toUserId: userId, status: 'PENDING' },
    include: { room: true },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
  return rows.map((inv) => ({
    id: inv.id,
    roomId: inv.roomId,
    roomCode: inv.room.code,
    fromUserId: inv.fromUserId,
    fromUsername: inv.fromUsername || `player_${inv.fromUserId.slice(0, 6)}`,
    toUserId: inv.toUserId,
    realm: inv.realm,
    gameKey: inv.gameKey,
    status: inv.status,
    createdAt: inv.createdAt.toISOString(),
  }));
}

export async function respondPlayInvite(
  prisma: PrismaClient,
  userId: string,
  inviteId: string,
  action: 'ACCEPT' | 'DECLINE',
): Promise<{ status: string; room?: PlayRoomView | undefined }> {
  const inv = await prisma.playInvite.findUnique({ where: { id: inviteId }, include: { room: true } });
  if (!inv || inv.toUserId !== userId) throw new PlayNotFoundError('Invite not found.');
  const nextStatus = action === 'ACCEPT' ? 'ACCEPTED' : 'DECLINED';
  await prisma.playInvite.update({ where: { id: inv.id }, data: { status: nextStatus } });
  if (action === 'DECLINE') return { status: nextStatus };
  const updated = await prisma.playRoom.update({
    where: { id: inv.roomId },
    data: { guestUserId: userId, status: 'ACTIVE' },
  });
  return { status: nextStatus, room: toRoomView(updated) };
}

export async function matchmakePlayRoom(
  prisma: PrismaClient,
  userId: string,
  realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW',
  gameKey: PlayGameKey,
): Promise<{ matched: boolean; room: PlayRoomView }> {
  const waiting = await prisma.playRoom.findFirst({
    where: { realm, gameKey, status: 'WAITING', guestUserId: null, hostUserId: { not: userId } },
    orderBy: { createdAt: 'asc' },
  });
  if (waiting) {
    const matched = await prisma.playRoom.update({
      where: { id: waiting.id },
      data: { guestUserId: userId, status: 'ACTIVE' },
    });
    return { matched: true, room: toRoomView(matched) };
  }
  const { room } = await createPlayRoom(prisma, userId, { realm, gameKey });
  return { matched: false, room };
}
