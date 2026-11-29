import { type ReactNode } from 'react';

export function EditorialArtwork({ variant }: { variant: 'kyoto-1' | 'kyoto-2' | 'kyoto-3' | 'studio-1' }): ReactNode {
  if (variant === 'kyoto-1') {
    return (
      <svg viewBox="0 0 800 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-label="Warm twilight architecture study">
        <defs>
          <linearGradient id="sky1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1b141a" />
            <stop offset="52%" stopColor="#8c3322" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <radialGradient id="sun1" cx="68%" cy="28%" r="36%">
            <stop offset="0%" stopColor="#fff3d6" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#ff5232" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1b141a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="1000" fill="url(#sky1)" />
        <rect width="800" height="1000" fill="url(#sun1)" />
        <path d="M0 640 L800 540 L800 1000 L0 1000 Z" fill="#100e12" />
        <path d="M120 420 L420 350 L420 900 L120 900 Z" fill="#18151b" stroke="rgba(255,255,255,0.08)" />
        <rect x="200" y="470" width="140" height="220" rx="70" fill="#ff744d" opacity="0.72" />
        <text x="64" y="130" fill="rgba(255,246,232,0.88)" fontSize="26" fontFamily="monospace" letterSpacing="6">KYOTO · 18:42</text>
      </svg>
    );
  }
  if (variant === 'kyoto-2') {
    return (
      <svg viewBox="0 0 800 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-label="Minimalist ceramic light study">
        <defs>
          <linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#262322" />
            <stop offset="100%" stopColor="#0f0e10" />
          </linearGradient>
        </defs>
        <rect width="800" height="1000" fill="url(#bg2)" />
        <circle cx="400" cy="460" r="210" fill="#f3efe6" opacity="0.92" />
        <circle cx="440" cy="430" r="145" fill="#d97706" opacity="0.22" />
        <rect x="260" y="610" width="280" height="260" rx="20" fill="#18171a" stroke="rgba(255,255,255,0.12)" />
        <text x="295" y="750" fill="#f7f6f2" fontSize="34" fontFamily="serif" fontStyle="italic">Light &amp; Shadow Study II</text>
      </svg>
    );
  }
  if (variant === 'kyoto-3') {
    return (
      <svg viewBox="0 0 800 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-label="Nocturne street reflection">
        <defs>
          <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#09111b" />
            <stop offset="50%" stopColor="#1b263b" />
            <stop offset="100%" stopColor="#e63946" />
          </linearGradient>
        </defs>
        <rect width="800" height="1000" fill="url(#bg3)" />
        <rect x="90" y="210" width="620" height="580" rx="28" fill="rgba(9,9,11,0.58)" stroke="rgba(255,255,255,0.14)" />
        <circle cx="240" cy="390" r="76" fill="#ff5232" opacity="0.85" />
        <circle cx="530" cy="590" r="110" fill="#38bdf8" opacity="0.45" />
        <text x="140" y="720" fill="#f7f6f2" fontSize="24" fontFamily="monospace" letterSpacing="4">35MM · NIGHT WALK</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 800 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-label="Monolith concrete gallery interior">
      <defs>
        <linearGradient id="bg4" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#16181c" />
          <stop offset="55%" stopColor="#262930" />
          <stop offset="100%" stopColor="#0b0b0e" />
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#bg4)" />
      <polygon points="0,1000 320,260 480,260 800,1000" fill="#101114" />
      <rect x="330" y="290" width="140" height="240" fill="#f7f6f2" opacity="0.9" />
      <rect x="355" y="320" width="90" height="180" fill="#ff5232" opacity="0.86" />
      <text x="72" y="920" fill="rgba(247,246,242,0.75)" fontSize="24" fontFamily="monospace" letterSpacing="5">ATELIER MONOLITH · 04</text>
    </svg>
  );
}
