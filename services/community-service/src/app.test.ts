import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { canAssignRole, canModerate, formatEventReminder, isValidIanaTimeZone } from './policy.js';
import { CommunityPermissionError, InvalidTimeZoneError, type CommunityRepository } from './repository.js';

const OWNER = '11111111-1111-4111-8111-111111111111';
const MOD = '22222222-2222-4222-8222-222222222222';
const MEMBER = '33333333-3333-4333-8333-333333333333';

describe('community policy, calendar timezone, moderation & marketplace flag', () => {
  it('enforces strict role hierarchy and calendar-safe timezone reminders', () => {
    expect(canAssignRole('OWNER', 'MEMBER', 'ADMIN')).toBe(true);
    expect(canAssignRole('OWNER', 'MEMBER', 'OWNER')).toBe(false);
    expect(canAssignRole('ADMIN', 'MEMBER', 'MODERATOR')).toBe(true);
    expect(canAssignRole('ADMIN', 'MEMBER', 'ADMIN')).toBe(false);
    expect(canAssignRole('MODERATOR', 'MEMBER', 'MODERATOR')).toBe(false);
    expect(canModerate('MODERATOR')).toBe(true);
    expect(canModerate('MEMBER')).toBe(false);

    expect(isValidIanaTimeZone('Asia/Kolkata')).toBe(true);
    expect(isValidIanaTimeZone('Invalid/Zone')).toBe(false);
    const reminder = formatEventReminder('2026-12-01T14:00:00Z', 'America/New_York');
    expect(reminder.reminderAtIso).toBe('2026-12-01T13:30:00.000Z');
  });

  it('rejects forbidden role assignments, ensures RSVP idempotency, and gates marketplace behind flag', async () => {
    const rsvps = new Map<string, string>();
    const repo: CommunityRepository = {
      isReady: async () => true,
      createCommunity: async (userId, input) => ({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        slug: input.slug, name: input.name, description: input.description,
        ownerId: userId, topics: input.topics, rules: input.rules, memberCount: 1,
        createdAt: new Date().toISOString(),
      }),
      listCommunities: async () => ({ items: [], nextCursor: null }),
      joinCommunity: async (userId, communityId) => ({ communityId, userId, role: 'MEMBER' }),
      updateMemberRole: async () => { throw new CommunityPermissionError(); },
      createModerationItem: async (userId, communityId, input) => ({
        id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        communityId, reporterId: userId, targetType: input.targetType, targetId: input.targetId,
        reason: input.reason, status: 'OPEN', resolvedBy: null, note: null, createdAt: new Date().toISOString(),
      }),
      listModerationQueue: async () => ({ items: [], nextCursor: null }),
      resolveModerationItem: async (actorId, communityId, itemId, input) => ({
        id: itemId, communityId, reporterId: MEMBER, targetType: 'POST', targetId: MEMBER,
        reason: 'Spam', status: input.decision, resolvedBy: actorId, note: input.note ?? null,
        createdAt: new Date().toISOString(),
      }),
      createCreatorPage: async (userId, input) => ({
        id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
        slug: input.slug, title: input.title, category: input.category,
        ownerId: userId, viewsCount: 0, followsCount: 0, clicksCount: 0, createdAt: new Date().toISOString(),
      }),
      recordPageInsight: async (_actorId, pageId, input) => ({
        id: pageId, slug: 'creator', title: 'Creator', category: 'Tech',
        ownerId: OWNER, viewsCount: input.metric === 'VIEW' ? input.count : 0,
        followsCount: 0, clicksCount: 0, createdAt: new Date().toISOString(),
      }),
      createEvent: async (_userId, input) => {
        if (!isValidIanaTimeZone(input.timezone)) throw new InvalidTimeZoneError();
        return {
          id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
          communityId: input.communityId ?? null, hostId: OWNER, title: input.title,
          startsAtIso: input.startsAtIso, timezone: input.timezone,
          localDisplay: 'Dec 1, 2026', reminderAtIso: input.startsAtIso,
          location: input.location, goingCount: 0, createdAt: new Date().toISOString(),
        };
      },
      listEvents: async () => ({ items: [], nextCursor: null }),
      rsvpEvent: async (userId, eventId, status, idempotencyKey) => {
        if (rsvps.has(idempotencyKey)) return { eventId, userId, status: rsvps.get(idempotencyKey)! };
        rsvps.set(idempotencyKey, status);
        return { eventId, userId, status };
      },
      createListing: async (userId, input) => ({
        id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
        sellerId: userId, title: input.title, priceCents: input.priceCents,
        currency: input.currency, location: input.location, status: 'ACTIVE', createdAt: new Date().toISOString(),
      }),
      listListings: async () => ({ items: [], nextCursor: null }),
    };

    const disabledApp = buildApp({ repository: repo, enableMarketplaceLite: false });
    const flagBlocked = await disabledApp.inject({
      method: 'GET',
      url: '/v1/marketplace/listings?limit=10',
      headers: { 'x-genx-user-id': OWNER },
    });
    expect(flagBlocked.statusCode).toBe(503);
    expect(flagBlocked.json().flag).toBe('ENABLE_MARKETPLACE_LITE');

    const badTz = await disabledApp.inject({
      method: 'POST',
      url: '/v1/events',
      headers: { 'x-genx-user-id': OWNER },
      payload: {
        title: 'Launch Meetup',
        startsAtIso: '2026-12-01T14:00:00Z',
        timezone: 'Mars/Olympus',
        location: 'Online',
        idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000001',
      },
    });
    expect(badTz.statusCode).toBe(400);

    const rsvpKey = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000002';
    const rsvp1 = await disabledApp.inject({
      method: 'POST',
      url: '/v1/events/dddddddd-dddd-4ddd-8ddd-dddddddddddd/rsvp',
      headers: { 'x-genx-user-id': MEMBER },
      payload: { status: 'GOING', idempotencyKey: rsvpKey },
    });
    expect(rsvp1.statusCode).toBe(200);

    // Replaying same idempotencyKey preserves original 'GOING' decision
    const rsvp2 = await disabledApp.inject({
      method: 'POST',
      url: '/v1/events/dddddddd-dddd-4ddd-8ddd-dddddddddddd/rsvp',
      headers: { 'x-genx-user-id': MEMBER },
      payload: { status: 'NOT_GOING', idempotencyKey: rsvpKey },
    });
    expect(rsvp2.json().status).toBe('GOING');

    const roleDeny = await disabledApp.inject({
      method: 'POST',
      url: '/v1/communities/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/members/' + MEMBER + '/role',
      headers: { 'x-genx-user-id': MOD },
      payload: { role: 'ADMIN', idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000003' },
    });
    expect(roleDeny.statusCode).toBe(403);

    const enabledApp = buildApp({ repository: repo, enableMarketplaceLite: true });
    const createdListing = await enabledApp.inject({
      method: 'POST',
      url: '/v1/marketplace/listings',
      headers: { 'x-genx-user-id': OWNER },
      payload: { title: 'Studio Mic', priceCents: 12900, currency: 'USD', location: 'NYC', idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000004' },
    });
    expect(createdListing.statusCode).toBe(201);
  });
});
