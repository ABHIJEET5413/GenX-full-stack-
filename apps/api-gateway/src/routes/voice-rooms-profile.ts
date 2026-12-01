import { randomUUID } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
  voiceAdminSuspendSchema,
  voiceBlockSchema,
  voiceBondParamsSchema,
  voiceBondProposeSchema,
  voiceBondRespondSchema,
  voiceCorrectionRequestSchema,
  voiceFollowHostSchema,
  voiceHistoryQuerySchema,
  voicePresenceHeartbeatSchema,
  voiceProfileCreateSchema,
  voiceProfileParamsSchema,
  voiceProfileUpdateSchema,
  voiceReportSchema,
  voiceRewardClaimSchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { AuthServiceClient } from '../auth-client.js';
import { InvalidAvatarFileError, processAvatarImage } from '../avatar-processor.js';
import type { MessagingServiceClient } from '../messaging-client.js';
import type { GatewayObjectStorage } from '../object-storage.js';
import { requireNormalUser, type ServiceForwardClient } from './helpers.js';

export const VOICE_DOWN = 'VOICE_SERVICE_UNAVAILABLE';

export type VoiceGatewayDeps = {
  voiceClient?: ServiceForwardClient | undefined;
  authClient?: AuthServiceClient | undefined;
  trustClient?: ServiceForwardClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
  objectStorage?: GatewayObjectStorage | undefined;
  voiceRoomsEnabled?: boolean | undefined;
};

function ageFromIsoDob(dobStr: unknown): number | null {
  if (typeof dobStr !== 'string' || !dobStr) return null;
  const d = new Date(dobStr);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let years = now.getUTCFullYear() - d.getUTCFullYear();
  if (now.getUTCMonth() < d.getUTCMonth() || (now.getUTCMonth() === d.getUTCMonth() && now.getUTCDate() < d.getUTCDate())) {
    years -= 1;
  }
  return years >= 0 && years <= 120 ? years : null;
}

export async function authorizeVoiceGatewayActor(
  request: FastifyRequest,
  reply: FastifyReply,
  deps: VoiceGatewayDeps,
): Promise<{ userId: string; headers: Record<string, string> } | null> {
  if (!deps.voiceRoomsEnabled) {
    reply.code(404).send({ code: 'VOICE_ROOMS_DISABLED', message: 'Voice Rooms is not enabled.', requestId: request.id });
    return null;
  }
  if (!deps.voiceClient || !deps.accessVerifier) {
    reply.code(503).send({ code: VOICE_DOWN, requestId: request.id });
    return null;
  }
  const identity = await requireNormalUser(request, reply, deps.accessVerifier);
  if (!identity) return null;
  if (identity.isTeen) {
    reply.code(403).send({ code: 'VOICE_ROOMS_UNDER_18', message: 'Voice Rooms is strictly 18+.', requestId: request.id });
    return null;
  }

  let accountAgeYears: number | null = null;
  if (deps.authClient?.get) {
    try {
      const me = await deps.authClient.get('/v1/auth/me', identity.userId, request.id, identity.sessionId);
      const u = (me.body as { user?: { dob?: unknown; birthDate?: unknown; ageYears?: unknown } } | undefined)?.user;
      if (u) {
        if (typeof u.ageYears === 'number' && Number.isInteger(u.ageYears)) accountAgeYears = u.ageYears;
        else accountAgeYears = ageFromIsoDob(u.dob ?? u.birthDate);
      }
    } catch { /* fallback to trustClient */ }
  }
  if (accountAgeYears === null && deps.trustClient?.get) {
    try {
      const priv = await deps.trustClient.get('/v1/privacy/settings', identity.userId, request.id);
      const age = (priv.body as { ageYears?: unknown } | undefined)?.ageYears;
      if (typeof age === 'number' && Number.isInteger(age) && age > 0) accountAgeYears = age;
    } catch { /* optional */ }
  }

  if (accountAgeYears !== null && accountAgeYears < 18) {
    reply.code(403).send({ code: 'VOICE_ROOMS_UNDER_18', message: 'Voice Rooms is strictly 18+.', requestId: request.id });
    return null;
  }

  const headers: Record<string, string> = {
    'x-genx-account-type': identity.accountType,
    'x-genx-is-teen': identity.isTeen ? 'true' : 'false',
    ...(accountAgeYears !== null ? { 'x-genx-account-age-years': String(accountAgeYears) } : {}),
  };
  return { userId: identity.userId, headers };
}

export async function emitVoiceBroadcast(
  messagingClient: MessagingServiceClient | undefined,
  userId: string,
  requestId: string,
  payload: { roomId?: string; event: string; payload: Record<string, unknown>; targetProfileIds?: string[]; broadcastLobby?: boolean },
): Promise<void> {
  if (!messagingClient) return;
  await messagingClient.request('/internal/voice/broadcast', userId, requestId, payload).catch(() => undefined);
}

/**
 * Pluggable image moderation hook for Voice Profile avatars.
 * Validates dimensions/bytes locally and delegates to VOICE_IMAGE_MODERATION_URL if configured in production.
 */
async function moderateVoiceAvatar(buffer: Buffer, userId: string): Promise<{ approved: boolean; reason?: string }> {
  if (buffer.byteLength < 64) return { approved: false, reason: 'Image appears corrupted or empty.' };
  const hookUrl = process.env.VOICE_IMAGE_MODERATION_URL?.trim();
  if (!hookUrl) return { approved: true };
  try {
    const res = await fetch(hookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ userId, bytesBase64: buffer.toString('base64') }),
      signal: AbortSignal.timeout(4_000),
    });
    if (!res.ok) return { approved: true };
    const data = (await res.json()) as { approved?: boolean; reason?: string };
    return { approved: data.approved !== false, ...(data.reason ? { reason: data.reason } : {}) };
  } catch {
    return { approved: true };
  }
}

export function registerVoiceProfileGatewayRoutes(app: FastifyInstance, deps: VoiceGatewayDeps): void {
  const { voiceClient, messagingClient, objectStorage } = deps;

  app.get('/v1/voice/catalog', async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    try {
      const res = await voiceClient.get('/v1/voice/catalog', actor.userId, request.id, actor.headers);
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: VOICE_DOWN, requestId: request.id }); }
  });

  app.get('/v1/voice/access', async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    try {
      const res = await voiceClient.get('/v1/voice/access', actor.userId, request.id, actor.headers);
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: VOICE_DOWN, requestId: request.id }); }
  });

  app.get('/v1/voice/profile/me', async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    try {
      const res = await voiceClient.get('/v1/voice/profile/me', actor.userId, request.id, actor.headers);
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: VOICE_DOWN, requestId: request.id }); }
  });

  app.post('/v1/voice/profile', { schema: { body: voiceProfileCreateSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    try {
      const res = await voiceClient.request('/v1/voice/profile', actor.userId, request.id, voiceProfileCreateSchema.parse(request.body), false, actor.headers);
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: VOICE_DOWN, requestId: request.id }); }
  });

  app.patch('/v1/voice/profile/me', { schema: { body: voiceProfileUpdateSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.patch) return reply;
    try {
      const res = await voiceClient.patch('/v1/voice/profile/me', actor.userId, request.id, voiceProfileUpdateSchema.parse(request.body), false, actor.headers);
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: VOICE_DOWN, requestId: request.id }); }
  });

  app.post('/v1/voice/profile/avatar', async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor) return reply;
    let rawBuffer: Buffer;
    try {
      const part = await request.file();
      if (!part) return reply.code(400).send({ code: 'AVATAR_FILE_REQUIRED', message: 'Select an image file.' });
      rawBuffer = await part.toBuffer();
    } catch {
      return reply.code(400).send({ code: 'INVALID_IMAGE_UPLOAD', message: 'Image must be JPG, PNG, or WebP and 5 MB or smaller.' });
    }
    let processed;
    try {
      processed = await processAvatarImage(actor.userId, rawBuffer);
    } catch (err) {
      if (err instanceof InvalidAvatarFileError) return reply.code(400).send({ code: 'INVALID_IMAGE_FORMAT', message: err.message });
      return reply.code(400).send({ code: 'INVALID_IMAGE_FORMAT', message: 'Unsupported image format.' });
    }
    const mod = await moderateVoiceAvatar(processed.largeBuffer, actor.userId);
    if (!mod.approved) {
      return reply.code(422).send({ code: 'AVATAR_MODERATION_REJECTED', message: mod.reason || 'This photo did not pass safety checks.' });
    }
    if (objectStorage) {
      const objectKey = `voice-avatars/${actor.userId}/${randomUUID()}.webp`;
      await objectStorage.putObject(objectKey, processed.largeBuffer, processed.contentType);
      const avatarUrl = objectStorage.createDownload(objectKey);
      return reply.code(200).send({ avatarUrl, objectKey });
    }
    const avatarUrl = `data:${processed.contentType};base64,${processed.smallBuffer.toString('base64')}`;
    return reply.code(200).send({ avatarUrl });
  });

  app.post('/v1/voice/profile/correction-request', { schema: { body: voiceCorrectionRequestSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const res = await voiceClient.request('/v1/voice/profile/correction-request', actor.userId, request.id, voiceCorrectionRequestSchema.parse(request.body), false, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.get('/v1/voice/profiles/:profileId', { schema: { params: voiceProfileParamsSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    const { profileId } = voiceProfileParamsSchema.parse(request.params);
    const res = await voiceClient.get(`/v1/voice/profiles/${encodeURIComponent(profileId)}`, actor.userId, request.id, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.get('/v1/voice/missions', async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    const res = await voiceClient.get('/v1/voice/missions', actor.userId, request.id, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/rewards/claim', { schema: { body: voiceRewardClaimSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const res = await voiceClient.request('/v1/voice/rewards/claim', actor.userId, request.id, voiceRewardClaimSchema.parse(request.body), false, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/presence/heartbeat', { schema: { body: voicePresenceHeartbeatSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const res = await voiceClient.request('/v1/voice/presence/heartbeat', actor.userId, request.id, voicePresenceHeartbeatSchema.parse(request.body), false, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.get('/v1/voice/ledger', { schema: { querystring: voiceHistoryQuerySchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    const q = voiceHistoryQuerySchema.parse(request.query);
    const qs = new URLSearchParams({ limit: String(q.limit), ...(q.cursor ? { cursor: q.cursor } : {}) });
    const res = await voiceClient.get(`/v1/voice/ledger?${qs.toString()}`, actor.userId, request.id, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.get('/v1/voice/gifts/history', { schema: { querystring: voiceHistoryQuerySchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    const q = voiceHistoryQuerySchema.parse(request.query);
    const qs = new URLSearchParams({ limit: String(q.limit), direction: q.direction, ...(q.cursor ? { cursor: q.cursor } : {}) });
    const res = await voiceClient.get(`/v1/voice/gifts/history?${qs.toString()}`, actor.userId, request.id, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/bonds/propose', { schema: { body: voiceBondProposeSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const body = voiceBondProposeSchema.parse(request.body);
    const res = await voiceClient.request('/v1/voice/bonds/propose', actor.userId, request.id, body, false, actor.headers);
    if (res.status < 300) {
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, {
        ...(body.roomId ? { roomId: body.roomId } : {}),
        event: 'voice:bond-event',
        payload: { action: 'PROPOSED', ...(res.body as Record<string, unknown>) },
        targetProfileIds: [body.targetProfileId],
      });
    }
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/bonds/:bondId/respond', { schema: { params: voiceBondParamsSchema, body: voiceBondRespondSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const { bondId } = voiceBondParamsSchema.parse(request.params);
    const body = voiceBondRespondSchema.parse(request.body);
    const res = await voiceClient.request(`/v1/voice/bonds/${encodeURIComponent(bondId)}/respond`, actor.userId, request.id, body, false, actor.headers);
    if (res.status < 300) {
      const b = res.body as { bond?: { partner?: { profileId?: string } }; roomSystemMsg?: { roomId: string; message: Record<string, unknown> } };
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, {
        ...(b.roomSystemMsg ? { roomId: b.roomSystemMsg.roomId } : {}),
        event: 'voice:bond-event',
        payload: { action: body.action, bond: b.bond },
        ...(b.bond?.partner?.profileId ? { targetProfileIds: [b.bond.partner.profileId] } : {}),
      });
      if (b.roomSystemMsg) {
        await emitVoiceBroadcast(messagingClient, actor.userId, request.id, {
          roomId: b.roomSystemMsg.roomId,
          event: 'voice:chat',
          payload: { message: b.roomSystemMsg.message },
        });
      }
    }
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/blocks', { schema: { body: voiceBlockSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const res = await voiceClient.request('/v1/voice/blocks', actor.userId, request.id, voiceBlockSchema.parse(request.body), false, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/follows', { schema: { body: voiceFollowHostSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const res = await voiceClient.request('/v1/voice/follows', actor.userId, request.id, voiceFollowHostSchema.parse(request.body), false, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/reports', { schema: { body: voiceReportSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const body = voiceReportSchema.parse(request.body);
    const res = await voiceClient.request('/v1/voice/reports', actor.userId, request.id, body, false, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/admin/profiles/:profileId/suspend', { schema: { params: voiceProfileParamsSchema, body: voiceAdminSuspendSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const role = typeof request.headers['x-genx-admin-role'] === 'string' ? request.headers['x-genx-admin-role'] : '';
    const { profileId } = voiceProfileParamsSchema.parse(request.params);
    const res = await voiceClient.request(
      `/v1/voice/admin/profiles/${encodeURIComponent(profileId)}/suspend`,
      actor.userId,
      request.id,
      voiceAdminSuspendSchema.parse(request.body),
      false,
      { ...actor.headers, 'x-genx-admin-role': role },
    );
    return reply.code(res.status).send(res.body);
  });
}
