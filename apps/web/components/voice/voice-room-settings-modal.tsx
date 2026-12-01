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
import s from './voice-room-stage.module.css';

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
  const [seatCount, setSeatCount] = useState(room.seatCount);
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
        ...(room.roomType === 'OPEN_SEATS' ? { seatCount } : {}),
        ...(privacy === 'PASSCODE' && passcode.trim().length >= 4 ? { passcode: passcode.trim() } : {}),
      };
      const res = await voiceApi.updateRoom(room.id, patch);
      let latest = res.room;
      if (slowModeSec !== room.slowModeSec) {
        const sm = await voiceApi.moderateRoom(room.id, { action: 'SLOW_MODE', slowModeSec });
        latest = sm.room;
      }
      onRoomUpdated(latest);
      addToast('success', 'Room settings saved.');
      onClose();
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not save room settings.');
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
    <div className={s.modalBackdrop} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={s.profileModal} role="dialog" aria-modal="true" aria-label="Room Settings" data-testid="voice-room-settings-modal">
        <div className={s.drawerHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Settings size={17} color="#2dd4bf" />
            <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 900, color: '#f8fafc' }}>Room Settings</h2>
          </div>
          <button type="button" className={s.iconBtn} onClick={onClose} aria-label="Close settings"><X size={16} /></button>
        </div>

        <label className={s.fieldLabel}>
          Room Title
          <input className={s.smallInput} value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} data-testid="voice-settings-title" />
        </label>

        <label className={s.fieldLabel}>
          Topic / Welcome Banner
          <input className={s.smallInput} value={topic} maxLength={120} onChange={(e) => setTopic(e.target.value)} />
        </label>

        <div>
          <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#cbd5e1', marginBottom: 6 }}>Atmospheric Background</div>
          <div className={s.bgGrid}>
            {VOICE_ROOM_BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                className={`${s.bgSwatch} ${background === bg.id ? s.bgSwatchActive : ''}`}
                style={{ background: bg.gradient }}
                onClick={() => setBackground(bg.id)}
                data-testid={`voice-settings-bg-${bg.id}`}
              >
                <span>{bg.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label className={s.fieldLabel}>
            Privacy
            <select className={s.smallSelect} value={privacy} onChange={(e) => setPrivacy(e.target.value as VoiceRoomPrivacy)}>
              <option value="PUBLIC">Public Room</option>
              <option value="PASSCODE">Passcode Lock</option>
            </select>
          </label>
          <label className={s.fieldLabel}>
            Chat Slow Mode
            <select
              className={s.smallSelect}
              value={slowModeSec}
              onChange={(e) => setSlowModeSec(Number(e.target.value))}
              data-testid="voice-settings-slowmode"
            >
              <option value={0}>Off</option>
              <option value={5}>5 seconds</option>
              <option value={15}>15 seconds</option>
              <option value={30}>30 seconds</option>
            </select>
          </label>
        </div>

        {privacy === 'PASSCODE' && (
          <label className={s.fieldLabel}>
            New Passcode (4–16 chars)
            <input className={s.smallInput} value={passcode} maxLength={16} placeholder="Enter passcode" onChange={(e) => setPasscode(e.target.value)} />
          </label>
        )}

        {room.roomType === 'OPEN_SEATS' && (
          <label className={s.fieldLabel}>
            Open Seat Count
            <select className={s.smallSelect} value={seatCount} onChange={(e) => setSeatCount(Number(e.target.value))}>
              <option value={6}>6 Seats</option>
              <option value={8}>8 Seats</option>
              <option value={10}>10 Seats</option>
            </select>
          </label>
        )}

        <label className={s.checkRow}>
          <input type="checkbox" checked={partnerSeatEnabled} onChange={(e) => setPartnerSeatEnabled(e.target.checked)} />
          <span>Enable Partner Co-Seat beside Host Crown</span>
        </label>

        <label className={s.checkRow}>
          <input type="checkbox" checked={seatApprovalRequired} onChange={(e) => setSeatApprovalRequired(e.target.checked)} />
          <span>Require Host/Mod approval before guests sit</span>
        </label>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid rgba(148,163,184,0.16)' }}>
          <button type="button" className={s.secondaryBtn} disabled={busy} onClick={() => void clearChat()} data-testid="voice-settings-clear-chat">
            <Trash2 size={14} /> Clear Chat
          </button>
          {isOwner && (
            <button type="button" className={s.dangerBtn} disabled={busy} onClick={onEndRoom} data-testid="voice-settings-end-room">
              <Power size={14} /> End Room for All
            </button>
          )}
          <button type="button" className={s.sendGiftBtn} style={{ marginLeft: 'auto' }} disabled={busy} onClick={() => void save()} data-testid="voice-settings-save">
            {busy ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
