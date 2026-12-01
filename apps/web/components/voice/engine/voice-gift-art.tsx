'use client';

type Props = {
  giftId: string;
  size?: number;
};

/**
 * Handcrafted luxury 3D-shaded vector emblems for all 14 Solaris Penthouse 3D gifts.
 * Replaces system emojis across the Gift Drawer, Toast Banners, and Gift History.
 */
export function VoiceGiftArtwork({ giftId, size = 44 }: Props) {
  const s = size;
  const uid = `g-${giftId}`;

  return (
    <svg width={s} height={s} viewBox="0 0 64 64" fill="none" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
      <defs>
        <linearGradient id={`${uid}-gold`} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff1c4" />
          <stop offset="48%" stopColor="#e5b869" />
          <stop offset="100%" stopColor="#9c6c28" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor="rgba(255,244,214,0.34)" />
          <stop offset="100%" stopColor="rgba(229,184,105,0)" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill={`url(#${uid}-glow)`} />

      {giftId === 'spark_rose' && (
        <g>
          <path d="M32 34v22" stroke="#2f9e6b" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M32 45c6-2 10-1 12-6-6-1-9 1-12 6Z" fill="#22c55e" />
          <path d="M32 48c-6-2-10-1-12-6 6-1 9 1 12 6Z" fill="#16a34a" />
          <circle cx="32" cy="24" r="13" fill="#be123c" />
          <path d="M22 21c3-8 17-8 20 0-3 9-17 9-20 0Z" fill="#fb7185" />
          <circle cx="32" cy="23" r="5.5" fill="#fda4af" />
        </g>
      )}
      {giftId === 'glow_coffee' && (
        <g>
          <ellipse cx="32" cy="48" rx="18" ry="4.5" fill={`url(#${uid}-gold)`} />
          <path d="M18 26h24v12c0 6.5-5.2 10-12 10s-12-3.5-12-10V26Z" fill="#f5efe6" stroke="#d8b989" strokeWidth="1.6" />
          <path d="M42 29h4c3 0 5 2 5 5s-2 5-5 5h-4" stroke={`url(#${uid}-gold)`} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="30" cy="26" rx="11.5" ry="3" fill="#6b3b1c" />
          <path d="M26 19c0-4 4-4 4-8M34 19c0-4 4-4 4-8" stroke="#f7d794" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
      {giftId === 'star_spark' && (
        <g>
          <ellipse cx="32" cy="34" rx="22" ry="8" transform="rotate(-22 32 34)" stroke={`url(#${uid}-gold)`} strokeWidth="2.4" />
          <path d="M32 10l5.5 14.5L52 30l-14.5 5.5L32 50l-5.5-14.5L12 30l14.5-5.5L32 10Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.6" />
        </g>
      )}
      {giftId === 'heart_lollipop' && (
        <g>
          <path d="M32 38v18" stroke={`url(#${uid}-gold)`} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M32 42C20 33 15 24 20 17c4-5 10-3 12 2 2-5 8-7 12-2 5 7 0 16-12 25Z" fill="#ec4899" stroke="#fbcfe8" strokeWidth="1.8" />
          <circle cx="25" cy="22" r="3" fill="rgba(255,255,255,0.55)" />
        </g>
      )}
      {giftId === 'aurora_butterfly' && (
        <g>
          <path d="M31 32C18 14 8 18 12 31c3 9 13 8 19 1Z" fill="#2dd4bf" stroke="#ccfbf1" strokeWidth="1.5" />
          <path d="M33 32c13-18 23-14 19-1-3 9-13 8-19 1Z" fill="#14b8a6" stroke="#ccfbf1" strokeWidth="1.5" />
          <path d="M31 33c-9 4-14 13-7 17 5 3 9-4 7-17Z" fill={`url(#${uid}-gold)`} />
          <path d="M33 33c9 4 14 13 7 17-5 3-9-4-7-17Z" fill={`url(#${uid}-gold)`} />
          <rect x="30.2" y="21" width="3.6" height="22" rx="1.8" fill="#fef3c7" />
        </g>
      )}
      {giftId === 'velvet_kiss' && (
        <g>
          <circle cx="32" cy="32" r="21" stroke={`url(#${uid}-gold)`} strokeWidth="2" strokeDasharray="3 3" />
          <path d="M14 33c5-9 12-10 18-5 6-5 13-4 18 5-6 10-13 13-18 13s-12-3-18-13Z" fill="#e11d48" stroke="#fda4af" strokeWidth="1.6" />
          <path d="M18 33c8 3 20 3 28 0" stroke="#881337" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
      {giftId === 'moon_lantern' && (
        <g>
          <path d="M32 8v6" stroke={`url(#${uid}-gold)`} strokeWidth="2.6" />
          <rect x="20" y="14" width="24" height="4" rx="2" fill={`url(#${uid}-gold)`} />
          <path d="M19 18h26l-3 28H22l-3-28Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.6" />
          <ellipse cx="32" cy="32" rx="6" ry="9" fill="#fef08a" />
          <rect x="23" y="46" width="18" height="4" rx="2" fill={`url(#${uid}-gold)`} />
          <path d="M32 50v6" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
      {giftId === 'crystal_bouquet' && (
        <g>
          <path d="M21 30h22l-11 24-11-24Z" fill={`url(#${uid}-gold)`} />
          <polygon points="32,10 38,20 32,28 26,20" fill="#c084fc" stroke="#f3e8ff" strokeWidth="1.3" />
          <polygon points="21,16 28,24 22,31 15,24" fill="#f472b6" stroke="#fce7f3" strokeWidth="1.3" />
          <polygon points="43,16 49,24 42,31 36,24" fill="#a78bfa" stroke="#ede9fe" strokeWidth="1.3" />
        </g>
      )}
      {giftId === 'golden_mic' && (
        <g>
          <rect x="23" y="10" width="18" height="25" rx="9" fill={`url(#${uid}-gold)`} stroke="#fffbeb" strokeWidth="1.5" />
          <path d="M25 18h14M25 24h14" stroke="#78350f" strokeWidth="1.8" />
          <path d="M18 26c0 9 6 15 14 15s14-6 14-15" stroke="#e5b869" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M32 41v11M23 52h18" stroke={`url(#${uid}-gold)`} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {giftId === 'couple_rings' && (
        <g>
          <circle cx="25" cy="36" r="13" stroke={`url(#${uid}-gold)`} strokeWidth="4" />
          <circle cx="39" cy="34" r="13" stroke="#f472b6" strokeWidth="4" />
          <polygon points="25,13 31,20 25,25 19,20" fill="#e0f2fe" stroke="#ffffff" strokeWidth="1.4" />
        </g>
      )}
      {giftId === 'firework_crown' && (
        <g>
          <path d="M12 44L16 20l10 11 6-16 6 16 10-11 4 24H12Z" fill={`url(#${uid}-gold)`} stroke="#fffbeb" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="12" y="44" width="40" height="6" rx="2.5" fill="#b47d2e" />
          <circle cx="32" cy="14" r="3" fill="#38bdf8" />
          <circle cx="16" cy="19" r="2.5" fill="#fb7185" />
          <circle cx="48" cy="19" r="2.5" fill="#fb7185" />
        </g>
      )}
      {giftId === 'aurora_coupe' && (
        <g>
          <path d="M10 38l5-10 10-7h15l10 8 4 9H10Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M23 23h15l6 6H19l4-6Z" fill="#0f172a" />
          <circle cx="20" cy="40" r="5.5" fill="#111827" stroke={`url(#${uid}-gold)`} strokeWidth="2.5" />
          <circle cx="44" cy="40" r="5.5" fill="#111827" stroke={`url(#${uid}-gold)`} strokeWidth="2.5" />
        </g>
      )}
      {giftId === 'aether_phoenix' && (
        <g>
          <path d="M32 34C22 18 11 14 7 24c7 2 9 7 15 12-5 2-9 5-8 10 8-2 13-5 18-12Z" fill="#f97316" stroke="#fde68a" strokeWidth="1.4" />
          <path d="M32 34c10-16 21-20 25-10-7 2-9 7-15 12 5 2 9 5 8 10-8-2-13-5-18-12Z" fill="#ea580c" stroke="#fde68a" strokeWidth="1.4" />
          <path d="M32 14l4 15-4 22-4-22 4-15Z" fill={`url(#${uid}-gold)`} />
          <circle cx="32" cy="18" r="4" fill="#fef08a" />
        </g>
      )}
      {giftId === 'starlight_citadel' && (
        <g>
          <polygon points="14,42 50,42 32,57" fill="#7c3aed" stroke="#ddd6fe" strokeWidth="1.4" />
          <rect x="26" y="20" width="12" height="22" fill={`url(#${uid}-gold)`} />
          <polygon points="24,20 32,8 40,20" fill="#a78bfa" stroke="#ede9fe" strokeWidth="1.4" />
          <rect x="16" y="28" width="7" height="14" fill="#d9a85d" />
          <polygon points="15,28 19.5,19 24,28" fill="#c4b5fd" />
          <rect x="41" y="28" width="7" height="14" fill="#d9a85d" />
          <polygon points="40,28 44.5,19 49,28" fill="#c4b5fd" />
          <ellipse cx="32" cy="36" rx="24" ry="6" stroke="#f6d38b" strokeWidth="1.6" strokeDasharray="4 3" />
        </g>
      )}
    </svg>
  );
}
