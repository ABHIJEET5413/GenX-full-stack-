'use client';

import { useId } from 'react';

interface GenXLogoProps {
  compact?: boolean | undefined;
  wordmarkClassName?: string | undefined;
}

export function GenXLogo({ compact = false, wordmarkClassName }: GenXLogoProps) {
  const gradId = useId();

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 9,
        lineHeight: 1,
      }}
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        style={{
          flexShrink: 0,
          borderRadius: 9,
          boxShadow: '0 4px 14px rgba(255, 46, 147, 0.32)',
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff2e93" />
            <stop offset="55%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#00e5ff" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill={`url(#${gradId})`} />
        <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="8.25" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
        <path
          d="M10.2 10.2L21.8 21.8M21.8 10.2L10.2 21.8"
          stroke="#ffffff"
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="2.1" fill="#ffffff" />
      </svg>

      {!compact && (
        <span
          className={wordmarkClassName}
          style={{
            fontFamily: "var(--font-display, 'Outfit', sans-serif)",
            fontSize: '1.38rem',
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: 'var(--ink)',
            display: 'inline-flex',
            alignItems: 'baseline',
          }}
        >
          <span>Gen</span>
          <span
            style={{
              fontWeight: 800,
              background: 'var(--accentGradient, linear-gradient(135deg, #ff2e93, #8b5cf6, #00e5ff))',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            X
          </span>
        </span>
      )}
    </span>
  );
}
