import type { CallEndReason } from '@genx/shared-types';
import type { CallParticipantInfo, CallRecord } from './call-state-types.js';
import type { MessagingRealtimeServer } from './realtime.js';

type RoomEmitter = {
  to(room: string): RoomEmitter;
  emit(event: string, payload: unknown): boolean;
};

export const userRoom = (userId: string): string => `user:${userId}`;

export const fallbackParticipant = (id: string): CallParticipantInfo => ({
  id,
  username: 'member',
  name: 'Member',
  avatarObjectKey: null,
  avatarUrl: null,
});

export const callDurationSec = (call: CallRecord, endedAt: Date): number => {
  if (!call.answeredAt) return 0;
  return Math.max(0, Math.round((endedAt.valueOf() - call.answeredAt.valueOf()) / 1000));
};

export const emitToCallUsers = (
  io: MessagingRealtimeServer | undefined,
  userIds: readonly string[],
  event: string,
  payload: unknown,
): void => {
  if (!io || userIds.length === 0) return;
  let target = io as unknown as RoomEmitter;
  for (const uid of userIds) {
    target = target.to(userRoom(uid));
  }
  target.emit(event, payload);
};

export const buildIncomingCallPayload = (
  call: CallRecord,
  caller: CallParticipantInfo,
  expiresInMs: number,
) => ({
  callId: call.id,
  conversationId: call.conversationId,
  callerId: call.callerId,
  calleeId: call.calleeId,
  type: call.type,
  mode: call.mode,
  state: 'RINGING' as const,
  caller,
  startedAt: call.startedAt.toISOString(),
  expiresInMs,
});

export const buildRingingCallPayload = (
  call: CallRecord,
  peer: CallParticipantInfo,
  expiresInMs: number,
) => ({
  callId: call.id,
  conversationId: call.conversationId,
  callerId: call.callerId,
  calleeId: call.calleeId,
  type: call.type,
  mode: call.mode,
  state: 'RINGING' as const,
  peer,
  startedAt: call.startedAt.toISOString(),
  expiresInMs,
});

export const buildAcceptedCallPayload = (call: CallRecord, acceptedBy: string, answeredAt: Date) => ({
  callId: call.id,
  conversationId: call.conversationId,
  callerId: call.callerId,
  calleeId: call.calleeId,
  acceptedBy,
  type: call.type,
  mode: call.mode,
  state: 'ACTIVE' as const,
  answeredAt: answeredAt.toISOString(),
});

export const buildEndedCallPayload = (
  call: CallRecord,
  endedBy: string,
  endReason: CallEndReason,
  durationSec: number,
  endedAt: Date,
  infos: Map<string, CallParticipantInfo>,
) => ({
  callId: call.id,
  conversationId: call.conversationId,
  callerId: call.callerId,
  calleeId: call.calleeId,
  endedBy,
  type: call.type,
  mode: call.mode,
  state: 'ENDED' as const,
  endReason,
  durationSec,
  endedAt: endedAt.toISOString(),
  callerName: infos.get(call.callerId)?.name ?? 'Member',
  calleeName: infos.get(call.calleeId)?.name ?? 'Member',
});
