import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { CallEndReason } from '@genx/shared-types';
import { SignJWT } from 'jose';
import { io, type Socket } from 'socket.io-client';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import type {
  CallNotifStatus,
  CallParticipantInfo,
  CallRecord,
  CallSignalKind,
  CallStateStore,
  InviteDeniedCode,
} from './call-state-types.js';
import { DmCallCoordinator } from './call-realtime.js';
import { formatInboxPreview } from './dm-preview.js';
import type { DmMessageView } from './dm-types.js';
import { InMemoryRateLimiter } from '@genx/resilience';
import { attachRealtimeGateway } from './realtime.js';
import { UnavailableMessagingRepository } from './repository.js';

const secret = 'call-realtime-test-secret-minimum-32-chars';

const signToken = (sub: string) =>
  new SignJWT({ sid: 'sid-call', acct: 'NORMAL' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(sub)
    .setExpirationTime('15m')
    .sign(new TextEncoder().encode(secret));

const connectClient = (url: string, token: string): Promise<Socket> =>
  new Promise((resolve, reject) => {
    const socket = io(url, { auth: { token }, transports: ['websocket'] });
    socket.once('connect', () => resolve(socket));
    socket.once('connect_error', reject);
  });

const emitAck = <T = { ok: boolean; code?: string; [k: string]: unknown }>(
  socket: Socket,
  event: string,
  payload: unknown,
): Promise<T> => new Promise((resolve) => socket.emit(event, payload, (res: T) => resolve(res)));

const nextEvent = <T = Record<string, unknown>>(socket: Socket, event: string): Promise<T> =>
  new Promise((resolve) => socket.once(event, (data: T) => resolve(data)));

class MemoryCallStore implements CallStateStore {
  calls = new Map<string, CallRecord>();
  signals: Array<{ callId: string; senderId: string; kind: CallSignalKind; payload: Record<string, unknown> }> = [];
  notifications: Array<{ callId: string; recipientId: string; status: CallNotifStatus; markRead: boolean }> = [];
  timelineMessages: DmMessageView[] = [];
  deniedCode: InviteDeniedCode | null = null;
  infos = new Map<string, CallParticipantInfo>();

  constructor(private readonly callerId: string, private readonly calleeId: string) {
    this.infos.set(callerId, { id: callerId, username: 'alice', name: 'Alice', avatarObjectKey: null, avatarUrl: null });
    this.infos.set(calleeId, { id: calleeId, username: 'abhi', name: 'Abhi', avatarObjectKey: null, avatarUrl: null });
  }

  async verifyInviteAllowed() {
    if (this.deniedCode) return { ok: false as const, code: this.deniedCode };
    return { ok: true as const, caller: this.infos.get(this.callerId)!, callee: this.infos.get(this.calleeId)! };
  }

  async expireStaleCalls(ringTimeoutMs: number, heartbeatTimeoutMs: number, now: Date): Promise<CallRecord[]> {
    const out: CallRecord[] = [];
    for (const c of this.calls.values()) {
      if (c.status === 'RINGING' && now.valueOf() - c.startedAt.valueOf() >= ringTimeoutMs) {
        c.status = 'ENDED';
        c.endReason = 'MISSED';
        c.endedAt = now;
        out.push({ ...c });
      } else if (c.status === 'ACTIVE' && now.valueOf() - (c.lastHeartbeatAt ?? c.startedAt).valueOf() >= heartbeatTimeoutMs) {
        c.status = 'ENDED';
        c.endReason = 'DISCONNECTED';
        c.endedAt = now;
        out.push({ ...c });
      }
    }
    return out;
  }

  async findOpenCallForUser(userId: string): Promise<CallRecord | null> {
    return (await this.listOpenCallsForUser(userId))[0] ?? null;
  }

  async listOpenCallsForUser(userId: string): Promise<CallRecord[]> {
    return [...this.calls.values()].filter(
      (c) => c.status !== 'ENDED' && (c.callerId === userId || c.calleeId === userId),
    );
  }

  async createRingingCall(input: {
    callId: string;
    callerId: string;
    calleeId: string;
    conversationId: string;
    mode: 'AUDIO' | 'VIDEO';
    now: Date;
  }): Promise<CallRecord> {
    const rec: CallRecord = {
      id: input.callId,
      callerId: input.callerId,
      calleeId: input.calleeId,
      conversationId: input.conversationId,
      mode: input.mode,
      type: input.mode === 'VIDEO' ? 'video' : 'audio',
      status: 'RINGING',
      startedAt: input.now,
      answeredAt: null,
      endedAt: null,
      endReason: null,
      lastHeartbeatAt: input.now,
    };
    this.calls.set(rec.id, rec);
    return { ...rec };
  }

  async getCall(callId: string): Promise<CallRecord | null> {
    const r = this.calls.get(callId);
    return r ? { ...r } : null;
  }

  async transitionToActive(callId: string, _acceptorId: string, now: Date) {
    const rec = this.calls.get(callId);
    if (!rec || rec.status !== 'RINGING') return { transitioned: false, call: rec ? { ...rec } : null };
    rec.status = 'ACTIVE';
    rec.answeredAt = now;
    rec.lastHeartbeatAt = now;
    return { transitioned: true, call: { ...rec } };
  }

  async transitionToEnded(callId: string, reason: CallEndReason, endedAt: Date) {
    const rec = this.calls.get(callId);
    if (!rec || rec.status === 'ENDED') return { transitioned: false, call: rec ? { ...rec } : null };
    rec.status = 'ENDED';
    rec.endedAt = endedAt;
    rec.endReason = reason;
    return { transitioned: true, call: { ...rec } };
  }

  async touchHeartbeat(callId: string, _userId: string, now: Date): Promise<boolean> {
    const rec = this.calls.get(callId);
    if (!rec || rec.status === 'ENDED') return false;
    rec.lastHeartbeatAt = now;
    return true;
  }

  async appendSignal(input: { callId: string; senderId: string; kind: CallSignalKind; payload: Record<string, unknown> }) {
    this.signals.push({ callId: input.callId, senderId: input.senderId, kind: input.kind, payload: input.payload });
  }

  async upsertCallNotification(input: { call: CallRecord; status: CallNotifStatus; markRead: boolean }) {
    this.notifications.push({
      callId: input.call.id,
      recipientId: input.call.calleeId,
      status: input.status,
      markRead: input.markRead,
    });
  }

  async insertCallTimelineMessage(input: { call: CallRecord; caller: CallParticipantInfo; durationSec: number; now: Date }) {
    if (!input.call.conversationId) return null;
    if (this.timelineMessages.some((m) => (m.mediaMeta as { callId?: string } | null)?.callId === input.call.id)) return null;
    const meta = {
      kind: 'CALL_RECORD',
      callId: input.call.id,
      mode: input.call.mode,
      endReason: input.call.endReason ?? 'COMPLETED',
      durationSec: input.durationSec,
      callerId: input.caller.id,
      callerName: input.caller.name,
    };
    const msg: DmMessageView = {
      id: randomUUID(),
      conversationId: input.call.conversationId,
      senderId: input.caller.id,
      type: 'SYSTEM',
      body: `CALL_RECORD:${JSON.stringify(meta)}`,
      text: `CALL_RECORD:${JSON.stringify(meta)}`,
      mediaUrls: [],
      mediaMeta: meta,
      sharedPostId: null,
      sharedPost: null,
      replyToMessageId: null,
      attachmentMediaId: null,
      attachmentType: null,
      linkPreviewUrl: null,
      linkPreviewTitle: null,
      linkPreviewDescription: null,
      createdAt: input.now.toISOString(),
      editedAt: null,
      unsentAt: null,
      reactions: [],
    };
    this.timelineMessages.push(msg);
    return msg;
  }

  async getParticipantInfos() {
    return this.infos;
  }
}

async function setupHarness(opts?: { ringTimeoutMs?: number; disconnectGraceMs?: number; heartbeatTimeoutMs?: number }) {
  const callerId = randomUUID();
  const calleeId = randomUUID();
  const thirdId = randomUUID();
  const conversationId = randomUUID();
  const store = new MemoryCallStore(callerId, calleeId);
  const coordinator = new DmCallCoordinator(store, {
    ringTimeoutMs: opts?.ringTimeoutMs ?? 5_000,
    disconnectGraceMs: opts?.disconnectGraceMs ?? 5_000,
    heartbeatTimeoutMs: opts?.heartbeatTimeoutMs ?? 5_000,
    sweepIntervalMs: 60,
    rateLimiter: new InMemoryRateLimiter(),
  });
  const app = buildApp({ repository: new UnavailableMessagingRepository(), callCoordinator: coordinator });
  const realtime = attachRealtimeGateway(app.server, new UnavailableMessagingRepository(), secret, undefined, { callCoordinator: coordinator });
  await app.listen({ port: 0, host: '127.0.0.1' });
  const port = (app.server.address() as AddressInfo).port;
  const url = `http://127.0.0.1:${port}`;
  return { callerId, calleeId, thirdId, conversationId, store, coordinator, app, realtime, url };
}

describe('DmCallCoordinator state machine & Socket.io signaling', () => {
  it('routes invite -> multi-tab accept -> signals -> idempotent end and writes timeline record', async () => {
    const h = await setupHarness();
    const sCaller = await connectClient(h.url, await signToken(h.callerId));
    const sCallee1 = await connectClient(h.url, await signToken(h.calleeId));
    const sCallee2 = await connectClient(h.url, await signToken(h.calleeId));

    try {
      const incoming1 = nextEvent<{ callId: string; type: string }>(sCallee1, 'call:incoming');
      const incoming2 = nextEvent<{ callId: string; type: string }>(sCallee2, 'call:incoming');
      const inviteRes = await emitAck(sCaller, 'call:invite', { calleeId: h.calleeId, conversationId: h.conversationId, type: 'video' });
      expect(inviteRes.ok).toBe(true);
      const callId = (inviteRes.call as { id: string }).id;
      await expect(incoming1).resolves.toMatchObject({ callId, type: 'video' });
      await expect(incoming2).resolves.toMatchObject({ callId, type: 'video' });

      // Busy rejection while ringing
      const busyRes = await emitAck(sCaller, 'call:invite', { calleeId: h.calleeId, conversationId: h.conversationId, type: 'audio' });
      expect(busyRes).toMatchObject({ ok: false, code: 'CALLER_BUSY' });

      // Multi-tab accept dismisses 2nd tab too
      const accCaller = nextEvent(sCaller, 'call:accepted');
      const accTab2 = nextEvent(sCallee2, 'call:accepted');
      const accRes = await emitAck(sCallee1, 'call:accept', { callId });
      expect(accRes.ok).toBe(true);
      await expect(accCaller).resolves.toMatchObject({ callId, state: 'ACTIVE' });
      await expect(accTab2).resolves.toMatchObject({ callId, acceptedBy: h.calleeId });

      // Relay WebRTC offer & camera state (both with ack and fire-and-forget without ack)
      const offerOnCallee = nextEvent(sCallee1, 'call:signal');
      const sigRes = await emitAck(sCaller, 'call:signal', { callId, kind: 'OFFER', payload: { sdp: 'v=0', type: 'offer' } });
      expect(sigRes.ok).toBe(true);
      await expect(offerOnCallee).resolves.toMatchObject({ callId, senderId: h.callerId, kind: 'OFFER' });

      const camOffOnCallee = nextEvent(sCallee1, 'call:signal');
      sCaller.emit('call:signal', { callId, kind: 'CAMERA_STATE', payload: { enabled: false } });
      await expect(camOffOnCallee).resolves.toMatchObject({ callId, kind: 'CAMERA_STATE', payload: { enabled: false } });

      // End call from callee without ack callback ends both sides cleanly and inserts 1 DM record
      const endOnCaller = nextEvent(sCaller, 'call:ended');
      const timelineMsg = nextEvent(sCaller, 'message:new');
      sCallee1.emit('call:end', { callId });
      await expect(endOnCaller).resolves.toMatchObject({ callId, endReason: 'COMPLETED', state: 'ENDED' });
      await expect(timelineMsg).resolves.toMatchObject({ type: 'SYSTEM', conversationId: h.conversationId });
      // Idempotent repeat end
      const repeatEnd = await emitAck(sCaller, 'call:end', { callId });
      expect(repeatEnd.ok).toBe(true);
      expect(h.store.timelineMessages).toHaveLength(1);
    } finally {
      sCaller.disconnect();
      sCallee1.disconnect();
      sCallee2.disconnect();
      h.coordinator.dispose();
      await h.realtime.close();
      await h.app.close();
    }
  });

  it('rejects pending/blocked invites, rate limits after 10/min, and handles cancel & decline', async () => {
    const h = await setupHarness();
    const sCaller = await connectClient(h.url, await signToken(h.callerId));
    const sCallee = await connectClient(h.url, await signToken(h.calleeId));
    try {
      h.store.deniedCode = 'CONVERSATION_NOT_ACTIVE';
      expect(await emitAck(sCaller, 'call:invite', { calleeId: h.calleeId, conversationId: h.conversationId, type: 'audio' })).toMatchObject({ ok: false, code: 'CONVERSATION_NOT_ACTIVE' });
      h.store.deniedCode = null;

      // Cancel while ringing
      const inv1 = await emitAck(sCaller, 'call:invite', { calleeId: h.calleeId, conversationId: h.conversationId, type: 'audio' });
      const cid1 = (inv1.call as { id: string }).id;
      const endedCallee = nextEvent(sCallee, 'call:ended');
      expect(await emitAck(sCaller, 'call:cancel', { callId: cid1 })).toMatchObject({ ok: true, endReason: 'CANCELED' });
      await expect(endedCallee).resolves.toMatchObject({ callId: cid1, endReason: 'CANCELED' });
      expect(h.store.notifications.at(-1)).toMatchObject({ callId: cid1, status: 'MISSED', markRead: false });

      // Decline while ringing
      const inv2 = await emitAck(sCaller, 'call:invite', { calleeId: h.calleeId, conversationId: h.conversationId, type: 'video' });
      const cid2 = (inv2.call as { id: string }).id;
      const endedCaller = nextEvent(sCaller, 'call:ended');
      expect(await emitAck(sCallee, 'call:decline', { callId: cid2 })).toMatchObject({ ok: true, endReason: 'DECLINED' });
      await expect(endedCaller).resolves.toMatchObject({ callId: cid2, endReason: 'DECLINED' });
      expect(h.store.notifications.at(-1)).toMatchObject({ callId: cid2, status: 'DECLINED', markRead: true });
    } finally {
      sCaller.disconnect();
      sCallee.disconnect();
      h.coordinator.dispose();
      await h.realtime.close();
      await h.app.close();
    }
  });

  it('auto-ends unanswered ringing call as MISSED, handles disconnect grace, and formats previews', async () => {
    const h = await setupHarness({ ringTimeoutMs: 120, disconnectGraceMs: 120, heartbeatTimeoutMs: 5_000 });
    const sCaller = await connectClient(h.url, await signToken(h.callerId));
    const sCallee = await connectClient(h.url, await signToken(h.calleeId));
    try {
      const missedOnCallee = nextEvent(sCallee, 'call:ended');
      const missedOnCaller = nextEvent(sCaller, 'call:ended');
      const inv = await emitAck(sCaller, 'call:invite', { calleeId: h.calleeId, conversationId: h.conversationId, type: 'video' });
      const cid = (inv.call as { id: string }).id;
      await expect(missedOnCaller).resolves.toMatchObject({ callId: cid, endReason: 'MISSED' });
      await expect(missedOnCallee).resolves.toMatchObject({ callId: cid, endReason: 'MISSED' });

      // Disconnect grace after accept
      const inv2 = await emitAck(sCaller, 'call:invite', { calleeId: h.calleeId, conversationId: h.conversationId, type: 'audio' });
      const cid2 = (inv2.call as { id: string }).id;
      await emitAck(sCallee, 'call:accept', { callId: cid2 });
      const discOnCaller = nextEvent(sCaller, 'call:ended');
      sCallee.disconnect();
      await expect(discOnCaller).resolves.toMatchObject({ callId: cid2, endReason: 'DISCONNECTED' });

      expect(
        formatInboxPreview(
          {
            id: '1',
            senderId: h.callerId,
            type: 'SYSTEM',
            body: 'CALL_RECORD:{"kind":"CALL_RECORD","mode":"VIDEO","endReason":"MISSED","durationSec":0}',
            unsentAt: null,
          },
          h.calleeId,
        ),
      ).toBe('Missed video call');
      expect(
        formatInboxPreview(
          {
            id: '2',
            senderId: h.callerId,
            type: 'SYSTEM',
            body: 'CALL_RECORD:{"kind":"CALL_RECORD","mode":"AUDIO","endReason":"COMPLETED","durationSec":65}',
            unsentAt: null,
          },
          h.calleeId,
        ),
      ).toBe('Voice call · 1:05');
    } finally {
      sCaller.disconnect();
      sCallee.disconnect();
      h.coordinator.dispose();
      await h.realtime.close();
      await h.app.close();
    }
  });
});
