'use client';

import { useEffect, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import {
  ArrowLeft,
  Coins,
  Crown,
  Flame,
  Gift,
  Heart,
  MessageSquare,
  Mic,
  MicOff,
  Monitor,
  Settings,
  Smile,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { voiceApi, type VoiceRoomDetailDto, type VoiceSelfProfileDto } from '../../lib/voice-api';
import { VOICE_MAX_ROOM_USERS } from '../../lib/voice-catalog';
import { AVATAR_EMOTES, GRAPHICS_PRESETS, type AvatarEmoteId, type GraphicsQuality } from './engine/voice-3d-types';
import type { AvatarBubbleItem } from './voice-room-3d-overlays';
import sol from './voice-solaris.module.css';

export function useVoiceRoom3DEffects(opts: {
  roomId: string;
  myProfile: VoiceSelfProfileDto;
  onProfileChange: (p: VoiceSelfProfileDto) => void;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
  lastInteractionRef: MutableRefObject<number>;
  setBubbles: Dispatch<SetStateAction<Record<string, AvatarBubbleItem>>>;
  onActivatePrompt: () => void;
  onToggleMic: () => void;
  onToggleGifts: () => void;
  onFocusChat: () => void;
  onEmote: (id: AvatarEmoteId) => void;
}): void {
  const { roomId, myProfile, onProfileChange, addToast, lastInteractionRef, setBubbles, onActivatePrompt, onToggleMic, onToggleGifts, onFocusChat, onEmote } = opts;

  useEffect(() => {
    const bump = () => { lastInteractionRef.current = Date.now(); };
    window.addEventListener('pointerdown', bump);
    window.addEventListener('keydown', bump);
    const hb = window.setInterval(() => {
      voiceApi.heartbeat(roomId, document.visibilityState === 'visible', Date.now() - lastInteractionRef.current < 90_000).then((res) => {
        if (res.coinBalance !== myProfile.coinBalance) onProfileChange({ ...myProfile, coinBalance: res.coinBalance });
        for (const rw of res.rewardsAwarded) addToast('success', `+${rw.coins} Free Coins · ${rw.label}`);
      }).catch(() => undefined);
    }, 15_000);
    const bubbleSweep = window.setInterval(() => {
      const now = Date.now();
      setBubbles((prev) => {
        const next: Record<string, AvatarBubbleItem> = {};
        let changed = false;
        for (const [k, v] of Object.entries(prev)) {
          if (v.expiresAt > now) next[k] = v; else changed = true;
        }
        return changed ? next : prev;
      });
    }, 1_000);
    return () => {
      window.removeEventListener('pointerdown', bump);
      window.removeEventListener('keydown', bump);
      window.clearInterval(hb);
      window.clearInterval(bubbleSweep);
    };
  }, [roomId, myProfile, onProfileChange, addToast, lastInteractionRef, setBubbles]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === 'e' && !e.altKey) { e.preventDefault(); onActivatePrompt(); }
      else if (k === 'm') { e.preventDefault(); onToggleMic(); }
      else if (k === 'g') { e.preventDefault(); onToggleGifts(); }
      else if (e.key === 'Enter') { e.preventDefault(); onFocusChat(); }
      else if (k >= '1' && k <= '5') {
        const em = AVATAR_EMOTES[Number(k) - 1];
        if (em) onEmote(em.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onActivatePrompt, onToggleMic, onToggleGifts, onFocusChat, onEmote]);
}

export function VoiceRoom3DTopHud({
  room,
  sfuStatus,
  latencyMs,
  socketOnline,
  graphicsQuality,
  onGraphicsQualityChange,
  soundMuted,
  onToggleSoundMuted,
  isStaff,
  onOpenMembers,
  onOpenSettings,
  onLeave,
  incomingBond,
  onAcceptBond,
}: {
  room: VoiceRoomDetailDto;
  sfuStatus: string;
  latencyMs: number;
  socketOnline: boolean;
  graphicsQuality: GraphicsQuality;
  onGraphicsQualityChange: (q: GraphicsQuality) => void;
  soundMuted: boolean;
  onToggleSoundMuted: () => void;
  isStaff: boolean;
  onOpenMembers: () => void;
  onOpenSettings: () => void;
  onLeave: () => void;
  incomingBond: VoiceSelfProfileDto['pendingBonds'][number] | null;
  onAcceptBond: (bondId: string) => void;
}) {
  return (
    <>
      <header className={sol.hudTopBar}>
        <div style={{ display: 'grid', gap: 8, pointerEvents: 'auto' }}>
          <div className={sol.wasdGrid} aria-hidden="true">
            <span />
            <span className={sol.wasdKey}>W</span>
            <span />
            <span className={sol.wasdKey}>A</span>
            <span className={sol.wasdKey}>S</span>
            <span className={sol.wasdKey}>D</span>
          </div>
          <div className={sol.hudCluster}>
            <button type="button" className={sol.ghostBtn} style={{ height: 28, padding: '0 8px' }} onClick={onLeave} aria-label="Leave hall" data-testid="voice-room-back-btn">
              <ArrowLeft size={14} />
            </button>
            <Mic size={14} color="#e5b869" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#f8f6f2', lineHeight: 1.15 }}>
                {room.title}
              </div>
              <div style={{ display: 'flex', gap: 8, fontSize: '0.68rem', color: 'rgba(248,246,242,0.72)', marginTop: 2 }}>
                <span data-testid="voice-room-popularity" style={{ color: '#f7dba0' }}><Flame size={10} style={{ display: 'inline', marginRight: 2 }} /> {room.popularityScore.toLocaleString()}</span>
                <span data-testid="voice-audio-status">{sfuStatus === 'CONNECTED' ? `SFU ${latencyMs}ms` : 'Voice Ready'}{socketOnline ? ' · Live' : ''}</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', justifyItems: 'end', gap: 6, pointerEvents: 'auto' }}>
          <div className={sol.hudCluster}>
            <button type="button" className={sol.ghostBtn} style={{ height: 28, padding: '0 10px', fontSize: '0.74rem' }} onClick={onOpenMembers} data-testid="voice-room-members-btn">
              <Users size={13} /> <span data-testid="voice-room-listeners">{room.listenerCount}/{VOICE_MAX_ROOM_USERS} Users</span>
            </button>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', color: '#e5b869', padding: '0 4px' }}>
              <Monitor size={12} />
              <select
                value={graphicsQuality}
                onChange={(e) => onGraphicsQualityChange(e.target.value as GraphicsQuality)}
                data-testid="voice-room-graphics-select"
                style={{ background: 'transparent', border: 'none', color: '#f8f6f2', fontWeight: 700, fontSize: '0.72rem', outline: 'none', cursor: 'pointer' }}
              >
                {(['LOW', 'MEDIUM', 'HIGH', 'ULTRA'] as const).map((k) => (
                  <option key={k} value={k} style={{ background: '#10121c', color: '#f8f6f2' }}>{GRAPHICS_PRESETS[k].label}</option>
                ))}
              </select>
            </label>
            <button type="button" className={sol.ghostBtn} style={{ height: 28, padding: '0 8px' }} onClick={onToggleSoundMuted} aria-label="Toggle 3D sound">
              {soundMuted ? <VolumeX size={13} /> : <Volume2 size={13} color="#e5b869" />}
            </button>
            {isStaff && (
              <button type="button" className={sol.ghostBtn} style={{ height: 28, padding: '0 10px', fontSize: '0.74rem' }} onClick={onOpenSettings} data-testid="voice-room-settings-btn">
                <Settings size={13} color="#e5b869" /> Settings
              </button>
            )}
            <button type="button" className={sol.ghostBtn} style={{ height: 28, padding: '0 10px', fontSize: '0.74rem', borderColor: 'rgba(248,113,113,0.4)', color: '#fecaca' }} onClick={onLeave} data-testid="voice-room-leave-btn">
              Leave
            </button>
          </div>

          <div className={sol.hudCluster} style={{ padding: '5px 11px', fontSize: '0.73rem', fontWeight: 700, color: '#f8f6f2' }}>
            <Crown size={12} color="#e5b869" />
            <span style={{ color: '#e5b869' }}>Leader</span>
            <span style={{ opacity: 0.9 }}>{room.owner.displayName}</span>
          </div>
        </div>
      </header>

      {incomingBond && (
        <div
          data-testid="voice-incoming-bond-banner"
          style={{
            position: 'absolute', top: 82, right: 18, zIndex: 25, display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', borderRadius: 16, background: 'rgba(24,14,26,0.9)', border: '1px solid rgba(244,114,182,0.5)',
          }}
        >
          <Heart size={15} color="#f472b6" />
          <span style={{ fontSize: '0.78rem' }}><strong>{incomingBond.partner.displayName}</strong> proposed {incomingBond.bondType}!</span>
          <button type="button" className={sol.goldBtn} style={{ height: 28, padding: '0 12px' }} data-testid="voice-banner-accept-bond" onClick={() => onAcceptBond(incomingBond.bondId)}>
            Accept
          </button>
        </div>
      )}
    </>
  );
}

export function VoiceRoom3DBottomDock({
  micOn,
  micBusy,
  onToggleMic,
  emotesOpen,
  onToggleEmotes,
  onEmote,
  chatOpen,
  onToggleChat,
  onOpenGifts,
  coinBalance,
  onOpenMissions,
}: {
  micOn: boolean;
  micBusy: boolean;
  onToggleMic: () => void;
  emotesOpen: boolean;
  onToggleEmotes: () => void;
  onEmote: (id: AvatarEmoteId) => void;
  chatOpen: boolean;
  onToggleChat: () => void;
  onOpenGifts: () => void;
  coinBalance: number;
  onOpenMissions: () => void;
}) {
  return (
    <div className={sol.hudBottomBar} data-testid="voice-room-dock">
      <button type="button" onClick={onToggleMic} disabled={micBusy} data-testid="voice-mic-toggle-btn" className={micOn ? sol.goldBtn : sol.ghostBtn}>
        {micOn ? <Mic size={15} /> : <MicOff size={15} />}
        <span>{micOn ? 'Mic Live' : 'Mic Off'}</span>
      </button>

      <div style={{ position: 'relative' }}>
        <button type="button" className={sol.ghostBtn} onClick={onToggleEmotes} data-testid="voice-emotes-btn">
          <Smile size={15} color="#e5b869" /> Emotes
        </button>
        {emotesOpen && (
          <div
            style={{
              position: 'absolute', bottom: 48, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6,
              padding: 8, borderRadius: 16, background: 'rgba(12,14,22,0.94)', border: '1px solid rgba(229,184,105,0.35)',
            }}
          >
            {AVATAR_EMOTES.map((em) => (
              <button key={em.id} type="button" className={sol.tagChip} onClick={() => onEmote(em.id)} data-testid={`voice-emote-${em.id.toLowerCase()}`}>
                [{em.key}] {em.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <button type="button" className={chatOpen ? sol.goldBtn : sol.ghostBtn} onClick={onToggleChat} data-testid="voice-toggle-chat-btn">
        <MessageSquare size={15} /> Chat
      </button>

      <button type="button" className={sol.goldBtn} onClick={onOpenGifts} data-testid="voice-open-gifts-btn">
        <Gift size={15} /> 3D Gifts
      </button>

      <button type="button" className={sol.coinBtn} onClick={onOpenMissions} data-testid="voice-dock-coins-btn">
        <Coins size={14} /> {coinBalance.toLocaleString()}
      </button>
    </div>
  );
}
