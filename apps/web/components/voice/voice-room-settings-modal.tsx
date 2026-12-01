'use client';

import { useState } from 'react';
import { Power, Settings, Trash2, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { voiceApi, type VoiceRoomDetailDto } from '../../lib/voice-api';
import {
  VOICE_ROOM_BACKGROUNDS,
  type VoiceRoomBackgroundId,
  type VoiceRoomPrivacy,
} from '../../lib/voice-catalog';
import sol from './voice-solaris.module.css';

export function VoiceRoomSettingsModal({
  open,
  room,
  onRoomUpdated,
  onEndRoom,
  onClose,
}: {
  open: boolean;
  room: VoiceRoomDetailDto;
  onRoomUpdated: (r: VoiceRoomDetailDto) => void;
  onEndRoom: () => void;
  onClose: () => void;
}) {
  const { addToast } = useToast();
  const [title, setTitle] = useState(room.title);
  const [topic, setTopic] = useState(room.topic);
  const [background, setBackground] = useState<VoiceRoomBackgroundId>(room.background);
  const [privacy, setPrivacy] = useState<VoiceRoomPrivacy>(room.privacy);
  const [passcode, setPasscode] = useState('');
  const [partnerSeatEnabled, setPartnerSeatEnabled] = useState(room.partnerSeatEnabled);
  const [seatApprovalRequired, setSeatApprovalRequired] = useState(room.seatApprovalRequired);
  const [slowModeSec, setSlowModeSec] = useState(room.slowModeSec);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const isOwner = room.myRole === 'OWNER';

  const save = async () => {
    setBusy(true);
    try {
      const patch: Record<string, unknown> = {
        title: title.trim() || room.title,
        topic: topic.trim(),
        background,
        privacy,
        partnerSeatEnabled,
        seatApprovalRequired,
        ...(privacy === 'PASSCODE' && passcode.trim().length >= 4 ? { passcode: passcode.trim() } : {}),
      };
      const res = await voiceApi.updateRoom(room.id, patch);
      let latest = res.room;
      if (slowModeSec !== room.slowModeSec) {
        const sm = await voiceApi.moderateRoom(room.id, { action: 'SLOW_MODE', slowModeSec });
        latest = sm.room;
      }
      onRoomUpdated(latest);
      addToast('success', 'Hall settings saved.');
      onClose();
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not save hall settings.');
    } finally {
      setBusy(false);
    }
  };

  const clearChat = async () => {
    setBusy(true);
    try {
      const res = await voiceApi.moderateRoom(room.id, { action: 'CLEAR_CHAT' });
      onRoomUpdated(res.room);
      addToast('info', 'Room chat cleared.');
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not clear chat.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={sol.modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={sol.modalSheet} role="dialog" aria-modal="true" aria-label="Hall Settings" data-testid="voice-room-settings-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Settings size={17} color="#e5b869" />
            <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800 }}>Penthouse Hall Settings</h2>
          </div>
          <button type="button" className={sol.ghostBtn} onClick={onClose} aria-label="Close settings"><X size={15} /></button>
        </div>

        <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
          Hall Name
          <input className={sol.searchInput} value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} data-testid="voice-settings-title" />
        </label>

        <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
          Topic / Welcome Banner
          <input className={sol.searchInput} value={topic} maxLength={120} onChange={(e) => setTopic(e.target.value)} />
        </label>

        {/* Prominent Leader Companion Seat Toggle */}
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '12px 14px',
            borderRadius: 14,
            border: `1px solid ${partnerSeatEnabled ? 'rgba(229,184,105,0.55)' : 'rgba(245,239,230,0.16)'}`,
            background: partnerSeatEnabled ? 'rgba(229,184,105,0.14)' : 'rgba(18,21,33,0.72)',
            cursor: isOwner ? 'pointer' : 'not-allowed',
          }}
        >
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#f5efe6' }}>Extra Seat Beside Leader Sofa</div>
            <div style={{ fontSize: '0.73rem', color: 'rgba(245,239,230,0.68)' }}>
              When ON, a luxury companion chair appears beside your Boss Sofa so a guest can sit next to you.
            </div>
          </div>
          <input
            type="checkbox"
            disabled={!isOwner}
            checked={partnerSeatEnabled}
            onChange={(e) => setPartnerSeatEnabled(e.target.checked)}
            data-testid="voice-settings-companion-seat"
            style={{ width: 18, height: 18, accentColor: '#e5b869' }}
          />
        </label>

        <div style={{ display: 'grid', gap: 6 }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>3D Lighting Atmosphere</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
            {VOICE_ROOM_BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                style={{
                  height: 40,
                  borderRadius: 10,
                  border: background === bg.id ? '2px solid #e5b869' : '1px solid rgba(255,255,255,0.14)',
                  background: bg.gradient,
                  color: '#f5efe6',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
                onClick={() => setBackground(bg.id)}
                data-testid={`voice-settings-bg-${bg.id}`}
              >
                {bg.name}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
            Privacy
            <select className={sol.selectInput} value={privacy} onChange={(e) => setPrivacy(e.target.value as VoiceRoomPrivacy)}>
              <option value="PUBLIC">Public Hall</option>
              <option value="PASSCODE">Passcode Lock</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: 5, fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>
            Chat Slow Mode
            <select className={sol.selectInput} value={slowModeSec} onChange={(e) => setSlowModeSec(Number(e.target.value))} data-testid="voice-settings-slowmode">
              <option value={0}>Off</option>
              <option value={5}>5 seconds</option>
              <option value={15}>15 seconds</option>
              <option value={30}>30 seconds</option>
            </select>
          </label>
        </div>

        {privacy === 'PASSCODE' && (
          <input className={sol.searchInput} value={passcode} maxLength={16} placeholder="New 4-digit passcode" onChange={(e) => setPasscode(e.target.value)} />
        )}

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={seatApprovalRequired} onChange={(e) => setSeatApprovalRequired(e.target.checked)} />
          <span>Require leader/mod approval before guests sit</span>
        </label>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid rgba(229,184,105,0.16)' }}>
          <button type="button" className={sol.ghostBtn} disabled={busy} onClick={() => void clearChat()} data-testid="voice-settings-clear-chat">
            <Trash2 size={14} /> Clear Chat
          </button>
          {isOwner && (
            <button
              type="button"
              disabled={busy}
              onClick={onEndRoom}
              data-testid="voice-settings-end-room"
              style={{
                height: 38,
                padding: '0 14px',
                borderRadius: 999,
                border: '1px solid rgba(248,113,113,0.45)',
                background: 'rgba(248,113,113,0.16)',
                color: '#fecaca',
                fontWeight: 700,
                fontSize: '0.8rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <Power size={14} /> Close Hall
            </button>
          )}
          <button type="button" className={sol.goldBtn} style={{ marginLeft: 'auto' }} disabled={busy} onClick={() => void save()} data-testid="voice-settings-save">
            {busy ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
