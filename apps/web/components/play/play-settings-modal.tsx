'use client';

import { Music, Sparkles, Volume2 } from 'lucide-react';
import { Modal, Switch } from '@genx/ui-kit';
import type { PlayAudioSettings } from '../../lib/play-audio';

const rowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid var(--line)',
  background: 'var(--bg)',
} as const;

export function PlaySettingsModal({
  open,
  onClose,
  settings,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  settings: PlayAudioSettings;
  onChange: (next: PlayAudioSettings) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Play World Audio & Settings" size="sm">
      <div style={{ display: 'grid', gap: 12 }}>
        <div style={rowStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Music size={17} style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <div>
              <strong style={{ display: 'block', fontSize: '0.9rem' }}>Background music</strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Adaptive realm soundtrack (Arcade / Romantic / After-Dark)</span>
            </div>
          </div>
          <Switch
            checked={settings.musicEnabled}
            onChange={(v) => onChange({ ...settings, musicEnabled: v })}
            aria-label="Background music"
          />
        </div>

        <label style={{ ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
            <span>Music volume</span>
            <strong>{Math.round(settings.musicVolume * 100)}%</strong>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.musicVolume * 100)}
            disabled={!settings.musicEnabled}
            onChange={(e) => onChange({ ...settings, musicVolume: Number(e.target.value) / 100 })}
            style={{ width: '100%', accentColor: 'var(--accent)' }}
          />
        </label>

        <div style={rowStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Volume2 size={17} style={{ color: 'var(--accentCyan, #00e5ff)' }} aria-hidden="true" />
            <div>
              <strong style={{ display: 'block', fontSize: '0.9rem' }}>Game sound effects</strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Coins, jumps, jetpack, power-ups &amp; monster alerts</span>
            </div>
          </div>
          <Switch
            checked={settings.sfxEnabled}
            onChange={(v) => onChange({ ...settings, sfxEnabled: v })}
            aria-label="Game sound effects"
          />
        </div>

        <label style={{ ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
            <span>SFX volume</span>
            <strong>{Math.round(settings.sfxVolume * 100)}%</strong>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.sfxVolume * 100)}
            disabled={!settings.sfxEnabled}
            onChange={(e) => onChange({ ...settings, sfxVolume: Number(e.target.value) / 100 })}
            style={{ width: '100%', accentColor: 'var(--accent)' }}
          />
        </label>

        <div style={rowStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={17} style={{ color: 'var(--accentViolet, #8b5cf6)' }} aria-hidden="true" />
            <div>
              <strong style={{ display: 'block', fontSize: '0.9rem' }}>Portal dive animation</strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Play warp transition when entering Play World</span>
            </div>
          </div>
          <Switch
            checked={settings.portalEnabled}
            onChange={(v) => onChange({ ...settings, portalEnabled: v })}
            aria-label="Portal dive animation"
          />
        </div>
      </div>
    </Modal>
  );
}
