import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { UnavailableContentRepository } from './repository.js';
import { canViewStory, type StoryDetail, type StoryRepository, type StoryViewerContext } from './stories.js';

const authorId = '123e4567-e89b-12d3-a456-426614174000';
const followerId = '123e4567-e89b-12d3-a456-426614174001';
const closeFriendId = '123e4567-e89b-12d3-a456-426614174002';
const customId = '123e4567-e89b-12d3-a456-426614174003';
const strangerId = '123e4567-e89b-12d3-a456-426614174004';

const ctxFor = (viewerId: string, opts: { following?: boolean; closeFriend?: boolean; blocked?: boolean } = {}): StoryViewerContext => ({
  viewerId,
  followingIds: opts.following ? new Set([authorId]) : new Set(),
  closeFriendOfIds: opts.closeFriend ? new Set([authorId]) : new Set(),
  blockedIds: opts.blocked ? new Set([authorId]) : new Set(),
});

describe('story audience controls and API', () => {
  it('enforces PUBLIC, FOLLOWERS, CLOSE_FRIENDS, CUSTOM, and block policies', () => {
    expect(canViewStory({ authorId, audience: 'PUBLIC' }, ctxFor(strangerId))).toBe(true);
    expect(canViewStory({ authorId, audience: 'PUBLIC' }, ctxFor(strangerId, { blocked: true }))).toBe(false);
    expect(canViewStory({ authorId, audience: 'FOLLOWERS' }, ctxFor(strangerId))).toBe(false);
    expect(canViewStory({ authorId, audience: 'FOLLOWERS' }, ctxFor(followerId, { following: true }))).toBe(true);
    expect(canViewStory({ authorId, audience: 'CLOSE_FRIENDS' }, ctxFor(followerId, { following: true }))).toBe(false);
    expect(canViewStory({ authorId, audience: 'CLOSE_FRIENDS' }, ctxFor(closeFriendId, { closeFriend: true }))).toBe(true);
    expect(canViewStory({ authorId, audience: 'CUSTOM', customMemberIds: [customId] }, ctxFor(customId))).toBe(true);
    expect(canViewStory({ authorId, audience: 'CUSTOM', customMemberIds: [customId] }, ctxFor(strangerId))).toBe(false);
    expect(canViewStory({ authorId, audience: 'CUSTOM', customMemberIds: [] }, ctxFor(authorId))).toBe(true);
  });

  it('serves story feed, view tracking, polls, and highlights via HTTP', async () => {
    const sampleStory: StoryDetail = {
      id: '223e4567-e89b-12d3-a456-426614174010', authorId, audience: 'FOLLOWERS',
      expiresAt: new Date(Date.now() + 86_400_000), createdAt: new Date(),
      media: [{ mediaId: '323e4567-e89b-12d3-a456-426614174020', objectKey: 'stories/a.jpg', contentType: 'image/jpeg' }],
      viewCount: 3, reactionCount: 1, replyCount: 0,
      polls: [{ id: '423e4567-e89b-12d3-a456-426614174030', question: 'Vibe?', options: ['Neon', 'Dark'], counts: [2, 1], myVote: 0 }],
      questions: [],
    };
    let capturedContext: StoryViewerContext | undefined;
    const stories: StoryRepository = {
      create: async () => sampleStory,
      listFeed: async (ctx) => { capturedContext = ctx; return { items: canViewStory(sampleStory, ctx) ? [sampleStory] : [] }; },
      getStory: async (id, ctx) => (id === sampleStory.id && canViewStory(sampleStory, ctx) ? sampleStory : null),
      recordView: async () => ({ viewCount: 4 }),
      listViews: async () => ({ items: [{ viewerId: followerId, viewedAt: new Date() }] }),
      votePoll: async (_u, input) => ({ pollId: input.pollId, counts: [3, 1] }),
      createHighlight: async (ownerId, input) => ({ id: '523e4567-e89b-12d3-a456-426614174040', ownerId, title: input.title, coverMediaId: null, createdAt: new Date(), storyIds: input.storyIds }),
    };
    const app = buildApp({ repository: new UnavailableContentRepository(), stories });

    const deniedRes = await app.inject({ method: 'GET', url: '/v1/stories/feed', headers: { 'x-genx-user-id': strangerId } });
    expect(deniedRes.statusCode).toBe(200);
    expect(deniedRes.json().items).toHaveLength(0);

    const allowedRes = await app.inject({ method: 'GET', url: '/v1/stories/feed', headers: { 'x-genx-user-id': followerId, 'x-genx-following': authorId } });
    expect(allowedRes.statusCode).toBe(200);
    expect(allowedRes.json().items).toHaveLength(1);
    expect(capturedContext?.followingIds.has(authorId)).toBe(true);

    const viewRes = await app.inject({ method: 'POST', url: `/v1/stories/${sampleStory.id}/view`, headers: { 'x-genx-user-id': followerId }, payload: { idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(viewRes.statusCode).toBe(200);
    expect(viewRes.json()).toEqual({ viewCount: 4 });

    const voteRes = await app.inject({ method: 'POST', url: '/v1/stories/polls/vote', headers: { 'x-genx-user-id': followerId }, payload: { pollId: sampleStory.polls[0]!.id, optionIndex: 0, idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130d' } });
    expect(voteRes.statusCode).toBe(200);
    expect(voteRes.json()).toEqual({ pollId: sampleStory.polls[0]!.id, counts: [3, 1] });

    const hlRes = await app.inject({ method: 'POST', url: '/v1/stories/highlights', headers: { 'x-genx-user-id': authorId }, payload: { title: 'Tokyo', storyIds: [sampleStory.id], idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130e' } });
    expect(hlRes.statusCode).toBe(201);
    expect(hlRes.json().title).toBe('Tokyo');
    await app.close();
  });
});
