import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { ConversationAccessError, type MessagingRepository } from './repository.js';

describe('messaging boundary', () => {
  it('rejects anonymous conversation creation', async () => {
    const app = buildApp({ repository: { createConversation: async () => ({ id: 'unused' }), send: async () => { throw new Error('unused'); }, markReceipt: async () => { throw new Error('unused'); }, edit: async () => { throw new Error('unused'); }, unsend: async () => { throw new Error('unused'); }, addReaction: async () => { throw new Error('unused'); }, removeReaction: async () => { throw new Error('unused'); }, setMute: async () => { throw new Error('unused'); }, setArchive: async () => { throw new Error('unused'); }, search: async () => ({ items: [] }), isMember: async () => false, isReady: async () => true } });
    const response = await app.inject({ method: 'POST', url: '/v1/conversations', payload: { memberIds: ['123e4567-e89b-12d3-a456-426614174001', '123e4567-e89b-12d3-a456-426614174002'], idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(401);
    await app.close();
  });
  it('uses the internal verified subject and blocks non-members', async () => {
    let creator = '';
    const repository: MessagingRepository = { createConversation: async (userId) => { creator = userId; return { id: '123e4567-e89b-12d3-a456-426614174003' }; }, send: async () => { throw new ConversationAccessError(); }, markReceipt: async () => { throw new ConversationAccessError(); }, edit: async () => { throw new Error('unused'); }, unsend: async () => { throw new Error('unused'); }, addReaction: async () => { throw new Error('unused'); }, removeReaction: async () => { throw new Error('unused'); }, setMute: async () => { throw new Error('unused'); }, setArchive: async () => { throw new Error('unused'); }, search: async () => ({ items: [] }), isMember: async () => false, isReady: async () => true };
    const app = buildApp({ repository }); const headers = { 'x-genx-user-id': '123e4567-e89b-12d3-a456-426614174000' };
    const created = await app.inject({ method: 'POST', url: '/v1/conversations', headers, payload: { memberIds: ['123e4567-e89b-12d3-a456-426614174001', '123e4567-e89b-12d3-a456-426614174002'], idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(created.statusCode).toBe(201); expect(creator).toBe(headers['x-genx-user-id']);
    const denied = await app.inject({ method: 'POST', url: '/v1/messages', headers, payload: { conversationId: '123e4567-e89b-12d3-a456-426614174003', body: 'Hello', idempotencyKey: 'b6edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(denied.statusCode).toBe(403);
    await app.close();
  });
});
