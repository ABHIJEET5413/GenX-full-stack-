'use client';

import type { OnlineGameKey } from '../../../lib/play-api';

const COVER_MAP: Record<OnlineGameKey, { src: string; alt: string }> = {
  NEON_RAIL_RUSH: {
    src: '/games/covers/neon-rail-rush.jpg',
    alt: 'Neon Rail Rush 3D endless railway runner action scene',
  },
  APEX_TOWER_3D: {
    src: '/games/covers/apex-tower-3d.jpg',
    alt: 'Apex Tower 3D glowing neon skyscraper monoliths rising into cosmos',
  },
  VOID_STRIKERS: {
    src: '/games/covers/void-strikers.jpg',
    alt: 'Void Strikers starfighter firing twin plasma lasers at alien dreadnought',
  },
  PRISM_BREAKER: {
    src: '/games/covers/prism-breaker.jpg',
    alt: 'Prism Breaker luminous glass bricks shattering with neon energy balls and lasers',
  },
};

/**
 * Self-hosted high-resolution 16:9 game cover artwork for Hub cards and Flagship Hero.
 * Zero external hotlinking — served directly from /games/covers/*.jpg.
 */
export function GameCardArtwork({ gameKey }: { gameKey: OnlineGameKey }) {
  const art = COVER_MAP[gameKey];
  return (
    <img
      src={art.src}
      alt={art.alt}
      loading="eager"
      decoding="async"
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        display: 'block',
      }}
    />
  );
}
