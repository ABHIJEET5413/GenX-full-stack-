'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Monitor } from 'lucide-react';

/**
 * Detects mobile / narrow touch screens and blocks entry to the PC-only 3D Voice Rooms.
 */
export function useIsMobileOrNonPc(): boolean {
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const check = () => {
      if (typeof window === 'undefined') return;
      const narrow = window.innerWidth < 900;
      const mobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent || '',
      );
      const coarseOnly =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches &&
        !window.matchMedia('(pointer: fine)').matches;
      setBlocked(narrow || mobileUa || coarseOnly);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return blocked;
}

export function VoicePcOnlyNotice({ onBack }: { onBack: () => void }) {
  return (
    <div
      data-testid="voice-pc-only-notice"
      style={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        background:
          'radial-gradient(circle at 50% 15%, rgba(229, 184, 105, 0.16), transparent 52%), #090a0f',
        color: '#f5efe6',
      }}
    >
      <div
        style={{
          maxWidth: 440,
          width: '100%',
          padding: '32px 28px',
          borderRadius: 24,
          border: '1px solid rgba(229, 184, 105, 0.28)',
          background: 'rgba(15, 17, 26, 0.88)',
          backdropFilter: 'blur(18px)',
          textAlign: 'center',
          display: 'grid',
          gap: 14,
          justifyItems: 'center',
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.6)',
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(229, 184, 105, 0.14)',
            border: '1px solid rgba(229, 184, 105, 0.35)',
            color: '#e5b869',
          }}
        >
          <Monitor size={26} />
        </div>
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: 800,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: '#e5b869',
          }}
        >
          Solaris Penthouse · 3D Experience
        </span>
        <h1 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: '#f5efe6' }}>
          Voice Rooms is available on PC only
        </h1>
        <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55, color: 'rgba(245, 239, 230, 0.72)' }}>
          Open GenX on a desktop or laptop PC browser to walk inside the 3D penthouse lounge, customize your 3D avatar, and join live spatial voice rooms.
        </p>
        <button
          type="button"
          onClick={onBack}
          data-testid="voice-pc-only-back-btn"
          style={{
            marginTop: 6,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 20px',
            borderRadius: 999,
            border: '1px solid rgba(229, 184, 105, 0.4)',
            background: 'rgba(229, 184, 105, 0.14)',
            color: '#f5efe6',
            fontWeight: 700,
            fontSize: '0.84rem',
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={15} /> Back to GenX
        </button>
      </div>
    </div>
  );
}
