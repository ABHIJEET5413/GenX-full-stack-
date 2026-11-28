import type { z } from 'zod';
import type { callSignalSchema, createCallSchema, respondCallSchema } from '@genx/shared-types';

export type CreateCallInput = z.infer<typeof createCallSchema>;
export type RespondCallInput = z.infer<typeof respondCallSchema>;
export type CallSignalInput = z.infer<typeof callSignalSchema>;

export type CallParticipantRecord = { userId: string; state: string; joinedAt: Date | null; leftAt: Date | null };
export type CallSessionRecord = {
  id: string;
  initiatorId: string;
  conversationId: string | null;
  mode: string;
  status: string;
  livekitRoomName: string | null;
  startedAt: Date | null;
  answeredAt?: Date | null;
  endedAt: Date | null;
  endReason?: string | null;
  lastHeartbeatAt?: Date | null;
  createdAt: Date;
  participants: CallParticipantRecord[];
};
export type CallSignalRecord = { id: string; callId: string; senderId: string; kind: string; payload: Record<string, unknown>; createdAt: Date };
export type CallPage = { items: CallSessionRecord[]; nextCursor?: string };

export class CallNotFoundError extends Error { constructor() { super('Call session not found'); } }
export class CallAccessError extends Error { constructor() { super('Caller is not a participant in this call'); } }
export class CallBusyError extends Error {
  constructor(public readonly reason: 'CALLER_BUSY' | 'CALLEE_BUSY' = 'CALLEE_BUSY', message = 'User is on another call') {
    super(message);
  }
}

export interface CallRepository {
  createCall(initiatorId: string, input: CreateCallInput): Promise<CallSessionRecord>;
  respond(userId: string, callId: string, input: RespondCallInput): Promise<CallSessionRecord>;
  addSignal(userId: string, callId: string, input: CallSignalInput): Promise<CallSignalRecord>;
  listSignals(userId: string, callId: string, after?: string): Promise<CallSignalRecord[]>;
  getCall(userId: string, callId: string): Promise<CallSessionRecord | null>;
  listHistory(userId: string, cursor: string | undefined, limit: number): Promise<CallPage>;
  heartbeat?(userId: string, callId: string): Promise<void>;
  beaconEnd?(userId: string, callId: string, reason?: string): Promise<CallSessionRecord>;
  isReady(): Promise<boolean>;
}

export class UnavailableCallRepository implements CallRepository {
  async createCall(): Promise<CallSessionRecord> { throw new Error('CALL_PERSISTENCE_UNAVAILABLE'); }
  async respond(): Promise<CallSessionRecord> { throw new Error('CALL_PERSISTENCE_UNAVAILABLE'); }
  async addSignal(): Promise<CallSignalRecord> { throw new Error('CALL_PERSISTENCE_UNAVAILABLE'); }
  async listSignals(): Promise<CallSignalRecord[]> { throw new Error('CALL_PERSISTENCE_UNAVAILABLE'); }
  async getCall(): Promise<CallSessionRecord | null> { throw new Error('CALL_PERSISTENCE_UNAVAILABLE'); }
  async listHistory(): Promise<CallPage> { throw new Error('CALL_PERSISTENCE_UNAVAILABLE'); }
  async isReady(): Promise<boolean> { return false; }
}
