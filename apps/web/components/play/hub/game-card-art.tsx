'use client';

import type { OnlineGameKey } from '../../../lib/play-api';

/**
 * Original high-craft animated SVG key-art thumbnails for each game card.
 * Self-hosted vector artwork with zero external hotlinks and crisp retina rendering.
 */
export function GameCardArtwork({ gameKey }: { gameKey: OnlineGameKey }) {
  if (gameKey === 'NEON_RAIL_RUSH') {
    return (
      <svg viewBox="0 0 480 270" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="nrr-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#172554" />
            <stop offset="52%" stopColor="#6b21a8" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
          <linearGradient id="nrr-train" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
        <rect width="480" height="270" fill="url(#nrr-sky)" />
        {/* Sun halo */}
        <circle cx="240" cy="118" r="56" fill="#fde68a" opacity="0.28" />
        <circle cx="240" cy="118" r="34" fill="#fef08a" opacity="0.6" />
        {/* City skyline silhouettes */}
        <path d="M0 150 V72 H38 V96 H72 V54 H116 V112 H152 V80 H182 V150 Z" fill="#0f172a" opacity="0.88" />
        <path d="M298 150 V76 H334 V102 H368 V48 H414 V88 H446 V66 H480 V150 Z" fill="#0f172a" opacity="0.88" />
        {/* Perspective rail corridor */}
        <polygon points="188,136 292,136 462,270 18,270" fill="#1e1b2e" />
        <line x1="215" y1="136" x2="105" y2="270" stroke="#38bdf8" strokeWidth="3.5" />
        <line x1="240" y1="136" x2="240" y2="270" stroke="#f472b6" strokeWidth="3" strokeDasharray="10 8" />
        <line x1="265" y1="136" x2="375" y2="270" stroke="#38bdf8" strokeWidth="3.5" />
        {/* Left Metro Train */}
        <polygon points="116,120 194,120 194,205 116,205" fill="url(#nrr-train)" stroke="#bae6fd" strokeWidth="2" />
        <rect x="128" y="134" width="54" height="26" rx="4" fill="#090d1a" />
        <circle cx="136" cy="184" r="7" fill="#fef08a" />
        <circle cx="174" cy="184" r="7" fill="#fef08a" />
        {/* Right Cargo Train + glowing yellow ramp */}
        <polygon points="286,126 362,126 362,196 286,196" fill="#c2410c" stroke="#facc15" strokeWidth="2" />
        <polygon points="286,196 362,196 392,238 272,238" fill="#facc15" opacity="0.92" />
        {/* Golden coin arc */}
        <circle cx="240" cy="176" r="8" fill="#facc15" stroke="#fff" strokeWidth="1.5" />
        <circle cx="240" cy="200" r="9.5" fill="#facc15" stroke="#fff" strokeWidth="1.5" />
        <circle cx="240" cy="228" r="11" fill="#facc15" stroke="#fff" strokeWidth="2" />
        {/* Stylized glowing beast eyes in foreground shadow */}
        <ellipse cx="324" cy="242" rx="34" ry="20" fill="#1e0814" opacity="0.72" />
        <circle cx="312" cy="238" r="4.5" fill="#ff2244" />
        <circle cx="336" cy="238" r="4.5" fill="#ff2244" />
      </svg>
    );
  }

  if (gameKey === 'APEX_TOWER_3D') {
    return (
      <svg viewBox="0 0 480 270" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="at-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e103c" />
            <stop offset="55%" stopColor="#581c87" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        <rect width="480" height="270" fill="url(#at-bg)" />
        {/* Isometric 3D stacked monoliths */}
        {[
          { y: 215, top: '#f59e0b', l: '#b45309', r: '#78350f', w: 92 },
          { y: 185, top: '#fb7185', l: '#be123c', r: '#881337', w: 86 },
          { y: 155, top: '#c084fc', l: '#7e22ce', r: '#581c87', w: 82 },
          { y: 125, top: '#38bdf8', l: '#0284c7', r: '#075985', w: 78 },
          { y: 92, top: '#34d399', l: '#059669', r: '#065f46', w: 78, dx: 24 },
        ].map((b, i) => {
          const cx = 240 + (b.dx ?? 0);
          const hw = b.w;
          return (
            <g key={i}>
              <polygon points={`${cx},${b.y - 26} ${cx + hw},${b.y} ${cx},${b.y + 26} ${cx - hw},${b.y}`} fill={b.top} />
              <polygon points={`${cx - hw},${b.y} ${cx},${b.y + 26} ${cx},${b.y + 52} ${cx - hw},${b.y + 26}`} fill={b.l} />
              <polygon points={`${cx + hw},${b.y} ${cx},${b.y + 26} ${cx},${b.y + 52} ${cx + hw},${b.y + 26}`} fill={b.r} />
            </g>
          );
        })}
        {/* Perfect drop glowing halo */}
        <ellipse cx="240" cy="126" rx="108" ry="34" fill="none" stroke="#fde047" strokeWidth="2.5" opacity="0.82" />
      </svg>
    );
  }

  if (gameKey === 'VOID_STRIKERS') {
    return (
      <svg viewBox="0 0 480 270" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id="vs-neb" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="60%" stopColor="#090d24" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
        </defs>
        <rect width="480" height="270" fill="url(#vs-neb)" />
        {/* Starfield */}
        {[30, 82, 145, 210, 290, 355, 420, 455].map((x, idx) => (
          <circle key={x} cx={x} cy={28 + ((idx * 37) % 190)} r={idx % 2 === 0 ? 2 : 1.2} fill="#e0f2fe" opacity="0.8" />
        ))}
        {/* Dreadnought boss silhouette */}
        <polygon points="240,34 328,74 300,104 180,104 152,74" fill="#312e81" stroke="#f43f5e" strokeWidth="2.5" />
        <circle cx="240" cy="76" r="14" fill="#fb7185" />
        {/* Twin plasma lasers */}
        <rect x="224" y="102" width="5" height="84" rx="2" fill="#22d3ee" />
        <rect x="251" y="102" width="5" height="84" rx="2" fill="#22d3ee" />
        {/* Sleek player starfighter */}
        <polygon points="240,168 286,232 240,216 194,232" fill="#38bdf8" stroke="#f8fafc" strokeWidth="2" />
        <polygon points="240,180 252,208 228,208" fill="#0f172a" />
        <ellipse cx="240" cy="236" rx="14" ry="8" fill="#f97316" opacity="0.85" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 480 270" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="pb-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#061420" />
          <stop offset="100%" stopColor="#260b2c" />
        </linearGradient>
      </defs>
      <rect width="480" height="270" fill="url(#pb-bg)" />
      {/* Beveled neon glass bricks */}
      {['#34d399', '#38bdf8', '#a855f7', '#fb7185'].map((col, row) =>
        [0, 1, 2, 3, 4, 5].map((c) => (
          <rect
            key={`${row}-${c}`}
            x={42 + c * 66}
            y={34 + row * 28}
            width={58}
            height={20}
            rx={5}
            fill={col}
            opacity={row === 2 && c === 3 ? 0.15 : 0.92}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
          />
        )),
      )}
      {/* Energy ball + glowing arc */}
      <path d="M 240 226 Q 280 170 256 128" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 6" opacity="0.7" />
      <circle cx="256" cy="128" r="10" fill="#fef08a" stroke="#fff" strokeWidth="2" />
      {/* Neon magnetic paddle */}
      <rect x="176" y="226" width="128" height="16" rx="8" fill="#38bdf8" stroke="#f8fafc" strokeWidth="2" />
    </svg>
  );
}
