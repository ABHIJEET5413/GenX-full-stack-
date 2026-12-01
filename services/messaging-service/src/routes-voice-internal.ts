import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { VoiceRealtimeEventType } from './voice-realtime.js';

const voiceBroadcastSchema = z
  .object({
    roomId: z.string().uuid().optional(),
    event: z.enum([
      'voice:lobby-event',
      'voice:room-state',
      'voice:chat',
      'voice:chat-cleared',
      'voice:seat-expression',
      'voice:gift',
      'voice:level-up',
      'voice:bond-event',
      'voice:kicked',
      'voice:room-ended',
    ]),
    payload: z.record(z.string(), z.unknown()),
    targetProfileIds: z.array(z.string().uuid()).max(50).optional(),
    broadcastLobby: z.boolean().optional(),
  })
  .strict();

export type VoiceBroadcastHook = (ev: {
  roomId?: string | undefined;
  event: VoiceRealtimeEventType;
  payload: Record<string, unknown>;
  targetProfileIds?: string[] | undefined;
  broadcastLobby?: boolean | undefined;
}) => void;

export function registerVoiceInternalRoutes(
  app: FastifyInstance,
  onVoiceBroadcast?: VoiceBroadcastHook,
): void {
  app.post('/internal/voice/broadcast', { schema: { body: voiceBroadcastSchema } }, async (request) => {
    const body = voiceBroadcastSchema.parse(request.body);
    onVoiceBroadcast?.({
      roomId: body.roomId,
      event: body.event,
      payload: body.payload,
      targetProfileIds: body.targetProfileIds,
      broadcastLobby: body.broadcastLobby,
    });
    return { ok: true };
  });
}
