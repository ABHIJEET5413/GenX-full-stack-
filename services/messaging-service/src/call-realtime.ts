import { randomUUID } from 'node:crypto';
import {
  callActionIdSchema,
  callEndSocketSchema,
  callInvitePayloadSchema,
  callSignalSocketSchema,
  type CallEndReason,
} from '@genx/shared-types';
import type { Socket } from 'socket.io';
import {
  buildAcceptedCallPayload,
  buildEndedCallPayload,
  buildIncomingCallPayload,
  buildRingingCallPayload,
  callDurationSec,
  emitToCallUsers,
  fallbackParticipant,
} from './call-realtime-events.js';
import type { CallParticipantInfo, CallRecord, CallStateStore } from './call-state-types.js';
import { InMemoryRateLimiter } from '@genx/resilience';
import type { MessagingRealtimeServer } from './realtime.js';

export type CallCoordinatorOptions = {
  ringTimeoutMs?: number | undefined;
  disconnectGraceMs?: number | undefined;
  heartbeatTimeoutMs?: number | undefined;
  sweepIntervalMs?: number | undefined;
  rateLimiter?: InMemoryRateLimiter | undefined;
};

type CallCallbackResult =
  | { ok: true; [key: string]: unknown }
  | { ok: false; code: string; message?: string; [key: string]: unknown };

export class DmCallCoordinator {
  private io: MessagingRealtimeServer | undefined;
  private readonly ringTimeoutMs: number;
  private readonly disconnectGraceMs: number;
  private readonly heartbeatTimeoutMs: number;
  private readonly rateLimiter: InMemoryRateLimiter;
  private readonly ringTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly disconnectTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly sweepTimer: ReturnType<typeof setInterval>;

  constructor(
    private readonly store: CallStateStore,
    options: CallCoordinatorOptions = {},
  ) {
    this.ringTimeoutMs = options.ringTimeoutMs ?? 45_000;
    this.disconnectGraceMs = options.disconnectGraceMs ?? 10_000;
    this.heartbeatTimeoutMs = options.heartbeatTimeoutMs ?? 30_000;
    this.rateLimiter = options.rateLimiter ?? new InMemoryRateLimiter();
    this.sweepTimer = setInterval(() => {
      void this.expireAndBroadcast(new Date()).catch(() => undefined);
    }, options.sweepIntervalMs ?? 5_000);
    this.sweepTimer.unref();
  }

  attachIo(io: MessagingRealtimeServer): void {
    this.io = io;
  }

  dispose(): void {
    clearInterval(this.sweepTimer);
    for (const timer of this.ringTimers.values()) clearTimeout(timer);
    this.ringTimers.clear();
    for (const timer of this.disconnectTimers.values()) clearTimeout(timer);
    this.disconnectTimers.clear();
  }

  bindSocket(socket: Socket): void {
    const userId = (socket.data as { userId?: string }).userId;
    if (!userId) return;
    this.cancelDisconnectGrace(userId);
    void this.emitPendingIncomingOnConnect(socket, userId).catch(() => undefined);

    const reply = (cb: ((res: CallCallbackResult) => void) | undefined, res: CallCallbackResult): void => {
      if (typeof cb === 'function') cb(res);
    };

    socket.on('call:invite', async (input: unknown, cb?: (res: CallCallbackResult) => void) => {
      const parsed = callInvitePayloadSchema.safeParse(input);
      if (!parsed.success) return reply(cb, { ok: false, code: 'INVALID_INPUT' });
      const calleeId = parsed.data.calleeId ?? parsed.data.recipientId ?? '';
      reply(cb, await this.handleInvite(userId, calleeId, parsed.data.conversationId, parsed.data.type));
    });

    socket.on('call:accept', async (input: unknown, cb?: (res: CallCallbackResult) => void) => {
      const parsed = callActionIdSchema.safeParse(input);
      if (!parsed.success) return reply(cb, { ok: false, code: 'INVALID_INPUT' });
      reply(cb, await this.handleAccept(userId, parsed.data.callId));
    });

    socket.on('call:decline', async (input: unknown, cb?: (res: CallCallbackResult) => void) => {
      const parsed = callActionIdSchema.safeParse(input);
      if (!parsed.success) return reply(cb, { ok: false, code: 'INVALID_INPUT' });
      reply(cb, await this.handleEnd(userId, parsed.data.callId, 'DECLINED'));
    });

    socket.on('call:cancel', async (input: unknown, cb?: (res: CallCallbackResult) => void) => {
      const parsed = callActionIdSchema.safeParse(input);
      if (!parsed.success) return reply(cb, { ok: false, code: 'INVALID_INPUT' });
      reply(cb, await this.handleEnd(userId, parsed.data.callId, 'CANCELED'));
    });

    socket.on('call:end', async (input: unknown, cb?: (res: CallCallbackResult) => void) => {
      const parsed = callEndSocketSchema.safeParse(input);
      if (!parsed.success) return reply(cb, { ok: false, code: 'INVALID_INPUT' });
      reply(cb, await this.handleEnd(userId, parsed.data.callId, parsed.data.reason));
    });

    socket.on('call:signal', async (input: unknown, cb?: (res: CallCallbackResult) => void) => {
      const parsed = callSignalSocketSchema.safeParse(input);
      if (!parsed.success) return reply(cb, { ok: false, code: 'INVALID_INPUT' });
      reply(cb, await this.handleSignal(userId, parsed.data.callId, parsed.data.kind, parsed.data.payload));
    });

    socket.on('call:heartbeat', async (input: unknown, cb?: (res: CallCallbackResult) => void) => {
      const parsed = callActionIdSchema.safeParse(input);
      if (!parsed.success) return reply(cb, { ok: false, code: 'INVALID_INPUT' });
      const ok = await this.store.touchHeartbeat(parsed.data.callId, userId, new Date());
      reply(cb, ok ? { ok: true, serverTime: new Date().toISOString() } : { ok: false, code: 'CALL_NOT_FOUND' });
    });

    socket.on('disconnect', () => {
      this.scheduleDisconnectGrace(userId, socket.id);
    });
  }

  async handleInvite(
    callerId: string,
    calleeId: string,
    conversationId: string,
    type: 'audio' | 'video',
  ): Promise<CallCallbackResult> {
    const limit = this.rateLimiter.consume(`call:invite:${callerId}`, 10, 60_000);
    if (!limit.allowed) return { ok: false, code: 'RATE_LIMITED', retryAfterSeconds: limit.retryAfterSeconds };

    const check = await this.store.verifyInviteAllowed({ callerId, calleeId, conversationId });
    if (!check.ok) return { ok: false, code: check.code };

    const now = new Date();
    await this.expireAndBroadcast(now);
    const [callerOpen, calleeOpen] = await Promise.all([
      this.store.findOpenCallForUser(callerId),
      this.store.findOpenCallForUser(calleeId),
    ]);
    if (callerOpen) return { ok: false, code: 'CALLER_BUSY' };
    if (calleeOpen) return { ok: false, code: 'CALLEE_BUSY' };

    const callId = randomUUID();
    const mode = type === 'video' ? 'VIDEO' : 'AUDIO';
    const call = await this.store.createRingingCall({ callId, callerId, calleeId, conversationId, mode, now });
    await this.store.upsertCallNotification({ call, caller: check.caller, status: 'RINGING', now, markRead: false });

    this.armRingTimeout(callId, callerId);
    emitToCallUsers(this.io, [calleeId], 'call:incoming', buildIncomingCallPayload(call, check.caller, this.ringTimeoutMs));
    emitToCallUsers(this.io, [callerId], 'call:ringing', buildRingingCallPayload(call, check.callee, this.ringTimeoutMs));
    emitToCallUsers(this.io, [calleeId], 'notification:updated', { type: 'CALL', callId, status: 'RINGING' });

    return {
      ok: true,
      call: {
        id: call.id,
        callId: call.id,
        conversationId,
        callerId,
        calleeId,
        type,
        mode,
        status: 'RINGING',
        startedAt: call.startedAt.toISOString(),
        peer: check.callee,
      },
    };
  }

  async handleAccept(userId: string, callId: string): Promise<CallCallbackResult> {
    const existing = await this.store.getCall(callId);
    if (!existing) return { ok: false, code: 'CALL_NOT_FOUND' };
    if (existing.calleeId !== userId) return { ok: false, code: 'CALL_ACCEPT_FORBIDDEN' };
    if (existing.status === 'ENDED') return { ok: false, code: 'CALL_ALREADY_ENDED' };

    const now = new Date();
    const { transitioned, call } = await this.store.transitionToActive(callId, userId, now);
    if (!call || call.status === 'ENDED') return { ok: false, code: 'CALL_ALREADY_ENDED' };

    this.clearRingTimer(callId);
    if (transitioned) {
      const infos = await this.store.getParticipantInfos([call.callerId, call.calleeId]);
      const caller = infos.get(call.callerId) ?? fallbackParticipant(call.callerId);
      await this.store.upsertCallNotification({ call, caller, status: 'ANSWERED', now, markRead: true });
      emitToCallUsers(this.io, [call.callerId, call.calleeId], 'call:accepted', buildAcceptedCallPayload(call, userId, call.answeredAt ?? now));
      emitToCallUsers(this.io, [call.calleeId], 'notification:updated', { type: 'CALL', callId: call.id, status: 'ANSWERED' });
    }
    return { ok: true, callId: call.id, status: call.status, answeredAt: (call.answeredAt ?? now).toISOString() };
  }

  async handleEnd(userId: string, callId: string, requestedReason?: CallEndReason): Promise<CallCallbackResult> {
    const call = await this.store.getCall(callId);
    if (!call) return { ok: false, code: 'CALL_NOT_FOUND' };
    if (call.callerId !== userId && call.calleeId !== userId) return { ok: false, code: 'CALL_ACCESS_DENIED' };

    const effectiveReason = this.resolveEndReason(call, userId, requestedReason);
    const result = await this.finalizeEnd(call.id, effectiveReason, userId);
    return { ok: true, callId: call.id, status: 'ENDED', endReason: result.endReason, durationSec: result.durationSec };
  }

  async handleSignal(
    senderId: string,
    callId: string,
    kind: 'OFFER' | 'ANSWER' | 'ICE_CANDIDATE' | 'SCREEN_SHARE' | 'CAMERA_STATE',
    payload: Record<string, unknown>,
  ): Promise<CallCallbackResult> {
    const call = await this.store.getCall(callId);
    if (!call) return { ok: false, code: 'CALL_NOT_FOUND' };
    if (call.callerId !== senderId && call.calleeId !== senderId) return { ok: false, code: 'CALL_ACCESS_DENIED' };
    if (call.status === 'ENDED') return { ok: false, code: 'CALL_ALREADY_ENDED' };

    const now = new Date();
    await this.store.appendSignal({ callId, senderId, kind, payload, now });
    const peerId = senderId === call.callerId ? call.calleeId : call.callerId;
    emitToCallUsers(this.io, [peerId], 'call:signal', { callId, senderId, kind, payload, createdAt: now.toISOString() });
    return { ok: true };
  }

  async syncExternalEvent(callId: string, actorId?: string): Promise<{ ok: boolean }> {
    const call = await this.store.getCall(callId);
    if (!call) return { ok: false };
    const now = new Date();
    const infos = await this.store.getParticipantInfos([call.callerId, call.calleeId]);
    const caller = infos.get(call.callerId) ?? fallbackParticipant(call.callerId);
    const peer = infos.get(call.calleeId) ?? fallbackParticipant(call.calleeId);
    if (call.status === 'RINGING') {
      if (!this.ringTimers.has(call.id)) this.armRingTimeout(call.id, call.callerId);
      await this.store.upsertCallNotification({ call, caller, status: 'RINGING', now, markRead: false });
      emitToCallUsers(this.io, [call.calleeId], 'call:incoming', buildIncomingCallPayload(call, caller, this.ringTimeoutMs));
      emitToCallUsers(this.io, [call.callerId], 'call:ringing', buildRingingCallPayload(call, peer, this.ringTimeoutMs));
      emitToCallUsers(this.io, [call.calleeId], 'notification:updated', { type: 'CALL', callId: call.id, status: 'RINGING' });
      return { ok: true };
    }
    if (call.status === 'ACTIVE') {
      this.clearRingTimer(call.id);
      await this.store.upsertCallNotification({ call, caller, status: 'ANSWERED', now, markRead: true });
      emitToCallUsers(this.io, [call.callerId, call.calleeId], 'call:accepted', buildAcceptedCallPayload(call, actorId ?? call.calleeId, call.answeredAt ?? now));
      emitToCallUsers(this.io, [call.calleeId], 'notification:updated', { type: 'CALL', callId: call.id, status: 'ANSWERED' });
      return { ok: true };
    }
    await this.publishEndedArtifacts(call, actorId ?? call.callerId, infos, call.endedAt ?? now);
    return { ok: true };
  }

  private async emitPendingIncomingOnConnect(socket: Socket, userId: string): Promise<void> {
    const open = await this.store.listOpenCallsForUser(userId);
    const now = Date.now();
    for (const call of open) {
      if (call.status !== 'RINGING' || call.calleeId !== userId) continue;
      const remaining = this.ringTimeoutMs - (now - call.startedAt.valueOf());
      if (remaining <= 0) continue;
      const infos = await this.store.getParticipantInfos([call.callerId]);
      const caller = infos.get(call.callerId) ?? fallbackParticipant(call.callerId);
      socket.emit('call:incoming', buildIncomingCallPayload(call, caller, remaining));
    }
  }

  private resolveEndReason(call: CallRecord, actorId: string, requested?: CallEndReason): CallEndReason {
    if (call.status === 'ENDED' && call.endReason) return call.endReason;
    if (call.status === 'RINGING') {
      if (requested === 'MISSED' || requested === 'DISCONNECTED' || requested === 'FAILED') return requested;
      if (requested === 'DECLINED' && actorId === call.calleeId) return 'DECLINED';
      if (requested === 'CANCELED' && actorId === call.callerId) return 'CANCELED';
      return actorId === call.callerId ? 'CANCELED' : 'DECLINED';
    }
    return requested === 'DISCONNECTED' || requested === 'FAILED' ? requested : 'COMPLETED';
  }

  private async finalizeEnd(callId: string, reason: CallEndReason, actorId: string): Promise<{ endReason: CallEndReason; durationSec: number }> {
    this.clearRingTimer(callId);
    const now = new Date();
    const { transitioned, call } = await this.store.transitionToEnded(callId, reason, now);
    if (!call) return { endReason: reason, durationSec: 0 };
    const endedAt = call.endedAt ?? now;
    const durationSec = callDurationSec(call, endedAt);
    const infos = await this.store.getParticipantInfos([call.callerId, call.calleeId]);
    if (transitioned) {
      await this.publishEndedArtifacts(call, actorId, infos, endedAt);
    } else {
      emitToCallUsers(this.io, [actorId], 'call:ended', buildEndedCallPayload(call, actorId, call.endReason ?? reason, durationSec, endedAt, infos));
    }
    return { endReason: call.endReason ?? reason, durationSec };
  }

  private async publishEndedArtifacts(call: CallRecord, endedBy: string, infos: Map<string, CallParticipantInfo>, endedAt: Date): Promise<void> {
    this.clearRingTimer(call.id);
    const endReason = call.endReason ?? 'COMPLETED';
    const durationSec = callDurationSec(call, endedAt);
    const caller = infos.get(call.callerId) ?? fallbackParticipant(call.callerId);
    const notifStatus = endReason === 'MISSED' || endReason === 'CANCELED' ? 'MISSED' : endReason === 'DECLINED' ? 'DECLINED' : 'ANSWERED';
    // Notify both sides first so UI/media teardown completes within ~200ms rather than waiting on notification/timeline DB writes.
    emitToCallUsers(this.io, [call.callerId, call.calleeId], 'call:ended', buildEndedCallPayload(call, endedBy, endReason, durationSec, endedAt, infos));
    const [, timelineMsg] = await Promise.all([
      this.store.upsertCallNotification({ call, caller, status: notifStatus, now: endedAt, markRead: notifStatus !== 'MISSED' }),
      this.store.insertCallTimelineMessage({ call, caller, durationSec, now: endedAt }),
    ]);
    if (timelineMsg && call.conversationId) {
      emitToCallUsers(this.io, [call.callerId, call.calleeId], 'message:new', { ...timelineMsg, conversationStatus: 'ACTIVE' });
    }
    emitToCallUsers(this.io, [call.calleeId], 'notification:updated', { type: 'CALL', callId: call.id, status: notifStatus });
  }

  private armRingTimeout(callId: string, callerId: string): void {
    this.clearRingTimer(callId);
    const timer = setTimeout(() => {
      this.ringTimers.delete(callId);
      void this.finalizeEnd(callId, 'MISSED', callerId).catch(() => undefined);
    }, this.ringTimeoutMs);
    timer.unref();
    this.ringTimers.set(callId, timer);
  }

  private clearRingTimer(callId: string): void {
    const existing = this.ringTimers.get(callId);
    if (existing) {
      clearTimeout(existing);
      this.ringTimers.delete(callId);
    }
  }

  private hasConnectedSocket(userId: string, excludingSocketId?: string): boolean {
    if (!this.io) return false;
    for (const sock of this.io.sockets.sockets.values()) {
      if (sock.id !== excludingSocketId && sock.data.userId === userId) return true;
    }
    return false;
  }

  private scheduleDisconnectGrace(userId: string, disconnectedSocketId: string): void {
    if (this.hasConnectedSocket(userId, disconnectedSocketId)) return;
    this.cancelDisconnectGrace(userId);
    const timer = setTimeout(() => {
      this.disconnectTimers.delete(userId);
      void (async () => {
        if (this.hasConnectedSocket(userId)) return;
        const openCalls = await this.store.listOpenCallsForUser(userId);
        for (const call of openCalls) await this.finalizeEnd(call.id, 'DISCONNECTED', userId);
      })().catch(() => undefined);
    }, this.disconnectGraceMs);
    timer.unref();
    this.disconnectTimers.set(userId, timer);
  }

  private cancelDisconnectGrace(userId: string): void {
    const existing = this.disconnectTimers.get(userId);
    if (existing) {
      clearTimeout(existing);
      this.disconnectTimers.delete(userId);
    }
  }

  private async expireAndBroadcast(now: Date): Promise<void> {
    const expired = await this.store.expireStaleCalls(this.ringTimeoutMs, this.heartbeatTimeoutMs, now);
    for (const call of expired) {
      const infos = await this.store.getParticipantInfos([call.callerId, call.calleeId]);
      await this.publishEndedArtifacts(call, call.callerId, infos, call.endedAt ?? now);
    }
  }
}
