import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaClient } from './generated/prisma/index.js';
import { buildApp } from './app.js';
import {
  computeAgeYears,
  isAdult,
  LocationNearbyService,
  roundCoord2Decimals,
  toDistanceLabel,
} from './location-nearby.js';
import { InMemoryRateLimiter } from '@genx/resilience';
import { UnavailableAuthRepository } from './repository.js';

describe('location-nearby unit checks', () => {
  it('rounds coordinates to 2 decimal places and derives coarse labels & adult checks', () => {
    expect(roundCoord2Decimals(28.6139123)).toBe(28.61);
    expect(roundCoord2Decimals(77.2090212)).toBe(77.21);
    expect(roundCoord2Decimals(-0.001)).toBe(0);
    expect(toDistanceLabel(0.8)).toBe('Within 5 km');
    expect(toDistanceLabel(5)).toBe('Within 5 km');
    expect(toDistanceLabel(5.01)).toBe('Within 25 km');

    const ref = new Date('2026-11-28T00:00:00.000Z');
    expect(computeAgeYears(new Date('2008-11-28T00:00:00.000Z'), ref)).toBe(18);
    expect(isAdult(new Date('2008-11-28T00:00:00.000Z'), ref)).toBe(true);
    expect(isAdult(new Date('2008-11-29T00:00:00.000Z'), ref)).toBe(false);
    expect(isAdult(null, ref)).toBe(false);
  });

  it('rejects guest accounts and enforces 6/hr location update rate limit', async () => {
    const userId = randomUUID();
    const mockPrisma = {
      $queryRawUnsafe: async (sql: string) => {
        if (sql.includes('to_regclass')) {
          return [{ user_tbl: 'auth."User"', profile_tbl: null, rel_tbl: null, block_tbl: null, media_tbl: null }];
        }
        return [{
          id: userId,
          accountType: 'NORMAL',
          dob: new Date('1995-05-05T00:00:00.000Z'),
          birthDate: null,
          lat: null,
          lng: null,
          locationUpdatedAt: null,
          showNearby: false,
        }];
      },
      $executeRawUnsafe: async () => 1,
    } as unknown as PrismaClient;

    const svc = new LocationNearbyService(mockPrisma, new InMemoryRateLimiter());
    const app = buildApp({ repository: new UnavailableAuthRepository(), locationService: svc });

    const guestNearby = await app.inject({
      method: 'GET',
      url: '/explore/nearby',
      headers: { 'x-genx-user-id': userId, 'x-genx-account-type': 'ANONYMOUS' },
    });
    expect(guestNearby.statusCode).toBe(403);
    expect(guestNearby.json().code).toBe('NORMAL_ACCOUNT_REQUIRED');

    for (let i = 0; i < 6; i += 1) {
      const ok = await app.inject({
        method: 'POST',
        url: '/v1/me/location',
        headers: { 'x-genx-user-id': userId },
        payload: { lat: 28.6139, lng: 77.209 },
      });
      expect(ok.statusCode).toBe(200);
      expect(ok.json().lat).toBeUndefined();
      expect(ok.json().lng).toBeUndefined();
    }

    const limited = await app.inject({
      method: 'POST',
      url: '/me/location',
      headers: { 'x-genx-user-id': userId },
      payload: { lat: 28.6139, lng: 77.209 },
    });
    expect(limited.statusCode).toBe(429);
    expect(limited.headers['retry-after']).toBeDefined();
    await app.close();
  });
});

const authDbUrl = process.env.AUTH_DATABASE_URL ?? process.env.DATABASE_URL;

describe.skipIf(!authDbUrl)('LocationNearbyService Neon integration', () => {
  const prisma = authDbUrl ? new PrismaClient({ datasourceUrl: authDbUrl }) : undefined;
  const tag = `loc-${Date.now()}`;
  const viewerId = randomUUID();
  const near3kmId = randomUUID();
  const near12kmId = randomUUID();
  const far50kmId = randomUUID();
  const teenId = randomUUID();
  const hiddenId = randomUUID();
  const staleId = randomUUID();
  const followedId = randomUUID();
  const blockedId = randomUUID();
  const allIds = [viewerId, near3kmId, near12kmId, far50kmId, teenId, hiddenId, staleId, followedId, blockedId];

  beforeAll(async () => {
    if (!prisma) return;
    const now = new Date();
    const staleDate = new Date(now.valueOf() - 40 * 86_400_000);
    const insertUser = async (
      id: string,
      suffix: string,
      opts: { dob: string; lat?: number; lng?: number; updatedAt?: Date; showNearby: boolean },
    ) => {
      await prisma.$executeRawUnsafe(
        `INSERT INTO auth."User" (id, username, "accountType", status, dob, email, lat, lng, "locationUpdatedAt", "showNearby")
         VALUES ($1::uuid, $2, 'NORMAL', 'ACTIVE', $3::timestamptz, $4, $5, $6, ($7::timestamptz AT TIME ZONE 'UTC'), $8)`,
        id,
        `${tag}_${suffix}`,
        opts.dob,
        `${tag}_${suffix}@example.com`,
        opts.lat ?? null,
        opts.lng ?? null,
        opts.updatedAt ?? null,
        opts.showNearby,
      );
      await prisma.$executeRawUnsafe(
        `INSERT INTO users."Profile" ("userId", "displayName", "isPrivate") VALUES ($1::uuid, $2, false)`,
        id,
        `Display ${suffix}`,
      );
    };

    // Viewer in Connaught Place, New Delhi (~28.63, 77.22)
    await insertUser(viewerId, 'viewer', { dob: '1997-04-10T00:00:00Z', showNearby: false });
    await insertUser(near3kmId, 'near3', { dob: '1997-01-01T00:00:00Z', lat: 28.65, lng: 77.23, updatedAt: now, showNearby: true });
    await insertUser(near12kmId, 'near12', { dob: '1996-01-01T00:00:00Z', lat: 28.53, lng: 77.22, updatedAt: now, showNearby: true });
    await insertUser(far50kmId, 'far50', { dob: '1996-01-01T00:00:00Z', lat: 29.10, lng: 77.22, updatedAt: now, showNearby: true });
    await insertUser(teenId, 'teen16', { dob: '2010-01-01T00:00:00Z', lat: 28.63, lng: 77.22, updatedAt: now, showNearby: true });
    await insertUser(hiddenId, 'hidden', { dob: '1996-01-01T00:00:00Z', lat: 28.63, lng: 77.22, updatedAt: now, showNearby: false });
    await insertUser(staleId, 'stale', { dob: '1996-01-01T00:00:00Z', lat: 28.63, lng: 77.22, updatedAt: staleDate, showNearby: true });
    await insertUser(followedId, 'followed', { dob: '1996-01-01T00:00:00Z', lat: 28.63, lng: 77.22, updatedAt: now, showNearby: true });
    await insertUser(blockedId, 'blocked', { dob: '1996-01-01T00:00:00Z', lat: 28.63, lng: 77.22, updatedAt: now, showNearby: true });

    await prisma.$executeRawUnsafe(
      `INSERT INTO users."Relationship" ("sourceUserId", "targetUserId", status) VALUES ($1::uuid, $2::uuid, 'FOLLOWING')`,
      viewerId,
      followedId,
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO users."Block" ("sourceUserId", "targetUserId") VALUES ($1::uuid, $2::uuid)`,
      blockedId,
      viewerId,
    );
  });

  afterAll(async () => {
    if (!prisma) return;
    await prisma.$executeRawUnsafe(`DELETE FROM users."Relationship" WHERE "sourceUserId"::text = $1 OR "targetUserId"::text = $1`, viewerId);
    await prisma.$executeRawUnsafe(`DELETE FROM users."Block" WHERE "sourceUserId"::text = $1 OR "targetUserId"::text = $1`, viewerId);
    await prisma.$executeRawUnsafe(`DELETE FROM users."Profile" WHERE "userId"::text = ANY($1::text[])`, allIds);
    await prisma.$executeRawUnsafe(`DELETE FROM auth."User" WHERE id::text = ANY($1::text[])`, allIds);
    await prisma.$disconnect();
  });

  it('rounds stored coords, enforces 25km + privacy + under-18 rules, and wipes location on DELETE', async () => {
    if (!prisma) return;
    const svc = new LocationNearbyService(prisma, new InMemoryRateLimiter());

    // Viewer saves exact GPS coords -> stored rounded to 2 decimal places
    await svc.updateLocation(viewerId, 28.63198, 77.21942);
    const [stored] = await prisma.$queryRawUnsafe<Array<{ lat: number; lng: number; showNearby: boolean }>>(
      `SELECT lat, lng, "showNearby" FROM auth."User" WHERE id::text = $1`,
      viewerId,
    );
    expect(stored).toEqual({ lat: 28.63, lng: 77.22, showNearby: true });

    // Nearby results exclude teen, hidden, stale, >25km, followed, blocked, self; never leak raw coords/dob/email
    const res = await svc.listNearby(viewerId, 30);
    const scoped = res.items.filter((i) => i.username.startsWith(tag));
    expect(scoped.map((i) => ({ username: i.username, distanceLabel: i.distanceLabel }))).toEqual([
      { username: `${tag}_near3`, distanceLabel: 'Within 5 km' },
      { username: `${tag}_near12`, distanceLabel: 'Within 25 km' },
    ]);
    for (const item of res.items) {
      expect('lat' in item).toBe(false);
      expect('lng' in item).toBe(false);
      expect('dob' in item).toBe(false);
      expect('email' in item).toBe(false);
      expect('distanceKm' in item).toBe(false);
    }

    // Under-18 viewer gets zero nearby suggestions even if coords exist
    const teenViewerRes = await svc.listNearby(teenId, 30);
    expect(teenViewerRes.under18).toBe(true);
    expect(teenViewerRes.items).toEqual([]);

    // Clear location removes coords and sets showNearby=false immediately
    const cleared = await svc.clearLocation(near3kmId);
    expect(cleared).toEqual({ cleared: true, showNearby: false, hasLocation: false });
    const afterClear = await svc.listNearby(viewerId, 30);
    expect(afterClear.items.some((i) => i.id === near3kmId)).toBe(false);
  });
});
