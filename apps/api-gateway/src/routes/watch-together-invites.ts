import type { FastifyInstance } from 'fastify';
import {
  watchInviteParamsSchema,
  watchLeaveRoomSchema,
  watchPartyParamsSchema,
  watchRespondInviteSchema,
  watchSendInvitesSchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { MessagingServiceClient } from '../messaging-client.js';
import { requireNormalUser, requirePublicPostViewer, type ServiceForwardClient } from './helpers.js';

export type WatchTogetherClients = {
  watchClient?: ServiceForwardClient | undefined;
  userClient?: ServiceForwardClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  trustClient?: ServiceForwardClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
  mediaUrlSigner?: { createDownload(objectKey: string): string } | undefined;
};

export type WatchUserSummary = { username: string; displayName: string; avatarUrl: string | null };
export const WATCH_DOWN = 'WATCH_SERVICE_UNAVAILABLE';

export async function resolveWatchUserSummary(
  userClient: ServiceForwardClient | undefined,
  mediaUrlSigner: { createDownload(objectKey: string): string } | undefined,
  userId: string,
  requestId: string,
): Promise<WatchUserSummary> {
  const fallback: WatchUserSummary = {
    username: `user_${userId.slice(0, 6)}`,
    displayName: `User ${userId.slice(0, 4)}`,
    avatarUrl: null,
  };
  if (!userClient?.get) return fallback;
  try {
    const res = await userClient.get(`/v1/profiles/${encodeURIComponent(userId)}`, userId, requestId);
    if (res.status !== 200 || !res.body || typeof res.body !== 'object') return fallback;
    const p = res.body as {
      username?: string;
      displayName?: string;
      name?: string;
      avatarUrl?: string | null;
      avatarObjectKey?: string | null;
    };
    const avatarUrl =
      typeof p.avatarUrl === 'string' && p.avatarUrl
        ? p.avatarUrl
        : typeof p.avatarObjectKey === 'string' && p.avatarObjectKey && mediaUrlSigner
          ? mediaUrlSigner.createDownload(p.avatarObjectKey)
          : null;
    const username = p.username || fallback.username;
    return { username, displayName: p.displayName || p.name || username, avatarUrl };
  } catch {
    return fallback;
  }
}

export async function emitWatchRealtime(
  messagingClient: MessagingServiceClient | undefined,
  actorId: string,
  requestId: string,
  partyId: string,
  event: string,
  payload: Record<string, unknown>,
  targetUserIds?: string[],
  broadcastLobby = false,
): Promise<void> {
  if (!messagingClient) return;
  await messagingClient
    .request('/internal/watch/broadcast', actorId, requestId, {
      ...(partyId ? { partyId } : {}),
      event,
      payload,
      ...(targetUserIds?.length ? { targetUserIds } : {}),
      ...(broadcastLobby ? { broadcastLobby: true } : {}),
    })
    .catch(() => undefined);
}

export async function syncWatchInviteStatuses(
  messagingClient: MessagingServiceClient | undefined,
  actorId: string,
  requestId: string,
  updates: Array<{
    inviteId: string;
    partyId: string;
    recipientId: string;
    hostId: string;
    dmConversationId?: string | null | undefined;
    dmMessageId?: string | null | undefined;
    notificationId?: string | null | undefined;
    status: string;
  }>,
): Promise<void> {
  if (!messagingClient || updates.length === 0) return;
  await messagingClient
    .request('/internal/watch/invites/status', actorId, requestId, { updates })
    .catch(() => undefined);
}

export const registerWatchInviteAndLeaveRoutes = (
  app: FastifyInstance,
  { watchClient, userClient, messagingClient, trustClient, accessVerifier, mediaUrlSigner }: WatchTogetherClients,
): void => {
  app.post(
    '/v1/watch/parties/:partyId/invites',
    { schema: { params: watchPartyParamsSchema, body: watchSendInvitesSchema } },
    async (request, reply) => {
      if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const { partyId } = watchPartyParamsSchema.parse(request.params);
      const input = watchSendInvitesSchema.parse(request.body);

      const policyByRecipient = new Map<string, 'EVERYONE' | 'FOLLOWING' | 'NOBODY'>();
      const allowedIds: string[] = [];
      const skipped: Array<{ recipientId: string; reason: string }> = [];

      for (const recipientId of input.recipientIds) {
        if (recipientId === identity.userId) { skipped.push({ recipientId, reason: 'SELF_INVITE' }); continue; }
        if (userClient?.get) {
          const rel = await userClient.get(`/v1/relationships/can-interact/${encodeURIComponent(recipientId)}`, identity.userId, request.id).catch(() => null);
          if (rel && rel.status === 200 && (rel.body as { allowed?: boolean } | null)?.allowed === false) {
            skipped.push({ recipientId, reason: 'BLOCKED' });
            continue;
          }
        }
        let policy: 'EVERYONE' | 'FOLLOWING' | 'NOBODY' = 'EVERYONE';
        if (trustClient?.get) {
          const pRes = await trustClient.get(`/v1/privacy/users/${encodeURIComponent(recipientId)}/watch-invite-policy`, identity.userId, request.id).catch(() => null);
          const raw = (pRes?.body as { watchInvitePolicy?: string } | null)?.watchInvitePolicy;
          if (raw === 'NOBODY' || raw === 'FOLLOWING' || raw === 'EVERYONE') policy = raw;
        }
        if (policy === 'NOBODY') { skipped.push({ recipientId, reason: 'INVITE_POLICY_NOBODY' }); continue; }
        policyByRecipient.set(recipientId, policy);
        allowedIds.push(recipientId);
      }

      if (allowedIds.length === 0) return reply.code(200).send({ invites: [], delivered: [], skipped });

      try {
        const res = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}/invites`, identity.userId, request.id, {
          recipientIds: allowedIds,
          idempotencyKey: input.idempotencyKey,
        });
        if (res.status < 200 || res.status >= 300) return reply.code(res.status).send(res.body);

        const body = res.body as {
          party: { id: string; title: string; videoTitle: string; videoId: string | null };
          invites: Array<{ id: string; inviteeId?: string; recipientId?: string; expiresAt: string }>;
        };
        const hostProfile = await resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id);
        let deliveryResults: Array<{
          inviteId: string; recipientId: string; delivered: boolean; reason?: string;
          dmConversationId?: string; dmMessageId?: string; notificationId?: string;
        }> = [];

        if (messagingClient && body.invites.length > 0) {
          const delRes = await messagingClient
            .request('/internal/watch/invites/deliver', identity.userId, request.id, {
              partyId: body.party.id,
              roomTitle: body.party.title,
              videoTitle: body.party.videoTitle,
              videoId: body.party.videoId,
              hostUsername: hostProfile.username,
              hostDisplayName: hostProfile.displayName,
              expiresAt: body.invites[0]!.expiresAt,
              invites: body.invites.map((inv) => {
                const targetId = inv.inviteeId ?? inv.recipientId ?? '';
                return { inviteId: inv.id, recipientId: targetId, recipientPolicy: policyByRecipient.get(targetId) ?? 'EVERYONE' };
              }),
            })
            .catch(() => null);
          const parsed = (delRes?.body as { results?: typeof deliveryResults } | null)?.results ?? [];
          deliveryResults = parsed;
          const deliveredTargets: string[] = [];
          for (const item of parsed) {
            if (item.delivered) {
              deliveredTargets.push(item.recipientId);
              await watchClient
                .request(`/v1/watch/invites/${encodeURIComponent(item.inviteId)}/refs`, identity.userId, request.id, {
                  dmConversationId: item.dmConversationId,
                  dmMessageId: item.dmMessageId,
                  notificationId: item.notificationId,
                })
                .catch(() => undefined);
            } else {
              skipped.push({ recipientId: item.recipientId, reason: item.reason ?? 'DELIVERY_FAILED' });
            }
          }
          if (deliveredTargets.length > 0) {
            await emitWatchRealtime(messagingClient, identity.userId, request.id, '', 'watch:lobby-event', {
              kind: 'INVITE_RECEIVED',
              partyId: body.party.id,
              atMs: Date.now(),
            }, deliveredTargets, false);
          }
        }
        return reply.code(res.status).send({ ...body, delivered: deliveryResults, skipped });
      } catch {
        return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
      }
    },
  );

  app.post(
    '/v1/watch/invites/:inviteId/respond',
    { schema: { params: watchInviteParamsSchema, body: watchRespondInviteSchema } },
    async (request, reply) => {
      if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const { inviteId } = watchInviteParamsSchema.parse(request.params);
      const input = watchRespondInviteSchema.parse(request.body);
      const profile = await resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id);
      try {
        const res = await watchClient.request(`/v1/watch/invites/${encodeURIComponent(inviteId)}/respond`, identity.userId, request.id, {
          ...input,
          username: input.username ?? profile.username,
          displayName: input.displayName ?? profile.displayName,
          avatarUrl: input.avatarUrl ?? profile.avatarUrl,
        });
        if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
          const data = res.body as {
            invite: { id: string; partyId: string; inviteeId?: string; recipientId?: string; inviterId: string; status: string; dmConversationId?: string | null; dmMessageId?: string | null; notificationId?: string | null };
            party?: Record<string, unknown>;
          };
          await syncWatchInviteStatuses(messagingClient, identity.userId, request.id, [{
            inviteId: data.invite.id,
            partyId: data.invite.partyId,
            recipientId: data.invite.inviteeId ?? data.invite.recipientId ?? identity.userId,
            hostId: data.invite.inviterId,
            dmConversationId: data.invite.dmConversationId,
            dmMessageId: data.invite.dmMessageId,
            notificationId: data.invite.notificationId,
            status: data.invite.status,
          }]);
          if (data.party && data.invite.status === 'ACCEPTED') {
            await emitWatchRealtime(messagingClient, identity.userId, request.id, data.invite.partyId, 'watch:member-joined', { userId: identity.userId, party: data.party, serverNowMs: Date.now() });
            await emitWatchRealtime(messagingClient, identity.userId, request.id, data.invite.partyId, 'watch:state', { party: data.party, serverNowMs: Date.now() });
            await emitWatchRealtime(messagingClient, identity.userId, request.id, '', 'watch:lobby-event', { kind: 'UPSERT', partyId: data.invite.partyId, atMs: Date.now() }, undefined, true);
          }
        }
        return reply.code(res.status).send(res.body);
      } catch {
        return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
      }
    },
  );

  app.post('/v1/watch/parties/:partyId/leave', { schema: { params: watchPartyParamsSchema, body: watchLeaveRoomSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requirePublicPostViewer(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    try {
      const res = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}/leave`, identity.userId, request.id, request.body);
      if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
        const out = res.body as {
          party: Record<string, unknown>; roomEnded: boolean; newHostId: string | null;
          expiredInvites: Array<{ id: string; partyId: string; inviteeId?: string; recipientId?: string; inviterId: string; status: string; dmConversationId?: string | null; dmMessageId?: string | null; notificationId?: string | null }>;
        };
        if (out.expiredInvites?.length) {
          await syncWatchInviteStatuses(messagingClient, identity.userId, request.id, out.expiredInvites.map((inv) => ({
            inviteId: inv.id, partyId: inv.partyId, recipientId: inv.inviteeId ?? inv.recipientId ?? '',
            hostId: inv.inviterId, dmConversationId: inv.dmConversationId, dmMessageId: inv.dmMessageId,
            notificationId: inv.notificationId, status: inv.status,
          })));
        }
        if (out.roomEnded) {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:room-ended', { partyId, party: out.party, serverNowMs: Date.now() });
          await emitWatchRealtime(messagingClient, identity.userId, request.id, '', 'watch:lobby-event', { kind: 'REMOVE', partyId, atMs: Date.now() }, undefined, true);
        } else {
          if (out.newHostId) {
            await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:host-transferred', { partyId, newHostId: out.newHostId, party: out.party });
          }
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:member-left', { userId: identity.userId, party: out.party, serverNowMs: Date.now() });
          await emitWatchRealtime(messagingClient, identity.userId, request.id, '', 'watch:lobby-event', { kind: 'UPSERT', partyId, atMs: Date.now() }, undefined, true);
        }
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });
};
