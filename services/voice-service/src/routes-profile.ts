import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
  VOICE_GIFT_CATALOG,
  VOICE_LEVEL_LADDER,
  VOICE_ROOM_BACKGROUNDS,
  VOICE_SEAT_EXPRESSIONS,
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
import { VoiceError, type VoiceRepository } from './repository.js';
import type { VoiceRateLimiter } from './rate-limit.js';

export type VoiceRouteHelpers = {
  requireVoiceActor: (request: FastifyRequest, reply: FastifyReply) => { userId: string; accountAgeYears: number | null } | null;
  handleVoiceErr: (reply: FastifyReply, err: unknown) => FastifyReply;
};

export function registerVoiceProfileAndEconomyRoutes(
  app: FastifyInstance,
  repository: VoiceRepository,
  rateLimiter: VoiceRateLimiter,
  { requireVoiceActor, handleVoiceErr }: VoiceRouteHelpers,
): void {
  app.get('/v1/voice/catalog', async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    return {
      gifts: VOICE_GIFT_CATALOG,
      levels: VOICE_LEVEL_LADDER,
      expressions: VOICE_SEAT_EXPRESSIONS,
      backgrounds: VOICE_ROOM_BACKGROUNDS,
      economy: {
        welcomeGrantCoins: repository.economyConfig.welcomeGrantCoins,
        dailyStreakCoins: repository.economyConfig.dailyStreakCoins,
        roomTimeStepCoins: repository.economyConfig.roomTimeStepCoins,
        roomTimeStepSeconds: repository.economyConfig.roomTimeStepSeconds,
        roomTimeDailyCapCoins: repository.economyConfig.roomTimeDailyCapCoins,
      },
    };
  });

  app.get('/v1/voice/access', async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      return await repository.checkAccess(actor.userId, actor.accountAgeYears);
    } catch (err) {
      return handleVoiceErr(reply, err);
    }
  });

  app.get('/v1/voice/profile/me', async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const gate = await repository.checkAccess(actor.userId, actor.accountAgeYears);
      if (!gate.allowed) throw new VoiceError(403, gate.code, gate.message);
      return { profile: gate.profile, lockedAccountAgeYears: gate.lockedAccountAgeYears };
    } catch (err) {
      return handleVoiceErr(reply, err);
    }
  });

  app.post('/v1/voice/profile', { schema: { body: voiceProfileCreateSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const body = voiceProfileCreateSchema.parse(request.body);
      const res = await repository.createProfile(actor.userId, actor.accountAgeYears, {
        voiceHandle: body.voiceHandle,
        displayName: body.displayName,
        ageYears: body.ageYears,
        gender: body.gender,
        ...(body.avatarUrl !== undefined ? { avatarUrl: body.avatarUrl } : {}),
        ...(body.avatarConfig !== undefined ? { avatarConfig: body.avatarConfig } : {}),
        ...(body.bio !== undefined ? { bio: body.bio } : {}),
        idempotencyKey: body.idempotencyKey,
      });
      return reply.code(201).send(res);
    } catch (err) {
      return handleVoiceErr(reply, err);
    }
  });

  app.patch('/v1/voice/profile/me', { schema: { body: voiceProfileUpdateSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    const rl = await rateLimiter.consume(`prof:${actor.userId}`, 10, 3600);
    if (!rl.allowed) return reply.code(429).header('retry-after', String(rl.retryAfterSeconds)).send({ code: 'RATE_LIMITED', retryAfterSeconds: rl.retryAfterSeconds });
    try {
      const body = voiceProfileUpdateSchema.parse(request.body);
      const profile = await repository.updateProfile(actor.userId, {
        ...(body.voiceHandle !== undefined ? { voiceHandle: body.voiceHandle } : {}),
        ...(body.displayName !== undefined ? { displayName: body.displayName } : {}),
        ...(body.avatarUrl !== undefined ? { avatarUrl: body.avatarUrl } : {}),
        ...(body.avatarConfig !== undefined ? { avatarConfig: body.avatarConfig } : {}),
        ...(body.bio !== undefined ? { bio: body.bio } : {}),
      });
      return { profile };
    } catch (err) {
      return handleVoiceErr(reply, err);
    }
  });

  app.post('/v1/voice/profile/correction-request', { schema: { body: voiceCorrectionRequestSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const body = voiceCorrectionRequestSchema.parse(request.body);
      return reply.code(201).send(await repository.submitCorrectionRequest(actor.userId, body));
    } catch (err) {
      return handleVoiceErr(reply, err);
    }
  });

  app.get('/v1/voice/profiles/:profileId', { schema: { params: voiceProfileParamsSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { profileId } = voiceProfileParamsSchema.parse(request.params);
      return { profile: await repository.getPublicProfile(actor.userId, profileId) };
    } catch (err) {
      return handleVoiceErr(reply, err);
    }
  });

  app.post('/v1/voice/admin/profiles/:profileId/suspend', { schema: { params: voiceProfileParamsSchema, body: voiceAdminSuspendSchema } }, async (request, reply) => {
    const adminRole = request.headers['x-genx-admin-role'];
    if (adminRole !== 'ADMIN' && adminRole !== 'TRUST_ADMIN') {
      return reply.code(403).send({ code: 'ADMIN_ONLY', message: 'Trust & Safety admin access required.' });
    }
    try {
      const { profileId } = voiceProfileParamsSchema.parse(request.params);
      const body = voiceAdminSuspendSchema.parse(request.body);
      return await repository.adminSuspendProfile(profileId, body.suspended, body.reason);
    } catch (err) {
      return handleVoiceErr(reply, err);
    }
  });

  app.get('/v1/voice/missions', async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try { return await repository.getMissions(actor.userId); }
    catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rewards/claim', { schema: { body: voiceRewardClaimSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const body = voiceRewardClaimSchema.parse(request.body);
      return await repository.claimReward(actor.userId, {
        kind: body.kind,
        ...(body.missionId !== undefined ? { missionId: body.missionId } : {}),
        idempotencyKey: body.idempotencyKey,
      });
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/presence/heartbeat', { schema: { body: voicePresenceHeartbeatSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const body = voicePresenceHeartbeatSchema.parse(request.body);
      return await repository.recordPresenceHeartbeat(actor.userId, {
        ...(body.roomId !== undefined ? { roomId: body.roomId } : {}),
        tabVisible: body.tabVisible,
        activeInteraction: body.activeInteraction,
      });
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.get('/v1/voice/ledger', { schema: { querystring: voiceHistoryQuerySchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const q = voiceHistoryQuerySchema.parse(request.query);
      return await repository.listLedger(actor.userId, q.cursor, q.limit);
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.get('/v1/voice/gifts/history', { schema: { querystring: voiceHistoryQuerySchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const q = voiceHistoryQuerySchema.parse(request.query);
      return await repository.listGiftHistory(actor.userId, q.direction, q.cursor, q.limit);
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/bonds/propose', { schema: { body: voiceBondProposeSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const body = voiceBondProposeSchema.parse(request.body);
      return reply.code(201).send({
        bond: await repository.proposeBond(actor.userId, {
          targetProfileId: body.targetProfileId,
          bondType: body.bondType,
          ...(body.roomId !== undefined ? { roomId: body.roomId } : {}),
        }),
      });
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/bonds/:bondId/respond', { schema: { params: voiceBondParamsSchema, body: voiceBondRespondSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { bondId } = voiceBondParamsSchema.parse(request.params);
      const body = voiceBondRespondSchema.parse(request.body);
      return await repository.respondBond(actor.userId, bondId, body.action);
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/blocks', { schema: { body: voiceBlockSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const body = voiceBlockSchema.parse(request.body);
      return await repository.setBlock(actor.userId, body.targetProfileId, body.blocked);
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/follows', { schema: { body: voiceFollowHostSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const body = voiceFollowHostSchema.parse(request.body);
      return await repository.setFollowHost(actor.userId, body.targetProfileId, body.following);
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/reports', { schema: { body: voiceReportSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const body = voiceReportSchema.parse(request.body);
      return reply.code(201).send(
        await repository.createReport(actor.userId, {
          targetType: body.targetType,
          targetId: body.targetId,
          ...(body.roomId !== undefined ? { roomId: body.roomId } : {}),
          category: body.category,
          details: body.details,
          idempotencyKey: body.idempotencyKey,
        }),
      );
    } catch (err) { return handleVoiceErr(reply, err); }
  });
}
