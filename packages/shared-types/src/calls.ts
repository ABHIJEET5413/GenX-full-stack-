import { z } from 'zod';

export const callEndReasonSchema = z.enum([
  'COMPLETED',
  'DECLINED',
  'MISSED',
  'CANCELED',
  'BUSY',
  'FAILED',
  'DISCONNECTED',
]);
export type CallEndReason = z.infer<typeof callEndReasonSchema>;

export const callLifecycleStateSchema = z.enum(['RINGING', 'ACTIVE', 'ENDED']);
export type CallLifecycleState = z.infer<typeof callLifecycleStateSchema>;

export const callInvitePayloadSchema = z
  .object({
    calleeId: z.string().uuid().optional(),
    recipientId: z.string().uuid().optional(),
    conversationId: z.string().uuid(),
    type: z.enum(['audio', 'video']),
  })
  .strict()
  .refine((v) => Boolean(v.calleeId ?? v.recipientId), { message: 'calleeId is required' });

export const callActionIdSchema = z.object({ callId: z.string().uuid() }).strict();

export const callEndSocketSchema = z
  .object({
    callId: z.string().uuid(),
    reason: callEndReasonSchema.optional(),
  })
  .strict();

export const callSignalSocketSchema = z
  .object({
    callId: z.string().uuid(),
    kind: z.enum(['OFFER', 'ANSWER', 'ICE_CANDIDATE', 'SCREEN_SHARE', 'CAMERA_STATE']),
    payload: z.record(z.string(), z.unknown()),
  })
  .strict();

export const callBeaconEndSchema = z
  .object({
    reason: callEndReasonSchema.optional(),
  })
  .strict();

export type CallPeerMeta = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
};

export type DmCallEventMetadata = {
  kind: 'CALL_RECORD';
  callId: string;
  mode: 'AUDIO' | 'VIDEO';
  endReason: CallEndReason;
  durationSec: number;
  callerId: string;
  callerName: string;
};

export type CallNotificationMetadata = {
  callId: string;
  mode: 'AUDIO' | 'VIDEO';
  status: 'RINGING' | 'ANSWERED' | 'MISSED' | 'DECLINED' | 'CANCELED';
  callerName: string;
  callerUsername: string;
  conversationId: string;
};
