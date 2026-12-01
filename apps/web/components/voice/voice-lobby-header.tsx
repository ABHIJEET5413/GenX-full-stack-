'use client';

import {
  ArrowLeft,
  Coins,
  Monitor,
  Plus,
  Sparkles,
  Trophy,
  UserCog,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { VoiceSelfProfileDto } from '../../lib/voice-api';
import { GRAPHICS_PRESETS, type GraphicsQuality } from './engine/voice-3d-types';
import sol from './voice-solaris.module.css';

export function VoiceLobbyHeader({
  profile,
  graphicsQuality,
  onGraphicsQualityChange,
  ambientOn,
  soundMuted,
  onToggleAmbient,
  onOpenMissions,
  onOpenRankings,
  onOpenEditor,
  onOpenCreate,
  onExitRealm,
}: {
  profile: VoiceSelfProfileDto;
  graphicsQuality: GraphicsQuality;
  onGraphicsQualityChange: (q: GraphicsQuality) => void;
  ambientOn: boolean;
  soundMuted: boolean;
  onToggleAmbient: () => void;
  onOpenMissions: () => void;
  onOpenRankings: () => void;
  onOpenEditor: () => void;
  onOpenCreate: () => void;
  onExitRealm: () => void;
}) {
  return (
    <header className={sol.topBar}>
      <div className={sol.brandMark}>
        <div className={sol.brandCrest}><Sparkles size={22} /></div>
        <div>
          <div className={sol.brandEyebrow}>GenX · Solaris Penthouse 3D</div>
          <h1 className={sol.brandTitle}>Public Lounge Halls</h1>
          <p className={sol.brandSub}>
            {profile.displayName} (@{profile.voiceHandle}) · Lv.{profile.level} {profile.levelName}
          </p>
        </div>
      </div>

      <div className={sol.actionsRow}>
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '0 10px',
            height: 38,
            borderRadius: 999,
            border: '1px solid rgba(245,239,230,0.16)',
            background: 'rgba(18,21,33,0.72)',
            fontSize: '0.76rem',
            fontWeight: 700,
          }}
          title="3D Graphics Quality"
        >
          <Monitor size={13} color="#e5b869" />
          <select
            value={graphicsQuality}
            onChange={(e) => onGraphicsQualityChange(e.target.value as GraphicsQuality)}
            data-testid="voice-graphics-select"
            style={{ background: 'transparent', border: 'none', color: '#f5efe6', fontWeight: 700, fontSize: '0.76rem', outline: 'none', cursor: 'pointer' }}
          >
            {(['LOW', 'MEDIUM', 'HIGH', 'ULTRA'] as const).map((qKey) => (
              <option key={qKey} value={qKey} style={{ background: '#10121c', color: '#f5efe6' }}>
                {GRAPHICS_PRESETS[qKey].label} Graphics
              </option>
            ))}
          </select>
        </label>

        <button type="button" className={sol.coinBtn} onClick={onOpenMissions} data-testid="voice-header-coins-btn">
          <Coins size={15} />
          <span data-testid="voice-coin-balance">{profile.coinBalance.toLocaleString()}</span>
          {profile.claimableMissionsCount > 0 && <span className={sol.claimDot}>{profile.claimableMissionsCount}</span>}
        </button>

        <button type="button" className={sol.ghostBtn} onClick={onOpenRankings} data-testid="voice-rankings-btn">
          <Trophy size={14} color="#e5b869" /> Rankings
        </button>

        <button type="button" className={sol.ghostBtn} onClick={onOpenEditor} data-testid="voice-edit-profile-btn">
          <UserCog size={14} color="#e5b869" /> 3D Avatar & Profile
        </button>

        <button type="button" className={sol.ghostBtn} onClick={onToggleAmbient} aria-label="Toggle lounge sound">
          {ambientOn && !soundMuted ? <Volume2 size={14} color="#e5b869" /> : <VolumeX size={14} />}
        </button>

        <button type="button" className={sol.goldBtn} onClick={onOpenCreate} data-testid="voice-open-create-btn">
          <Plus size={16} /> Open New Hall
        </button>

        <button type="button" className={sol.ghostBtn} onClick={onExitRealm} data-testid="voice-exit-realm-btn">
          <ArrowLeft size={14} /> GenX
        </button>
      </div>
    </header>
  );
}
