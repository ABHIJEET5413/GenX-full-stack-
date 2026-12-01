'use client';

import { Crown, FastForward, Flame, Lock, Mic, Send, Shield, Sparkles, X } from 'lucide-react';
import type { VoiceChatMessageDto, VoiceGiftReceiptDto } from '../../lib/voice-api';
import { VOICE_COMMUNITY_RULES } from '../../lib/voice-catalog';
import type { ProximityPrompt } from './engine/voice-3d-controller';
import type { ProjectedAvatarHud } from './engine/voice-3d-scene';
import { VoiceGiftArtwork } from './engine/voice-gift-art';
import sol from './voice-solaris.module.css';

export type AvatarBubbleItem = {
  profileId: string;
  body: string;
  expiresAt: number;
};

export type LevelUpNotice = {
  id: string;
  displayName: string;
  newLevel: number;
  levelName: string;
};

type Props = {
  roomTitle: string;
  entryPhase: 'APPROACH' | 'DOORS_OPEN' | 'ENTER' | 'PLAYING';
  onSkipEntry: () => void;
  projectedHud: ProjectedAvatarHud[];
  bubbles: Record<string, AvatarBubbleItem>;
  prompt: ProximityPrompt;
  onActivatePrompt: () => void;
  chatOpen: boolean;
  onCloseChat: () => void;
  messages: VoiceChatMessageDto[];
  slowModeSec: number;
  chatText: string;
  sendingChat: boolean;
  chatInputRef: React.RefObject<HTMLInputElement | null>;
  onChatTextChange: (v: string) => void;
  onSendChat: (e: React.FormEvent) => void;
  onSelectProfile: (profileId: string) => void;
  activeGift: VoiceGiftReceiptDto | null;
  levelUp: LevelUpNotice | null;
};

/**
 * 3D-projected Speech Bubbles, Floating Avatar Nameplates, Entry Cinematic Bar,
 * Contextual Proximity Sofa Prompt, Collapsible Chat History & 3D Gift Banners.
 */
export function VoiceRoom3DOverlays(p: Props) {
  const now = Date.now();

  return (
    <>
      {/* 3D Projected Nameplates + Floating Speech Bubble Chat over Avatars */}
      <div className={sol.bubbleOverlay} data-testid="voice-3d-bubbles-layer">
        {p.projectedHud.map((av) => {
          if (!av.visible) return null;
          const bub = p.bubbles[av.profileId];
          const showBubble = Boolean(bub && bub.expiresAt > now);
          return (
            <div
              key={av.profileId}
              style={{
                position: 'absolute',
                left: Math.round(av.x),
                top: Math.round(av.y),
                transform: 'translate(-50%, -100%)',
                display: 'grid',
                justifyItems: 'center',
                gap: 6,
                pointerEvents: 'auto',
              }}
            >
              {showBubble && bub && (
                <div
                  data-testid={`voice-bubble-chat-${av.profileId}`}
                  style={{
                    position: 'relative',
                    maxWidth: 250,
                    padding: '8px 13px',
                    borderRadius: 12,
                    background: 'rgba(248, 246, 242, 0.96)',
                    border: '1px solid rgba(255, 255, 255, 0.9)',
                    color: '#171920',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    lineHeight: 1.35,
                    boxShadow: '0 10px 26px rgba(0, 0, 0, 0.38)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    wordBreak: 'break-word',
                  }}
                >
                  <Mic size={13} color="#2c3140" style={{ flexShrink: 0 }} />
                  <span>{bub.body}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => p.onSelectProfile(av.profileId)}
                data-testid={`voice-avatar-tag-${av.profileId}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '4px 10px',
                  borderRadius: 999,
                  border: av.speaking
                    ? '1.5px solid #e5b869'
                    : '1px solid rgba(245, 239, 230, 0.2)',
                  background: av.speaking ? 'rgba(30, 24, 16, 0.88)' : 'rgba(10, 12, 20, 0.72)',
                  backdropFilter: 'blur(8px)',
                  color: '#f5efe6',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: av.speaking ? '0 0 18px rgba(229,184,105,0.45)' : '0 4px 12px rgba(0,0,0,0.35)',
                }}
              >
                {av.role === 'OWNER' && <Crown size={11} color="#e5b869" />}
                <span>{av.displayName}</span>
                <span style={{ color: '#e5b869', fontSize: '0.66rem' }}>Lv.{av.level}</span>
                {av.micOn && (
                  <Mic size={11} color={av.speaking ? '#4ade80' : '#f7dba0'} />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Door-Entry Cinematic Caption + Skip */}
      {p.entryPhase !== 'PLAYING' && (
        <div
          data-testid="voice-entry-cinematic"
          style={{
            position: 'absolute',
            bottom: 34,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 30,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '12px 22px',
            borderRadius: 999,
            background: 'rgba(9, 10, 15, 0.84)',
            border: '1px solid rgba(229, 184, 105, 0.42)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <Sparkles size={16} color="#e5b869" />
          <div>
            <div style={{ fontSize: '0.68rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#e5b869', fontWeight: 800 }}>
              {p.entryPhase === 'APPROACH' ? 'Arriving at Penthouse Doors' : p.entryPhase === 'DOORS_OPEN' ? 'Doors Opening' : 'Stepping Inside'}
            </div>
            <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#f5efe6' }}>{p.roomTitle}</div>
          </div>
          <button type="button" className={sol.ghostBtn} style={{ height: 32 }} onClick={p.onSkipEntry} data-testid="voice-skip-entry-btn">
            <FastForward size={13} /> Skip [Space]
          </button>
        </div>
      )}

      {/* Contextual Sofa Proximity Prompt */}
      {p.entryPhase === 'PLAYING' && p.prompt && (
        <div className={sol.proximityBanner} data-testid="voice-sofa-prompt">
          {p.prompt.kind === 'SIT' && (
            <>
              <span className={sol.keyCap}>E</span>
              <span>Sit on <strong>{p.prompt.label}</strong></span>
              <button type="button" className={sol.goldBtn} style={{ height: 30, padding: '0 14px' }} onClick={p.onActivatePrompt} data-testid="voice-sofa-sit-btn">
                Sit
              </button>
            </>
          )}
          {p.prompt.kind === 'STAND' && (
            <>
              <span className={sol.keyCap}>E</span>
              <span>Seated on <strong>{p.prompt.label}</strong></span>
              <button type="button" className={sol.ghostBtn} style={{ height: 30, padding: '0 14px' }} onClick={p.onActivatePrompt} data-testid="voice-sofa-stand-btn">
                Stand Up
              </button>
            </>
          )}
          {p.prompt.kind === 'OCCUPIED' && (
            <span style={{ color: '#f7dba0' }}>{p.prompt.label} · Occupied by <strong>{p.prompt.occupantName}</strong></span>
          )}
          {p.prompt.kind === 'BOSS_ONLY' && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#e5b869' }}>
              <Crown size={14} /> {p.prompt.label} · Reserved for {p.prompt.leaderName}
            </span>
          )}
          {p.prompt.kind === 'LOCKED' && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#94a3b8' }}>
              <Lock size={14} /> {p.prompt.label} is locked by the leader
            </span>
          )}
        </div>
      )}

      {/* Compact PC Controls Guide (shown bottom-left when chat panel is closed) */}
      {p.entryPhase === 'PLAYING' && !p.chatOpen && (
        <div
          style={{
            position: 'absolute',
            bottom: 18,
            left: 18,
            zIndex: 18,
            padding: '8px 13px',
            borderRadius: 12,
            background: 'rgba(16, 19, 27, 0.68)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            backdropFilter: 'blur(10px)',
            fontSize: '0.71rem',
            color: 'rgba(248, 246, 242, 0.78)',
            display: 'flex',
            gap: 10,
            pointerEvents: 'none',
          }}
        >
          <span><strong style={{ color: '#e5b869' }}>WASD</strong> Walk</span>
          <span><strong style={{ color: '#e5b869' }}>Drag</strong> Orbit</span>
          <span><strong style={{ color: '#e5b869' }}>E</strong> Sit/Stand</span>
          <span><strong style={{ color: '#e5b869' }}>M</strong> Mic</span>
          <span><strong style={{ color: '#e5b869' }}>G</strong> Gifts</span>
        </div>
      )}

      {/* Collapsible Room Chat History Panel */}
      {p.chatOpen && (
        <aside className={sol.chatDrawer} aria-label="Room chat history" data-testid="voice-chat-drawer">
          <div style={{ padding: '11px 14px', borderBottom: '1px solid rgba(229,184,105,0.16)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f7dba0' }}>Hall Chat History</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {p.slowModeSec > 0 && <span style={{ fontSize: '0.68rem', color: '#e5b869' }}>Slow {p.slowModeSec}s</span>}
              <button type="button" onClick={p.onCloseChat} aria-label="Close chat" style={{ background: 'none', border: 'none', color: '#f5efe6', cursor: 'pointer', padding: 2 }}>
                <X size={15} />
              </button>
            </div>
          </div>

          <div style={{ padding: '8px 12px', fontSize: '0.7rem', color: 'rgba(245,239,230,0.62)', background: 'rgba(229,184,105,0.06)', borderBottom: '1px solid rgba(229,184,105,0.12)', display: 'flex', gap: 6 }}>
            <Shield size={13} color="#e5b869" style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{VOICE_COMMUNITY_RULES}</span>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px', display: 'grid', gap: 7, alignContent: 'start' }} data-testid="voice-chat-list">
            {p.messages.map((m) => (
              <div
                key={m.id}
                style={{
                  fontSize: '0.78rem',
                  lineHeight: 1.4,
                  padding: m.kind === 'TEXT' ? '6px 9px' : '5px 8px',
                  borderRadius: 10,
                  background: m.kind === 'GIFT' ? 'rgba(229,184,105,0.14)' : m.kind === 'SYSTEM' ? 'rgba(20,32,56,0.55)' : 'rgba(255,255,255,0.04)',
                }}
              >
                {m.senderProfileId ? (
                  <button
                    type="button"
                    onClick={() => p.onSelectProfile(m.senderProfileId!)}
                    style={{ background: 'none', border: 'none', padding: 0, marginRight: 6, color: '#e5b869', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}
                  >
                    {m.senderName}
                  </button>
                ) : (
                  <span style={{ color: '#f7dba0', fontWeight: 800, marginRight: 6 }}>Solaris</span>
                )}
                <span style={{ color: 'rgba(245,239,230,0.9)' }}>{m.body}</span>
              </div>
            ))}
          </div>

          <form onSubmit={p.onSendChat} style={{ display: 'flex', gap: 6, padding: 8, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <input
              ref={p.chatInputRef}
              className={sol.searchInput}
              style={{ flex: 1, height: 34, background: 'rgba(10,12,18,0.68)' }}
              value={p.chatText}
              onChange={(e) => p.onChatTextChange(e.target.value)}
              placeholder="Type chat message…"
              maxLength={280}
              data-testid="voice-chat-input"
            />
            <button type="submit" className={sol.goldBtn} style={{ height: 34, padding: '0 12px' }} disabled={p.sendingChat || !p.chatText.trim()} data-testid="voice-chat-send-btn">
              <Send size={13} />
            </button>
          </form>
        </aside>
      )}

      {/* 3D Gift Announcement Banner (Non-Emoji Sculpted Art) */}
      {p.activeGift && (
        <div
          data-testid="voice-gift-banner"
          style={{
            position: 'absolute',
            top: 84,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 28,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 18px',
            borderRadius: 18,
            background: 'rgba(13, 15, 24, 0.9)',
            border: '1.5px solid rgba(229, 184, 105, 0.65)',
            boxShadow: '0 16px 46px rgba(0, 0, 0, 0.55), 0 0 32px rgba(229, 184, 105, 0.24)',
          }}
        >
          <VoiceGiftArtwork giftId={p.activeGift.giftId} size={42} />
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#f5efe6' }}>
              {p.activeGift.sender.displayName} sent <span style={{ color: '#f7dba0' }}>{p.activeGift.giftName}</span>
              {p.activeGift.quantity > 1 ? ` ×${p.activeGift.quantity}` : ''}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'rgba(245,239,230,0.72)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span>
                to <strong>{p.activeGift.targetMode === 'ALL_SEATED' ? `All Seated (${p.activeGift.recipients.length})` : p.activeGift.recipients[0]?.displayName}</strong>
              </span>
              <Flame size={12} color="#e5b869" />
              <span style={{ color: '#e5b869', fontWeight: 700 }}>
                +{p.activeGift.recipients.reduce((acc, r) => acc + r.popularityGained, 0).toLocaleString()} Popularity
              </span>
            </div>
          </div>
          {p.activeGift.comboCount >= 2 && (
            <span data-testid="voice-gift-combo" style={{ padding: '4px 10px', borderRadius: 999, background: '#e5b869', color: '#120e08', fontWeight: 900, fontSize: '0.72rem' }}>
              ×{p.activeGift.comboCount}
            </span>
          )}
        </div>
      )}

      {/* Popularity Level-Up Celebration Banner */}
      {p.levelUp && (
        <div
          data-testid="voice-levelup-banner"
          style={{
            position: 'absolute',
            top: 158,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 29,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 20px',
            borderRadius: 18,
            background: 'linear-gradient(135deg, rgba(229,184,105,0.28), rgba(20,32,56,0.92))',
            border: '1.5px solid #f7dba0',
          }}
        >
          <Sparkles size={20} color="#f7dba0" />
          <div>
            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#f7dba0', fontWeight: 800 }}>
              Popularity Level Up
            </div>
            <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
              {p.levelUp.displayName} reached Lv.{p.levelUp.newLevel} {p.levelUp.levelName}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
