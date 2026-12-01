'use client';

import { useState } from 'react';
import { Lock, Plus, Sparkles, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { voiceApi, type VoiceRoomDetailDto } from '../../lib/voice-api';
import {
  VOICE_LOBBY_TAGS,
  VOICE_MAX_ROOM_USERS,
  VOICE_ROOM_BACKGROUNDS,
  type VoiceRoomBackgroundId,
  type VoiceRoomPrivacy,
} from '../../lib/voice-catalog';
import sol from './voice-solaris.module.css';

export function VoiceCreateRoomModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (room: VoiceRoomDetailDto) => void;
}) {
  const { addToast } = useToast();
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [partnerSeatEnabled, setPartnerSeatEnabled] = useState(false);
  const [seatApprovalRequired, setSeatApprovalRequired] = useState(false);
  const [background, setBackground] = useState<VoiceRoomBackgroundId>('GOLDEN_PAVILION');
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
        roomType: 'OPEN_SEATS',
        seatCount: 6,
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
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not open 3D Hall.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={sol.modalOverlay} onClick={onClose} data-testid="voice-create-modal">
      <div className={sol.modalSheet} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className={sol.brandEyebrow}>Solaris Penthouse · Temporary 3D Hall</div>
            <h2 style={{ margin: '2px 0 0', fontSize: '1.2rem', fontWeight: 800 }}>Open a New Lounge Hall</h2>
          </div>
          <button type="button" className={sol.ghostBtn} onClick={onClose} aria-label="Close"><X size={15} /></button>
        </div>

        <div
          style={{
            padding: '10px 13px',
            borderRadius: 12,
            border: '1px solid rgba(229,184,105,0.24)',
            background: 'rgba(229,184,105,0.08)',
            fontSize: '0.76rem',
            color: 'rgba(245,239,230,0.82)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Sparkles size={15} color="#e5b869" />
          <span>
            Supports up to <strong>{VOICE_MAX_ROOM_USERS} players</strong> (6 lounge sofas + 1 Leader Boss Sofa). Temporary hall — closes automatically when the last player leaves.
          </span>
        </div>

        <form style={{ display: 'grid', gap: 13 }} onSubmit={(e) => void handleSubmit(e)}>
          <input
            className={sol.searchInput}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Hall name (e.g. Midnight Sky Terrace)"
            maxLength={60}
            required
            data-testid="voice-create-title"
          />
          <input
            className={sol.searchInput}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic or welcome note (optional)"
            maxLength={120}
            data-testid="voice-create-topic"
          />

          <div style={{ display: 'grid', gap: 6 }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e5b869' }}>3D Penthouse Lighting Mood</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
              {VOICE_ROOM_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setBackground(bg.id)}
                  style={{
                    height: 44,
                    borderRadius: 12,
                    border: background === bg.id ? '2px solid #e5b869' : '1px solid rgba(255,255,255,0.14)',
                    background: bg.gradient,
                    color: '#f5efe6',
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

          <div style={{ display: 'grid', gap: 8, fontSize: '0.8rem' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={partnerSeatEnabled}
                onChange={(e) => setPartnerSeatEnabled(e.target.checked)}
                data-testid="voice-create-companion-toggle"
              />
              <span>Open extra seat beside Leader Boss Sofa (off by default; toggleable anytime in Room Settings)</span>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={seatApprovalRequired} onChange={(e) => setSeatApprovalRequired(e.target.checked)} />
              <span>Require leader approval before guests sit</span>
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <select className={sol.selectInput} value={privacy} onChange={(e) => setPrivacy(e.target.value as VoiceRoomPrivacy)}>
              <option value="PUBLIC">Public (Listed in Lobby)</option>
              <option value="PASSCODE">4-Digit Passcode</option>
            </select>
            {privacy === 'PASSCODE' && (
              <input
                className={sol.searchInput}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="4-digit PIN"
                maxLength={4}
                style={{ width: 112 }}
              />
            )}
            <select className={sol.selectInput} value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="es">Spanish</option>
              <option value="ja">Japanese</option>
            </select>
          </div>

          <div className={sol.tagStrip}>
            {VOICE_LOBBY_TAGS.map((tag) => (
              <button key={tag} type="button" className={`${sol.tagChip} ${tags.includes(tag) ? sol.tagChipActive : ''}`} onClick={() => toggleTag(tag)}>
                #{tag}
              </button>
            ))}
          </div>

          <button type="submit" className={sol.goldBtn} style={{ height: 44, justifyContent: 'center' }} disabled={busy} data-testid="voice-create-submit">
            {privacy === 'PASSCODE' ? <Lock size={15} /> : <Plus size={16} />}
            {busy ? 'Opening 3D Hall…' : 'Open Penthouse Hall'}
          </button>
        </form>
      </div>
    </div>
  );
}
