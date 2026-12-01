'use client';

import { useState } from 'react';
import { Lock, Plus, Radio, Users, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { voiceApi, type VoiceRoomDetailDto } from '../../lib/voice-api';
import {
  VOICE_LOBBY_TAGS,
  VOICE_ROOM_BACKGROUNDS,
  type VoiceRoomBackgroundId,
  type VoiceRoomPrivacy,
  type VoiceRoomType,
} from '../../lib/voice-catalog';
import { useLocale } from '../app-providers';
import s from './voice-lobby.module.css';

export function VoiceCreateRoomModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (room: VoiceRoomDetailDto) => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [roomType, setRoomType] = useState<VoiceRoomType>('OPEN_SEATS');
  const [seatCount, setSeatCount] = useState<6 | 8 | 10>(8);
  const [partnerSeatEnabled, setPartnerSeatEnabled] = useState(true);
  const [seatApprovalRequired, setSeatApprovalRequired] = useState(false);
  const [background, setBackground] = useState<VoiceRoomBackgroundId>('AETHER_AURORA');
  const [privacy, setPrivacy] = useState<VoiceRoomPrivacy>('PUBLIC');
  const [passcode, setPasscode] = useState('');
  const [language, setLanguage] = useState('en');
  const [tags, setTags] = useState<string[]>(['Chill']);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : prev.length < 4 ? [...prev, tag] : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (privacy === 'PASSCODE' && !/^\d{4}$/.test(passcode)) {
      addToast('error', 'Enter a 4-digit passcode (e.g. 2468).');
      return;
    }
    setBusy(true);
    try {
      const res = await voiceApi.createRoom({
        title: title.trim(),
        topic: topic.trim(),
        roomType,
        seatCount: roomType === 'CIRCLE' ? 10 : seatCount,
        partnerSeatEnabled,
        seatApprovalRequired,
        background,
        privacy,
        ...(privacy === 'PASSCODE' ? { passcode } : {}),
        language,
        tags,
      });
      onCreated(res.room);
      onClose();
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not create Voice Room.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={s.modalBackdrop} onClick={onClose} data-testid="voice-create-modal">
      <div className={s.modalCard} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900 }}>Open a Voice Room</h2>
          <button type="button" className={s.ghostBtn} onClick={onClose} aria-label="Close"><X size={15} /></button>
        </div>

        <form style={{ display: 'grid', gap: 13 }} onSubmit={(e) => void handleSubmit(e)}>
          <input
            className={s.searchInput}
            style={{ width: '100%' }}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Room name (e.g. Late Night Aether Lounge)"
            maxLength={60}
            required
            data-testid="voice-create-title"
          />
          <input
            className={s.searchInput}
            style={{ width: '100%' }}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic or welcome line (optional)"
            maxLength={120}
            data-testid="voice-create-topic"
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className={`${s.tabBtn} ${roomType === 'OPEN_SEATS' ? s.tabBtnActive : ''}`}
              style={{ justifyContent: 'center', height: 42 }}
              onClick={() => setRoomType('OPEN_SEATS')}
              data-testid="voice-create-type-OPEN_SEATS"
            >
              <Users size={15} /> {tr('voice.roomTypeOpen')}
            </button>
            <button
              type="button"
              className={`${s.tabBtn} ${roomType === 'CIRCLE' ? s.tabBtnActive : ''}`}
              style={{ justifyContent: 'center', height: 42 }}
              onClick={() => setRoomType('CIRCLE')}
              data-testid="voice-create-type-CIRCLE"
            >
              <Radio size={15} /> {tr('voice.roomTypeCircle')}
            </button>
          </div>
          {roomType === 'CIRCLE' && (
            <p style={{ margin: 0, fontSize: '0.74rem', color: 'rgba(253,230,138,0.85)', lineHeight: 1.4 }}>
              {tr('voice.circleInclusiveNote')}
            </p>
          )}

          {roomType === 'OPEN_SEATS' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.78rem', color: 'rgba(226,232,240,0.8)' }}>Guest seats:</span>
              {([6, 8, 10] as const).map((n) => (
                <button key={n} type="button" className={`${s.tagChip} ${seatCount === n ? s.tagChipActive : ''}`} onClick={() => setSeatCount(n)}>
                  {n} seats
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'grid', gap: 6 }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'rgba(226,232,240,0.82)' }}>Atmosphere Background</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
              {VOICE_ROOM_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setBackground(bg.id)}
                  style={{
                    height: 44,
                    borderRadius: 12,
                    border: background === bg.id ? `2px solid ${bg.accent}` : '1px solid rgba(255,255,255,0.14)',
                    background: bg.gradient,
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {bg.name}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.78rem' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={partnerSeatEnabled} onChange={(e) => setPartnerSeatEnabled(e.target.checked)} />
              <span>Enable Partner Co-Seat</span>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={seatApprovalRequired} onChange={(e) => setSeatApprovalRequired(e.target.checked)} />
              <span>Require host approval for seats</span>
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <select className={s.selectInput} value={privacy} onChange={(e) => setPrivacy(e.target.value as VoiceRoomPrivacy)}>
              <option value="PUBLIC">Public (Listed in Lobby)</option>
              <option value="PASSCODE">4-Digit Passcode</option>
            </select>
            {privacy === 'PASSCODE' && (
              <input
                className={s.selectInput}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="4-digit PIN"
                maxLength={4}
                style={{ width: 110 }}
              />
            )}
            <select className={s.selectInput} value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="es">Spanish</option>
              <option value="ja">Japanese</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {VOICE_LOBBY_TAGS.map((tag) => (
              <button key={tag} type="button" className={`${s.tagChip} ${tags.includes(tag) ? s.tagChipActive : ''}`} onClick={() => toggleTag(tag)}>
                #{tag}
              </button>
            ))}
          </div>

          <button type="submit" className={s.createBtn} style={{ height: 42, justifyContent: 'center' }} disabled={busy} data-testid="voice-create-submit">
            {privacy === 'PASSCODE' ? <Lock size={15} /> : <Plus size={16} />}
            {busy ? 'Opening stage…' : 'Open Voice Room'}
          </button>
        </form>
      </div>
    </div>
  );
}
