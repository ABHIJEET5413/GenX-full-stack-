import type { CallEndReason, CallLifecycleState } from '@genx/shared-types';
import type { DmMessageView } from './dm-types.js';

export type CallParticipantInfo = {
  id: string;
  username: string;
  name: string;
  avatarObjectKey: string | null;
  avatarUrl: string | null;
};

export type CallRecord = {
  id: string;
  callerId: string;
  calleeId: string;
  conversationId: string | null;
  mode: 'AUDIO' | 'VIDEO';
  type: 'audio' | 'video';
  status: CallLifecycleState;
  startedAt: Date;
  answeredAt: Date | null;
  endedAt: Date | null;
  endReason: CallEndReason | null;
  lastHeartbeatAt: Date | null;
};

export type CallSignalKind = 'OFFER' | 'ANSWER' | 'ICE_CANDIDATE' | 'SCREEN_SHARE' | 'CAMERA_STATE';
export type CallNotifStatus = 'RINGING' | 'ANSWERED' | 'MISSED' | 'DECLINED' | 'CANCELED';

export type InviteDeniedCode =
  | 'INVALID_RECIPIENT'
  | 'FORBIDDEN_ANONYMOUS'
  | 'RELATIONSHIP_BLOCKED'
  | 'CONVERSATION_ACCESS_DENIED'
  | 'CONVERSATION_NOT_ACTIVE';

export interface CallStateStore {
  verifyInviteAllowed(input: { callerId: string; calleeId: string; conversationId: string }): Promise<
    | { ok: true; caller: CallParticipantInfo; callee: CallParticipantInfo }
    | { ok: false; code: InviteDeniedCode }
  >;
  expireStaleCalls(ringTimeoutMs: number, heartbeatTimeoutMs: number, now: Date): Promise<CallRecord[]>;
  findOpenCallForUser(userId: string): Promise<CallRecord | null>;
  listOpenCallsForUser(userId: string): Promise<CallRecord[]>;
  createRingingCall(input: {
    callId: string;
    callerId: string;
    calleeId: string;
    conversationId: string;
    mode: 'AUDIO' | 'VIDEO';
    now: Date;
  }): Promise<CallRecord>;
  getCall(callId: string): Promise<CallRecord | null>;
  transitionToActive(callId: string, acceptorId: string, now: Date): Promise<{ transitioned: boolean; call: CallRecord | null }>;
  transitionToEnded(callId: string, reason: CallEndReason, endedAt: Date): Promise<{ transitioned: boolean; call: CallRecord | null }>;
  touchHeartbeat(callId: string, userId: string, now: Date): Promise<boolean>;
  appendSignal(input: {
    callId: string;
    senderId: string;
    kind: CallSignalKind;
    payload: Record<string, unknown>;
    now: Date;
  }): Promise<void>;
  upsertCallNotification(input: {
    call: CallRecord;
    caller: CallParticipantInfo;
    status: CallNotifStatus;
    now: Date;
    markRead: boolean;
  }): Promise<void>;
  insertCallTimelineMessage(input: {
    call: CallRecord;
    caller: CallParticipantInfo;
    durationSec: number;
    now: Date;
  }): Promise<DmMessageView | null>;
  getParticipantInfos(userIds: string[]): Promise<Map<string, CallParticipantInfo>>;
}

export const toPublicAvatar = (objectKey: string | null): string | null =>
  objectKey && (objectKey.startsWith('http://') || objectKey.startsWith('https://')) ? objectKey : null;
