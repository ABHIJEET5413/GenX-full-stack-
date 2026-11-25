import { randomUUID } from 'node:crypto';
import { buildCursorPage, decodeCursor, type CursorPage } from '@genx/cursor';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import {
  canAssignRole,
  canModerate,
  formatEventReminder,
  isValidIanaTimeZone,
  type CommunityRole,
} from './policy.js';
import {
  CommunityNotFoundError,
  CommunityPermissionError,
  InvalidTimeZoneError,
  type CommunityEventView,
  type CommunityRepository,
  type CommunityView,
  type CreatorPageView,
  type MarketplaceListingView,
  type ModerationItemView,
} from './repository.js';

type DateIdCursor = { createdAt: string; id: string };

export class PrismaCommunityRepository implements CommunityRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  async createCommunity(
    userId: string,
    input: { slug: string; name: string; description: string; topics: string[]; rules: string[]; idempotencyKey: string },
  ): Promise<CommunityView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.communityOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const c = await db.community.findUniqueOrThrow({ where: { id: prior.resourceId }, include: { _count: { select: { members: true } } } });
        return { id: c.id, slug: c.slug, name: c.name, description: c.description, ownerId: c.ownerId, topics: c.topics, rules: c.rules, memberCount: c._count.members, createdAt: c.createdAt.toISOString() };
      }

      const id = randomUUID();
      const created = await db.community.create({
        data: {
          id,
          slug: input.slug,
          name: input.name,
          description: input.description,
          ownerId: userId,
          topics: input.topics,
          rules: input.rules,
          members: { create: { userId, role: 'OWNER' } },
        },
        include: { _count: { select: { members: true } } },
      });
      await db.communityOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, resourceId: id, action: 'CREATE_COMMUNITY' } });
      return {
        id: created.id,
        slug: created.slug,
        name: created.name,
        description: created.description,
        ownerId: created.ownerId,
        topics: created.topics,
        rules: created.rules,
        memberCount: created._count.members,
        createdAt: created.createdAt.toISOString(),
      };
    });
  }

  async listCommunities(cursor: string | undefined, limit: number): Promise<CursorPage<CommunityView>> {
    const key = cursor ? decodeCursor<DateIdCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.community.findMany({
      where: key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {},
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      include: { _count: { select: { members: true } } },
    });
    const page = buildCursorPage(rows, limit, (r) => ({ createdAt: r.createdAt.toISOString(), id: r.id }));
    return {
      items: page.items.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        description: c.description,
        ownerId: c.ownerId,
        topics: c.topics,
        rules: c.rules,
        memberCount: c._count.members,
        createdAt: c.createdAt.toISOString(),
      })),
      nextCursor: page.nextCursor,
    };
  }

  async joinCommunity(userId: string, communityId: string, idempotencyKey: string): Promise<{ communityId: string; userId: string; role: CommunityRole }> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.communityOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey } } });
      const exists = await db.community.findUnique({ where: { id: communityId } });
      if (!exists) throw new CommunityNotFoundError('Community not found');
      const member = await db.communityMember.upsert({
        where: { communityId_userId: { communityId, userId } },
        create: { communityId, userId, role: 'MEMBER' },
        update: {},
      });
      if (!prior) {
        await db.communityOperation.create({ data: { id: randomUUID(), userId, idempotencyKey, resourceId: communityId, action: 'JOIN_COMMUNITY' } });
      }
      return { communityId, userId, role: member.role as CommunityRole };
    });
  }

  async updateMemberRole(
    actorId: string,
    communityId: string,
    memberId: string,
    role: CommunityRole,
    idempotencyKey: string,
  ): Promise<{ communityId: string; userId: string; role: CommunityRole }> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const actor = await db.communityMember.findUnique({ where: { communityId_userId: { communityId, userId: actorId } } });
      if (!actor) throw new CommunityPermissionError('Not a member of this community');
      const target = await db.communityMember.findUnique({ where: { communityId_userId: { communityId, userId: memberId } } });
      if (!target) throw new CommunityNotFoundError('Target member not found');

      if (!canAssignRole(actor.role as CommunityRole, target.role as CommunityRole, role)) {
        throw new CommunityPermissionError('Role hierarchy forbids this assignment');
      }

      const prior = await db.communityOperation.findUnique({ where: { userId_idempotencyKey: { userId: actorId, idempotencyKey } } });
      if (prior) return { communityId, userId: memberId, role: target.role as CommunityRole };

      const updated = await db.communityMember.update({
        where: { communityId_userId: { communityId, userId: memberId } },
        data: { role },
      });
      await db.communityOperation.create({ data: { id: randomUUID(), userId: actorId, idempotencyKey, resourceId: communityId, action: 'UPDATE_ROLE' } });
      return { communityId, userId: memberId, role: updated.role as CommunityRole };
    });
  }

  async createModerationItem(
    userId: string,
    communityId: string,
    input: { targetType: 'POST' | 'COMMENT' | 'USER'; targetId: string; reason: string; idempotencyKey: string },
  ): Promise<ModerationItemView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.communityOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const m = await db.moderationItem.findUniqueOrThrow({ where: { id: prior.resourceId } });
        return {
          id: m.id, communityId: m.communityId, reporterId: m.reporterId,
          targetType: m.targetType as 'POST' | 'COMMENT' | 'USER', targetId: m.targetId,
          reason: m.reason, status: m.status as ModerationItemView['status'],
          resolvedBy: m.resolvedBy, note: m.note, createdAt: m.createdAt.toISOString(),
        };
      }

      const community = await db.community.findUnique({ where: { id: communityId } });
      if (!community) throw new CommunityNotFoundError('Community not found');

      const id = randomUUID();
      const created = await db.moderationItem.create({
        data: { id, communityId, reporterId: userId, targetType: input.targetType, targetId: input.targetId, reason: input.reason },
      });
      await db.communityOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, resourceId: id, action: 'REPORT_MOD' } });
      return {
        id: created.id, communityId: created.communityId, reporterId: created.reporterId,
        targetType: created.targetType as 'POST' | 'COMMENT' | 'USER', targetId: created.targetId,
        reason: created.reason, status: created.status as ModerationItemView['status'],
        resolvedBy: created.resolvedBy, note: created.note, createdAt: created.createdAt.toISOString(),
      };
    });
  }

  async listModerationQueue(actorId: string, communityId: string, cursor: string | undefined, limit: number): Promise<CursorPage<ModerationItemView>> {
    const member = await this.prisma.communityMember.findUnique({ where: { communityId_userId: { communityId, userId: actorId } } });
    if (!member || !canModerate(member.role as CommunityRole)) throw new CommunityPermissionError();

    const key = cursor ? decodeCursor<DateIdCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.moderationItem.findMany({
      where: {
        communityId,
        ...(key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });
    const page = buildCursorPage(rows, limit, (r) => ({ createdAt: r.createdAt.toISOString(), id: r.id }));
    return {
      items: page.items.map((m) => ({
        id: m.id, communityId: m.communityId, reporterId: m.reporterId,
        targetType: m.targetType as 'POST' | 'COMMENT' | 'USER', targetId: m.targetId,
        reason: m.reason, status: m.status as ModerationItemView['status'],
        resolvedBy: m.resolvedBy, note: m.note, createdAt: m.createdAt.toISOString(),
      })),
      nextCursor: page.nextCursor,
    };
  }

  async resolveModerationItem(
    actorId: string,
    communityId: string,
    itemId: string,
    input: { decision: 'APPROVED' | 'REMOVED' | 'DISMISSED'; note?: string | undefined; idempotencyKey: string },
  ): Promise<ModerationItemView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const member = await db.communityMember.findUnique({ where: { communityId_userId: { communityId, userId: actorId } } });
      if (!member || !canModerate(member.role as CommunityRole)) throw new CommunityPermissionError();

      const prior = await db.communityOperation.findUnique({ where: { userId_idempotencyKey: { userId: actorId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const m = await db.moderationItem.findUniqueOrThrow({ where: { id: itemId } });
        return {
          id: m.id, communityId: m.communityId, reporterId: m.reporterId,
          targetType: m.targetType as 'POST' | 'COMMENT' | 'USER', targetId: m.targetId,
          reason: m.reason, status: m.status as ModerationItemView['status'],
          resolvedBy: m.resolvedBy, note: m.note, createdAt: m.createdAt.toISOString(),
        };
      }

      const item = await db.moderationItem.findUnique({ where: { id: itemId } });
      if (!item || item.communityId !== communityId) throw new CommunityNotFoundError('Moderation item not found');

      const updated = await db.moderationItem.update({
        where: { id: itemId },
        data: { status: input.decision, resolvedBy: actorId, note: input.note ?? null, resolvedAt: new Date() },
      });
      await db.communityOperation.create({ data: { id: randomUUID(), userId: actorId, idempotencyKey: input.idempotencyKey, resourceId: itemId, action: 'RESOLVE_MOD' } });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'community.moderation.resolved.v1',
          payload: { communityId, itemId, moderatorId: actorId, decision: input.decision, idempotencyKey: input.idempotencyKey } as Prisma.InputJsonValue,
        },
      });
      return {
        id: updated.id, communityId: updated.communityId, reporterId: updated.reporterId,
        targetType: updated.targetType as 'POST' | 'COMMENT' | 'USER', targetId: updated.targetId,
        reason: updated.reason, status: updated.status as ModerationItemView['status'],
        resolvedBy: updated.resolvedBy, note: updated.note, createdAt: updated.createdAt.toISOString(),
      };
    });
  }

  async createCreatorPage(
    userId: string,
    input: { slug: string; title: string; category: string; idempotencyKey: string },
  ): Promise<CreatorPageView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.communityOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const p = await db.creatorPage.findUniqueOrThrow({ where: { id: prior.resourceId } });
        return { ...p, createdAt: p.createdAt.toISOString() };
      }
      const id = randomUUID();
      const created = await db.creatorPage.create({ data: { id, slug: input.slug, title: input.title, category: input.category, ownerId: userId } });
      await db.communityOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, resourceId: id, action: 'CREATE_PAGE' } });
      return { ...created, createdAt: created.createdAt.toISOString() };
    });
  }

  async recordPageInsight(
    actorId: string,
    pageId: string,
    input: { metric: 'VIEW' | 'FOLLOW' | 'CLICK'; count: number; idempotencyKey: string },
  ): Promise<CreatorPageView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.communityOperation.findUnique({ where: { userId_idempotencyKey: { userId: actorId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const p = await db.creatorPage.findUniqueOrThrow({ where: { id: pageId } });
        return { ...p, createdAt: p.createdAt.toISOString() };
      }
      const existing = await db.creatorPage.findUnique({ where: { id: pageId } });
      if (!existing) throw new CommunityNotFoundError('Creator page not found');

      const updated = await db.creatorPage.update({
        where: { id: pageId },
        data: {
          ...(input.metric === 'VIEW' ? { viewsCount: { increment: input.count } } : {}),
          ...(input.metric === 'FOLLOW' ? { followsCount: { increment: input.count } } : {}),
          ...(input.metric === 'CLICK' ? { clicksCount: { increment: input.count } } : {}),
        },
      });
      await db.communityOperation.create({ data: { id: randomUUID(), userId: actorId, idempotencyKey: input.idempotencyKey, resourceId: pageId, action: 'PAGE_INSIGHT' } });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'community.page.insight-recorded.v1',
          payload: { pageId, actorId, metric: input.metric, count: input.count, idempotencyKey: input.idempotencyKey } as Prisma.InputJsonValue,
        },
      });
      return { ...updated, createdAt: updated.createdAt.toISOString() };
    });
  }

  async createEvent(
    userId: string,
    input: { communityId?: string | undefined; title: string; startsAtIso: string; timezone: string; location: string; idempotencyKey: string },
  ): Promise<CommunityEventView> {
    if (!isValidIanaTimeZone(input.timezone)) throw new InvalidTimeZoneError();
    const formatted = formatEventReminder(input.startsAtIso, input.timezone);

    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.communityOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const ev = await db.communityEvent.findUniqueOrThrow({ where: { id: prior.resourceId }, include: { rsvps: true } });
        const fmt = formatEventReminder(ev.startsAt.toISOString(), ev.timezone);
        return {
          id: ev.id, communityId: ev.communityId, hostId: ev.hostId, title: ev.title,
          startsAtIso: fmt.utcIso, timezone: ev.timezone, localDisplay: fmt.localDisplay, reminderAtIso: fmt.reminderAtIso,
          location: ev.location, goingCount: ev.rsvps.filter((r) => r.status === 'GOING').length, createdAt: ev.createdAt.toISOString(),
        };
      }
      const id = randomUUID();
      const ev = await db.communityEvent.create({
        data: { id, communityId: input.communityId ?? null, hostId: userId, title: input.title, startsAt: new Date(formatted.utcIso), timezone: input.timezone, location: input.location },
      });
      await db.communityOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, resourceId: id, action: 'CREATE_EVENT' } });
      return {
        id: ev.id, communityId: ev.communityId, hostId: ev.hostId, title: ev.title,
        startsAtIso: formatted.utcIso, timezone: ev.timezone, localDisplay: formatted.localDisplay, reminderAtIso: formatted.reminderAtIso,
        location: ev.location, goingCount: 0, createdAt: ev.createdAt.toISOString(),
      };
    });
  }

  async listEvents(cursor: string | undefined, limit: number): Promise<CursorPage<CommunityEventView>> {
    const key = cursor ? decodeCursor<DateIdCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.communityEvent.findMany({
      where: key && keyDate ? { OR: [{ startsAt: { lt: keyDate } }, { startsAt: keyDate, id: { lt: key.id } }] } : {},
      orderBy: [{ startsAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      include: { rsvps: true },
    });
    const page = buildCursorPage(rows, limit, (r) => ({ createdAt: r.startsAt.toISOString(), id: r.id }));
    return {
      items: page.items.map((ev) => {
        const fmt = formatEventReminder(ev.startsAt.toISOString(), ev.timezone);
        return {
          id: ev.id, communityId: ev.communityId, hostId: ev.hostId, title: ev.title,
          startsAtIso: fmt.utcIso, timezone: ev.timezone, localDisplay: fmt.localDisplay, reminderAtIso: fmt.reminderAtIso,
          location: ev.location, goingCount: ev.rsvps.filter((r) => r.status === 'GOING').length, createdAt: ev.createdAt.toISOString(),
        };
      }),
      nextCursor: page.nextCursor,
    };
  }

  async rsvpEvent(
    userId: string,
    eventId: string,
    status: 'GOING' | 'MAYBE' | 'NOT_GOING',
    idempotencyKey: string,
  ): Promise<{ eventId: string; userId: string; status: string }> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.communityOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey } } });
      if (prior) {
        const current = await db.eventRsvp.findUniqueOrThrow({ where: { eventId_userId: { eventId, userId } } });
        return { eventId, userId, status: current.status };
      }
      const ev = await db.communityEvent.findUnique({ where: { id: eventId } });
      if (!ev) throw new CommunityNotFoundError('Event not found');

      const rsvp = await db.eventRsvp.upsert({
        where: { eventId_userId: { eventId, userId } },
        create: { eventId, userId, status },
        update: { status },
      });
      await db.communityOperation.create({ data: { id: randomUUID(), userId, idempotencyKey, resourceId: eventId, action: 'RSVP_EVENT' } });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'community.event.rsvp.v1',
          payload: { eventId, userId, status, idempotencyKey } as Prisma.InputJsonValue,
        },
      });
      return { eventId, userId, status: rsvp.status };
    });
  }

  async createListing(
    userId: string,
    input: { title: string; priceCents: number; currency: string; location: string; idempotencyKey: string },
  ): Promise<MarketplaceListingView> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.communityOperation.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const l = await db.marketplaceListing.findUniqueOrThrow({ where: { id: prior.resourceId } });
        return { ...l, createdAt: l.createdAt.toISOString() };
      }
      const id = randomUUID();
      const listing = await db.marketplaceListing.create({
        data: { id, sellerId: userId, title: input.title, priceCents: input.priceCents, currency: input.currency, location: input.location },
      });
      await db.communityOperation.create({ data: { id: randomUUID(), userId, idempotencyKey: input.idempotencyKey, resourceId: id, action: 'CREATE_LISTING' } });
      await db.outboxEvent.create({
        data: {
          id: randomUUID(),
          topic: 'community.marketplace.listing-created.v1',
          payload: { listingId: id, sellerId: userId, priceCents: input.priceCents, currency: input.currency, idempotencyKey: input.idempotencyKey } as Prisma.InputJsonValue,
        },
      });
      return { ...listing, createdAt: listing.createdAt.toISOString() };
    });
  }

  async listListings(cursor: string | undefined, limit: number): Promise<CursorPage<MarketplaceListingView>> {
    const key = cursor ? decodeCursor<DateIdCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const rows = await this.prisma.marketplaceListing.findMany({
      where: key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {},
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });
    const page = buildCursorPage(rows, limit, (r) => ({ createdAt: r.createdAt.toISOString(), id: r.id }));
    return { items: page.items.map((l) => ({ ...l, createdAt: l.createdAt.toISOString() })), nextCursor: page.nextCursor };
  }
}
