import type { PrismaClient } from './generated/prisma/index.js';
import { InMemoryRateLimiter, type RateLimiter } from '@genx/resilience';

export type DistanceLabel = 'Within 5 km' | 'Within 25 km';

export type LocationStatus = {
  showNearby: boolean;
  hasLocation: boolean;
  locationUpdatedAt: string | null;
  isUnder18: boolean;
};

export type UpdateLocationResult = {
  enabled: true;
  showNearby: true;
  hasLocation: true;
  locationUpdatedAt: string;
};

export type ClearLocationResult = {
  cleared: true;
  showNearby: false;
  hasLocation: false;
};

export type NearbyUserSuggestion = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  avatarObjectKey?: string;
  mutualCount: number;
  distanceLabel: DistanceLabel;
  verifiedBadge: boolean;
  isFollowing: boolean;
  followStatus: 'NONE' | 'PENDING' | 'FOLLOWING';
  followsMe: boolean;
  isPrivate: boolean;
  targetIsPrivate: boolean;
  relationshipState: 'NONE' | 'FOLLOWING' | 'REQUESTED' | 'FOLLOWS_YOU' | 'MUTUAL';
};

export type NearbySuggestionsResult = {
  items: NearbyUserSuggestion[];
  under18: boolean;
  hasLocation: boolean;
  showNearby: boolean;
};

export class ViewerNotFoundError extends Error {
  constructor() {
    super('User account not found');
  }
}

export class AnonymousForbiddenError extends Error {
  constructor(message = 'Complete your account to see people near you') {
    super(message);
  }
}

export class LocationRateLimitError extends Error {
  constructor(public readonly retryAfterSeconds: number) {
    super('Too many location requests. Please try again later.');
  }
}

export const MAX_NEARBY_RADIUS_KM = 25;
export const LOCATION_STALE_DAYS = 30;
const LOCATION_UPDATE_MAX_PER_HOUR = 6;
const NEARBY_QUERY_MAX_PER_MIN = 30;

/** Rounds coordinates to 2 decimal places (~1.1 km granularity) before persistence. */
export const roundCoord2Decimals = (value: number): number => {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
};

export const computeAgeYears = (dob: Date | null | undefined, now = new Date()): number | null => {
  if (!dob || Number.isNaN(dob.valueOf())) return null;
  let years = now.getUTCFullYear() - dob.getUTCFullYear();
  if (
    now.getUTCMonth() < dob.getUTCMonth() ||
    (now.getUTCMonth() === dob.getUTCMonth() && now.getUTCDate() < dob.getUTCDate())
  ) {
    years -= 1;
  }
  return years;
};

export const isAdult = (dob: Date | null | undefined, now = new Date()): boolean => {
  const age = computeAgeYears(dob, now);
  return age !== null && age >= 18;
};

export const toDistanceLabel = (distanceKm: number): DistanceLabel =>
  distanceKm <= 5 ? 'Within 5 km' : 'Within 25 km';

export const computeBoundingBox = (lat: number, lng: number, radiusKm = MAX_NEARBY_RADIUS_KM) => {
  const dLat = radiusKm / 111.045;
  const minLat = Math.max(-90, lat - dLat);
  const maxLat = Math.min(90, lat + dLat);
  const cosLat = Math.max(0.01, Math.abs(Math.cos((lat * Math.PI) / 180)));
  const dLng = Math.min(180, radiusKm / (111.045 * cosLat));
  const rawMin = lng - dLng;
  const rawMax = lng + dLng;
  if (rawMin < -180) return { minLat, maxLat, crossesDateline: true, minLng: rawMin + 360, maxLng: rawMax };
  if (rawMax > 180) return { minLat, maxLat, crossesDateline: true, minLng: rawMin, maxLng: rawMax - 360 };
  return { minLat, maxLat, crossesDateline: false, minLng: rawMin, maxLng: rawMax };
};

type LocationTables = {
  userTbl: string;
  profileTbl: string | null;
  relTbl: string | null;
  followReqTbl: string | null;
  blockTbl: string | null;
  mediaTbl: string | null;
};

async function resolveLocationTables(prisma: PrismaClient): Promise<LocationTables> {
  type Row = Record<string, string | null>;
  const rows = await prisma.$queryRawUnsafe<Row[]>(
    `SELECT
       COALESCE(CASE WHEN to_regclass('auth."User"') IS NOT NULL THEN 'auth."User"' END,
                CASE WHEN to_regclass('public."User"') IS NOT NULL THEN 'public."User"' END) AS user_tbl,
       COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS profile_tbl,
       COALESCE(CASE WHEN to_regclass('users."Relationship"') IS NOT NULL THEN 'users."Relationship"' END,
                CASE WHEN to_regclass('public."Relationship"') IS NOT NULL THEN 'public."Relationship"' END) AS rel_tbl,
       COALESCE(CASE WHEN to_regclass('users."FollowRequest"') IS NOT NULL THEN 'users."FollowRequest"' END,
                CASE WHEN to_regclass('public."FollowRequest"') IS NOT NULL THEN 'public."FollowRequest"' END) AS fr_tbl,
       COALESCE(CASE WHEN to_regclass('users."Block"') IS NOT NULL THEN 'users."Block"' END,
                CASE WHEN to_regclass('public."Block"') IS NOT NULL THEN 'public."Block"' END) AS block_tbl,
       COALESCE(CASE WHEN to_regclass('content."MediaAsset"') IS NOT NULL THEN 'content."MediaAsset"' END,
                CASE WHEN to_regclass('public."MediaAsset"') IS NOT NULL THEN 'public."MediaAsset"' END) AS media_tbl`
  );
  const r = rows[0];
  if (!r?.user_tbl) throw new Error('LOCATION_TABLES_UNAVAILABLE');
  return {
    userTbl: r.user_tbl,
    profileTbl: r.profile_tbl ?? null,
    relTbl: r.rel_tbl ?? null,
    followReqTbl: r.fr_tbl ?? null,
    blockTbl: r.block_tbl ?? null,
    mediaTbl: r.media_tbl ?? null,
  };
}

type ViewerRow = {
  id: string;
  accountType: string;
  dob: Date | null;
  birthDate: Date | null;
  lat: number | null;
  lng: number | null;
  locationUpdatedAt: Date | null;
  showNearby: boolean;
};

/** Handles opt-in coarse geolocation persistence and privacy-guarded nearby suggestions. */
export class LocationNearbyService {
  private tablesPromise: Promise<LocationTables> | null = null;

  constructor(
    private readonly prisma: PrismaClient,
    private readonly rateLimiter: RateLimiter = new InMemoryRateLimiter(),
    private readonly now: () => Date = () => new Date(),
    private readonly mediaUrls?: { createDownload(objectKey: string): string },
  ) {}

  private getTables(): Promise<LocationTables> {
    if (!this.tablesPromise) {
      this.tablesPromise = resolveLocationTables(this.prisma).catch((err) => {
        this.tablesPromise = null;
        throw err;
      });
    }
    return this.tablesPromise;
  }

  private async loadViewer(tables: LocationTables, userId: string): Promise<ViewerRow> {
    const rows = await this.prisma.$queryRawUnsafe<ViewerRow[]>(
      `SELECT id::text AS id,
              "accountType"::text AS "accountType",
              dob,
              "birthDate",
              lat,
              lng,
              ("locationUpdatedAt" AT TIME ZONE 'UTC') AS "locationUpdatedAt",
              "showNearby"
       FROM ${tables.userTbl}
       WHERE id::text = $1`,
      userId
    );
    const viewer = rows[0];
    if (!viewer) throw new ViewerNotFoundError();
    if (viewer.accountType === 'ANONYMOUS') throw new AnonymousForbiddenError();
    return viewer;
  }

  private hasFreshLocation(viewer: ViewerRow, currentDate: Date): boolean {
    if (viewer.lat === null || viewer.lng === null || !viewer.locationUpdatedAt) return false;
    const cutoff = currentDate.valueOf() - LOCATION_STALE_DAYS * 86_400_000;
    return new Date(viewer.locationUpdatedAt).valueOf() >= cutoff;
  }

  async getStatus(userId: string): Promise<LocationStatus> {
    const tables = await this.getTables();
    const viewer = await this.loadViewer(tables, userId);
    const current = this.now();
    const under18 = !isAdult(viewer.dob ?? viewer.birthDate, current);
    return {
      showNearby: under18 ? false : Boolean(viewer.showNearby),
      hasLocation: under18 ? false : this.hasFreshLocation(viewer, current),
      locationUpdatedAt: viewer.locationUpdatedAt ? new Date(viewer.locationUpdatedAt).toISOString() : null,
      isUnder18: under18,
    };
  }

  async updateLocation(userId: string, lat: number, lng: number): Promise<UpdateLocationResult> {
    const tables = await this.getTables();
    await this.loadViewer(tables, userId);
    const limitResult = await this.rateLimiter.consume(`loc:update:${userId}`, LOCATION_UPDATE_MAX_PER_HOUR, 3_600_000);
    if (!limitResult.allowed) throw new LocationRateLimitError(limitResult.retryAfterSeconds);

    const roundedLat = roundCoord2Decimals(lat);
    const roundedLng = roundCoord2Decimals(lng);
    const timestamp = this.now();
    await this.prisma.$executeRawUnsafe(
      `UPDATE ${tables.userTbl}
       SET lat = $2::double precision,
           lng = $3::double precision,
           "locationUpdatedAt" = ($4::timestamptz AT TIME ZONE 'UTC'),
           "showNearby" = true
       WHERE id::text = $1`,
      userId,
      roundedLat,
      roundedLng,
      timestamp
    );
    return {
      enabled: true,
      showNearby: true,
      hasLocation: true,
      locationUpdatedAt: timestamp.toISOString(),
    };
  }

  async setVisibility(userId: string, showNearby: boolean): Promise<LocationStatus> {
    const tables = await this.getTables();
    await this.loadViewer(tables, userId);
    await this.prisma.$executeRawUnsafe(
      `UPDATE ${tables.userTbl} SET "showNearby" = $2 WHERE id::text = $1`,
      userId,
      showNearby
    );
    return this.getStatus(userId);
  }

  async clearLocation(userId: string): Promise<ClearLocationResult> {
    const tables = await this.getTables();
    await this.loadViewer(tables, userId);
    await this.prisma.$executeRawUnsafe(
      `UPDATE ${tables.userTbl}
       SET lat = NULL, lng = NULL, "locationUpdatedAt" = NULL, "showNearby" = false
       WHERE id::text = $1`,
      userId
    );
    return { cleared: true, showNearby: false, hasLocation: false };
  }

  async listNearby(userId: string, limit = 30): Promise<NearbySuggestionsResult> {
    const tables = await this.getTables();
    const viewer = await this.loadViewer(tables, userId);
    const limitResult = await this.rateLimiter.consume(`nearby:list:${userId}`, NEARBY_QUERY_MAX_PER_MIN, 60_000);
    if (!limitResult.allowed) throw new LocationRateLimitError(limitResult.retryAfterSeconds);

    const current = this.now();
    if (!isAdult(viewer.dob ?? viewer.birthDate, current)) {
      return { items: [], under18: true, hasLocation: false, showNearby: false };
    }
    const fresh = this.hasFreshLocation(viewer, current);
    if (!fresh || !viewer.showNearby || viewer.lat === null || viewer.lng === null) {
      return { items: [], under18: false, hasLocation: fresh, showNearby: Boolean(viewer.showNearby) };
    }

    const cappedLimit = Math.min(Math.max(Math.trunc(limit), 1), 30);
    const box = computeBoundingBox(viewer.lat, viewer.lng, MAX_NEARBY_RADIUS_KM);
    const staleCutoff = new Date(current.valueOf() - LOCATION_STALE_DAYS * 86_400_000);
    const adultCutoff = new Date(current);
    adultCutoff.setUTCFullYear(adultCutoff.getUTCFullYear() - 18);

    const profileJoin = tables.profileTbl ? `LEFT JOIN ${tables.profileTbl} prof ON prof."userId" = u.id` : '';
    const mediaJoin = tables.profileTbl && tables.mediaTbl
      ? `LEFT JOIN ${tables.mediaTbl} ma ON ma.id = prof."avatarMediaId" AND ma.status = 'READY'`
      : '';
    const relExclude = tables.relTbl
      ? `AND NOT EXISTS (SELECT 1 FROM ${tables.relTbl} r WHERE r."sourceUserId"::text = $1 AND r."targetUserId" = u.id AND r.status = 'FOLLOWING')`
      : '';
    const pendingExpr = tables.followReqTbl
      ? `EXISTS (SELECT 1 FROM ${tables.followReqTbl} fr WHERE fr."requesterId"::text = $1 AND fr."targetId" = u.id AND fr.status = 'PENDING')`
      : 'false';
    const followsMeExpr = tables.relTbl
      ? `EXISTS (SELECT 1 FROM ${tables.relTbl} rin WHERE rin."sourceUserId" = u.id AND rin."targetUserId"::text = $1 AND rin.status = 'FOLLOWING')`
      : 'false';
    const blockExclude = tables.blockTbl
      ? `AND NOT EXISTS (SELECT 1 FROM ${tables.blockTbl} b WHERE (b."sourceUserId"::text = $1 AND b."targetUserId" = u.id) OR (b."sourceUserId" = u.id AND b."targetUserId"::text = $1))`
      : '';
    const mutualExpr = tables.relTbl
      ? `COALESCE((SELECT COUNT(*)::int FROM ${tables.relTbl} vf JOIN ${tables.relTbl} cf ON cf."sourceUserId" = vf."targetUserId" AND cf."targetUserId" = u.id AND cf.status = 'FOLLOWING' WHERE vf."sourceUserId"::text = $1 AND vf.status = 'FOLLOWING'), 0)`
      : '0';
    const lngFilter = box.crossesDateline
      ? `(u.lng >= $6 OR u.lng <= $7)`
      : `u.lng BETWEEN $6 AND $7`;

    type NearbyRow = {
      id: string;
      username: string;
      name: string | null;
      avatarObjectKey: string | null;
      verifiedBadge: boolean | null;
      isPrivate: boolean | null;
      hasPendingReq: boolean | null;
      followsMe: boolean | null;
      mutualCount: number;
      distanceKm: number;
    };

    const sql = `
      WITH candidates AS (
        SELECT
          u.id::text AS id,
          u.username,
          COALESCE(${tables.profileTbl ? 'NULLIF(TRIM(prof."displayName"), \'\'),' : ''} NULLIF(TRIM(u.name), ''), u.username) AS name,
          ${tables.profileTbl && tables.mediaTbl ? 'ma."objectKey"' : 'NULL::text'} AS "avatarObjectKey",
          ${tables.profileTbl ? 'COALESCE(prof."verifiedBadge", false)' : 'false'} AS "verifiedBadge",
          ${tables.profileTbl ? 'COALESCE(prof."isPrivate", false)' : 'false'} AS "isPrivate",
          ${pendingExpr} AS "hasPendingReq",
          ${followsMeExpr} AS "followsMe",
          ${mutualExpr} AS "mutualCount",
          (
            6371.0 * 2.0 * ASIN(SQRT(LEAST(1.0, GREATEST(0.0,
              POWER(SIN(RADIANS((u.lat - $2::double precision) / 2.0)), 2) +
              COS(RADIANS($2::double precision)) * COS(RADIANS(u.lat)) *
              POWER(SIN(RADIANS((u.lng - $3::double precision) / 2.0)), 2)
            ))))
          ) AS "distanceKm",
          u."locationUpdatedAt"
        FROM ${tables.userTbl} u
        ${profileJoin}
        ${mediaJoin}
        WHERE u.id::text <> $1
          AND u."accountType" = 'NORMAL'
          AND u.status = 'ACTIVE'
          AND u."showNearby" = true
          AND u.lat IS NOT NULL
          AND u.lng IS NOT NULL
          AND u."locationUpdatedAt" IS NOT NULL
          AND (u."locationUpdatedAt" AT TIME ZONE 'UTC') >= $8::timestamptz
          AND COALESCE(u.dob, u."birthDate") IS NOT NULL
          AND COALESCE(u.dob, u."birthDate") <= $9::timestamptz
          AND u.lat BETWEEN $4 AND $5
          AND ${lngFilter}
          ${relExclude}
          ${blockExclude}
      )
      SELECT id, username, name, "avatarObjectKey", "verifiedBadge", "isPrivate", "hasPendingReq", "followsMe", "mutualCount", "distanceKm"
      FROM candidates
      WHERE "distanceKm" <= $10::double precision
      ORDER BY "distanceKm" ASC, "mutualCount" DESC, "locationUpdatedAt" DESC
      LIMIT $11
    `;

    const rows = await this.prisma.$queryRawUnsafe<NearbyRow[]>(
      sql,
      userId,
      viewer.lat,
      viewer.lng,
      box.minLat,
      box.maxLat,
      box.minLng,
      box.maxLng,
      staleCutoff,
      adultCutoff,
      MAX_NEARBY_RADIUS_KM,
      cappedLimit
    );

    return {
      under18: false,
      hasLocation: true,
      showNearby: true,
      items: rows.map((row) => {
        const followStatus: 'NONE' | 'PENDING' | 'FOLLOWING' = row.hasPendingReq ? 'PENDING' : 'NONE';
        const followsMe = Boolean(row.followsMe);
        const isPrivate = Boolean(row.isPrivate);
        return {
          id: row.id,
          username: row.username,
          name: row.name ?? row.username,
          avatarUrl: row.avatarObjectKey && this.mediaUrls ? this.mediaUrls.createDownload(row.avatarObjectKey) : null,
          ...(row.avatarObjectKey && !this.mediaUrls ? { avatarObjectKey: row.avatarObjectKey } : {}),
          mutualCount: Number(row.mutualCount),
          distanceLabel: toDistanceLabel(Number(row.distanceKm)),
          verifiedBadge: Boolean(row.verifiedBadge),
          isFollowing: false,
          followStatus,
          followsMe,
          isPrivate,
          targetIsPrivate: isPrivate,
          relationshipState: followStatus === 'PENDING' ? 'REQUESTED' : followsMe ? 'FOLLOWS_YOU' : 'NONE',
        };
      }),
    };
  }
}
