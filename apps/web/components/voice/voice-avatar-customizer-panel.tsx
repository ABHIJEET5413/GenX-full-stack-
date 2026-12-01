'use client';

import { useState } from 'react';
import {
  GLASSES_OPTIONS,
  HAIR_OPTIONS,
  OUTFIT_OPTIONS,
  SHOES_OPTIONS,
  SKIN_TONES,
  type VoiceAvatarBodyBase,
  type VoiceAvatarConfig,
} from './engine/voice-3d-types';

type Tab = 'LOOK' | 'OUTFIT' | 'ACCESSORIES';

type Props = {
  value: VoiceAvatarConfig;
  lockedGender: 'MALE' | 'FEMALE' | 'NON_BINARY' | 'PREFER_NOT_TO_SAY';
  onChange: (next: VoiceAvatarConfig) => void;
};

/**
 * Interactive 3D Avatar Wardrobe Selector (8 Skin Tones + 5 Hair, 5 Outfits, 5 Shoes, 5 Glasses per gender).
 */
export function VoiceAvatarCustomizerPanel({ value, lockedGender, onChange }: Props) {
  const [tab, setTab] = useState<Tab>('LOOK');
  const canPickBase = lockedGender !== 'MALE' && lockedGender !== 'FEMALE';
  const base: VoiceAvatarBodyBase =
    lockedGender === 'MALE' ? 'MALE' : lockedGender === 'FEMALE' ? 'FEMALE' : value.base;

  const setField = <K extends keyof VoiceAvatarConfig>(key: K, val: VoiceAvatarConfig[K]) => {
    onChange({ ...value, base, [key]: val });
  };

  const renderOptionGrid = (
    title: string,
    field: 'hair' | 'outfit' | 'shoes' | 'glasses',
    items: readonly { index: number; name: string; primary: string; secondary: string; accent: string }[],
  ) => (
    <div style={{ display: 'grid', gap: 7 }}>
      <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#e5b869' }}>
        {title}
      </span>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 6 }}>
        {items.map((opt) => {
          const active = value[field] === opt.index;
          return (
            <button
              key={opt.index}
              type="button"
              onClick={() => setField(field, opt.index)}
              data-testid={`voice-avatar-${field}-${opt.index}`}
              style={{
                padding: '8px 6px',
                borderRadius: 12,
                border: active ? '1.5px solid #e5b869' : '1px solid rgba(245,239,230,0.14)',
                background: active ? 'rgba(229,184,105,0.2)' : 'rgba(18,21,33,0.75)',
                color: '#f5efe6',
                cursor: 'pointer',
                display: 'grid',
                gap: 6,
                justifyItems: 'center',
                textAlign: 'center',
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 999,
                  border: '1px solid rgba(255,255,255,0.28)',
                  background:
                    opt.primary === 'transparent'
                      ? 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))'
                      : `linear-gradient(135deg, ${opt.primary} 55%, ${opt.accent} 100%)`,
                }}
              />
              <span style={{ fontSize: '0.67rem', fontWeight: 700, lineHeight: 1.18 }}>{opt.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      style={{
        display: 'grid',
        gap: 12,
        padding: 14,
        borderRadius: 16,
        border: '1px solid rgba(229,184,105,0.2)',
        background: 'rgba(10,12,20,0.65)',
      }}
      data-testid="voice-avatar-customizer"
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {([
            ['LOOK', 'Skin & Hair'],
            ['OUTFIT', 'Outfit'],
            ['ACCESSORIES', 'Shoes & Glasses'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              data-testid={`voice-avatar-tab-${id.toLowerCase()}`}
              style={{
                padding: '6px 12px',
                borderRadius: 999,
                border: tab === id ? '1px solid #e5b869' : '1px solid rgba(245,239,230,0.14)',
                background: tab === id ? 'rgba(229,184,105,0.2)' : 'transparent',
                color: tab === id ? '#f7dba0' : 'rgba(245,239,230,0.68)',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {canPickBase && (
          <div style={{ display: 'flex', gap: 5 }}>
            {(['FEMALE', 'MALE'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => onChange({ ...value, base: b })}
                style={{
                  padding: '5px 10px',
                  borderRadius: 999,
                  border: value.base === b ? '1px solid #e5b869' : '1px solid rgba(245,239,230,0.14)',
                  background: value.base === b ? 'rgba(229,184,105,0.18)' : 'transparent',
                  color: '#f5efe6',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {b === 'FEMALE' ? 'Female Base' : 'Male Base'}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'LOOK' && (
        <>
          <div style={{ display: 'grid', gap: 7 }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#e5b869' }}>
              Skin Tone
            </span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {SKIN_TONES.map((tone) => {
                const active = value.skinTone.toLowerCase() === tone.base.toLowerCase();
                return (
                  <button
                    key={tone.id}
                    type="button"
                    title={tone.name}
                    aria-label={tone.name}
                    onClick={() => setField('skinTone', tone.base)}
                    data-testid={`voice-avatar-skin-${tone.id}`}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 999,
                      background: tone.base,
                      border: active ? '2.5px solid #f7dba0' : '1.5px solid rgba(255,255,255,0.22)',
                      boxShadow: active ? '0 0 0 2px rgba(229,184,105,0.45)' : 'none',
                      cursor: 'pointer',
                    }}
                  />
                );
              })}
            </div>
          </div>
          {renderOptionGrid('Hair Style (5 options)', 'hair', HAIR_OPTIONS[base])}
        </>
      )}

      {tab === 'OUTFIT' && renderOptionGrid('Couture Outfit (5 options)', 'outfit', OUTFIT_OPTIONS[base])}

      {tab === 'ACCESSORIES' && (
        <>
          {renderOptionGrid('Footwear (5 options)', 'shoes', SHOES_OPTIONS[base])}
          {renderOptionGrid('Eyewear (5 options)', 'glasses', GLASSES_OPTIONS[base])}
        </>
      )}
    </div>
  );
}
