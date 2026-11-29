import { describe, expect, it } from 'vitest';
import type { PrismaClient } from './generated/prisma/index.js';
import type { DmReadService } from './dm-read-queries.js';
import type { DmMutationService } from './dm-service.js';
import { InvalidRecipientError } from './dm-types.js';
import { listShareRecipients, sendPostShareBatch } from './share-service.js';

const SENDER = '123e4567-e89b-12d3-a456-426614174000';
const RECIPIENT_A = '123e4567-e89b-12d3-a456-426614174011';
const RECIPIENT_B = '123e4567-e89b-12d3-a456-426614174012';
const POST_ID = '123e4567-e89b-12d3-a456-426614174050';

describe('share-service domain', () => {
  it('orders recent chat partners first, dedupes graph users, and excludes self', async () => {
    let call = 0;
    const prisma = {
      $queryRawUnsafe: async () => {
        call += 1;
        if (call === 1) {
          return [
            { id: RECIPIENT_A, username: 'alice', name: 'Alice', avatarObjectKey: null, verified: false, isRecentChat: true, sortTs: new Date() },
          ];
        }
        return [
          { id: RECIPIENT_A, username: 'alice', name: 'Alice', avatarObjectKey: null, verified: false, isRecentChat: false },
          { id: RECIPIENT_B, username: 'bob', name: 'Bob', avatarObjectKey: 'av/bob.jpg', verified: true, isRecentChat: false },
        ];
      },
    } as unknown as PrismaClient;

    const reader = {
      getTables: async () => ({
        convTbl: 'c',
        memberTbl: 'cm',
        msgTbl: 'm',
        userTbl: 'u',
        profileTbl: 'p',
        relTbl: 'rel',
        mediaTbl: 'ma',
        blockTbl: null,
      }),
    } as unknown as DmReadService;

    const res = await listShareRecipients(prisma, reader, SENDER, '');
    expect(res.items.map((x) => ({ id: x.id, recent: x.isRecentChat }))).toEqual([
      { id: RECIPIENT_A, recent: true },
      { id: RECIPIENT_B, recent: false },
    ]);
  });

  it('caps share batch at 15 unique recipients and creates POST_SHARE + note messages', async () => {
    const sentMessages: Array<{ type: string; sharedPostId?: string | undefined; text?: string | undefined }> = [];
    const mutations = {
      resolveOrCreateDirect: async () => ({ conversationId: '123e4567-e89b-12d3-a456-426614174090', status: 'ACTIVE' as const, created: false }),
      sendMessage: async (_sender: string, input: { type: string; sharedPostId?: string; text?: string }) => {
        sentMessages.push(input);
        return { message: { id: 'm1' }, conversationStatus: 'ACTIVE' as const, memberIds: [SENDER, RECIPIENT_A], recipientIds: [RECIPIENT_A] };
      },
    } as unknown as DmMutationService;

    const res = await sendPostShareBatch(mutations, SENDER, {
      postId: POST_ID,
      recipientIds: [RECIPIENT_A, RECIPIENT_A, SENDER],
      message: 'Check this out',
    });
    expect(res.sentCount).toBe(1);
    expect(sentMessages).toEqual([
      { conversationId: '123e4567-e89b-12d3-a456-426614174090', type: 'POST_SHARE', sharedPostId: POST_ID, idempotencyKey: expect.any(String) },
      { conversationId: '123e4567-e89b-12d3-a456-426614174090', type: 'TEXT', text: 'Check this out', idempotencyKey: expect.any(String) },
    ]);

    const sixteen = Array.from({ length: 16 }, (_, i) => `123e4567-e89b-12d3-a456-4266141741${String(i).padStart(2, '0')}`);
    await expect(sendPostShareBatch(mutations, SENDER, { postId: POST_ID, recipientIds: sixteen })).rejects.toBeInstanceOf(InvalidRecipientError);
  });
});
