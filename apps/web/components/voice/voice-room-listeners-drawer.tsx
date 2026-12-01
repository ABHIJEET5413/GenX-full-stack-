'use client';

import { useState } from 'react';
import { Check, Hand, UserPlus, Users, Volume2, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { voiceApi, type VoiceRoomDetailDto } from '../../lib/voice-api';
import s from './voice-room-stage.module.css';

export function VoiceRoomListenersDrawer({
  open,
  room,
  masterVolume,
  onVolumeChange,
  onSelectProfile,
  onRoomUpdated,
  onClose,
}: {
  open: boolean;
  room: VoiceRoomDetailDto;
  masterVolume: number;
  onVolumeChange: (v: number) => void;
  onSelectProfile: (profileId: string) => void;
  onRoomUpdated: (r: VoiceRoomDetailDto) => void;
  onClose: () => void;
}) {
  const { addToast } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!open) return null;

  const isStaff = room.myRole === 'OWNER' || room.myRole === 'MODERATOR';
  const seated = room.members.filter((m) => m.seatIndex !== null);
  const audience = room.members.filter((m) => m.seatIndex === null);
  const firstOpenSeat = room.seats.find((st) => !st.occupant && !st.locked && !st.isHostSeat && !st.isPartnerSeat);

  const act = async (
    key: string,
    input: { action: 'APPROVE_REQUEST' | 'DECLINE_REQUEST' | 'INVITE'; seatIndex?: number; targetProfileId?: string },
  ) => {
    setBusyId(key);
    try {
      const res = await voiceApi.seatAction(room.id, input);
      onRoomUpdated(res.room);
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Seat action failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className={s.drawerBackdrop} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={s.drawerSheet} role="dialog" aria-modal="true" aria-label="Room Members" data-testid="voice-listeners-drawer">
        <div className={s.drawerHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={17} color="#2dd4bf" />
            <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 900, color: '#f8fafc' }}>
              In This Room ({room.members.length})
            </h2>
          </div>
          <button type="button" className={s.iconBtn} onClick={onClose} aria-label="Close member list"><X size={16} /></button>
        </div>

        {/* Master Room Volume */}
        <div className={s.volumeBar}>
          <Volume2 size={15} color="#2dd4bf" />
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1' }}>Room Voice Volume</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(masterVolume * 100)}
            onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
            style={{ flex: 1, accentColor: '#2dd4bf' }}
            aria-label="Room voice volume"
          />
          <span style={{ fontSize: '0.74rem', color: '#fde68a', fontWeight: 800, minWidth: 34, textAlign: 'right' }}>
            {Math.round(masterVolume * 100)}%
          </span>
        </div>

        {/* Pending Seat Requests */}
        {isStaff && room.seatRequests.length > 0 && (
          <div className={s.memberSection} data-testid="voice-seat-requests-list">
            <div className={s.memberSectionTitle}>
              <Hand size={13} color="#fbbf24" /> Seat Requests ({room.seatRequests.length})
            </div>
            {room.seatRequests.map((req) => (
              <div key={req.profile.profileId} className={s.memberRow}>
                <button type="button" className={s.memberIdentityBtn} onClick={() => { onClose(); onSelectProfile(req.profile.profileId); }}>
                  <span className={s.memberAvatar}>
                    {req.profile.avatarUrl ? <img src={req.profile.avatarUrl} alt="" /> : req.profile.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#f8fafc' }}>
                      {req.profile.displayName} <span style={{ fontSize: '0.72rem', color: '#fde68a' }}>{req.profile.levelEmoji} Lv.{req.profile.level}</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Requested Seat #{req.seatIndex}</div>
                  </div>
                </button>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className={s.earnCoinsBtn}
                    disabled={busyId === req.profile.profileId}
                    onClick={() => void act(req.profile.profileId, { action: 'APPROVE_REQUEST', targetProfileId: req.profile.profileId, seatIndex: req.seatIndex })}
                    data-testid={`voice-approve-req-${req.profile.voiceHandle}`}
                  >
                    <Check size={13} /> Approve
                  </button>
                  <button
                    type="button"
                    className={s.secondaryBtn}
                    disabled={busyId === req.profile.profileId}
                    onClick={() => void act(req.profile.profileId, { action: 'DECLINE_REQUEST', targetProfileId: req.profile.profileId })}
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Seated */}
        <div className={s.memberSection}>
          <div className={s.memberSectionTitle}>On Seats ({seated.length})</div>
          {seated.map((m) => (
            <div key={m.profile.profileId} className={s.memberRow}>
              <button type="button" className={s.memberIdentityBtn} onClick={() => { onClose(); onSelectProfile(m.profile.profileId); }}>
                <span className={s.memberAvatar}>
                  {m.profile.avatarUrl ? <img src={m.profile.avatarUrl} alt="" /> : m.profile.displayName.slice(0, 1).toUpperCase()}
                </span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#f8fafc' }}>
                    {m.profile.displayName} <span style={{ fontSize: '0.72rem', color: '#fde68a' }}>{m.profile.levelEmoji} Lv.{m.profile.level}</span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                    @{m.profile.voiceHandle} · {m.role === 'OWNER' ? 'Host' : m.role === 'MODERATOR' ? 'Moderator' : `Seat #${m.seatIndex}`}
                  </div>
                </div>
              </button>
            </div>
          ))}
        </div>

        {/* Audience */}
        <div className={s.memberSection}>
          <div className={s.memberSectionTitle}>Listeners ({audience.length})</div>
          {audience.length === 0 ? (
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', padding: '6px 0' }}>Everyone in the room is currently seated.</div>
          ) : (
            audience.map((m) => (
              <div key={m.profile.profileId} className={s.memberRow}>
                <button type="button" className={s.memberIdentityBtn} onClick={() => { onClose(); onSelectProfile(m.profile.profileId); }}>
                  <span className={s.memberAvatar}>
                    {m.profile.avatarUrl ? <img src={m.profile.avatarUrl} alt="" /> : m.profile.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#f8fafc' }}>
                      {m.profile.displayName} <span style={{ fontSize: '0.72rem', color: '#fde68a' }}>{m.profile.levelEmoji} Lv.{m.profile.level}</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>@{m.profile.voiceHandle} · Listener</div>
                  </div>
                </button>
                {isStaff && firstOpenSeat && (
                  <button
                    type="button"
                    className={s.secondaryBtn}
                    disabled={busyId === m.profile.profileId}
                    onClick={() => void act(m.profile.profileId, { action: 'INVITE', targetProfileId: m.profile.profileId, seatIndex: firstOpenSeat.seatIndex })}
                    data-testid={`voice-invite-seat-${m.profile.voiceHandle}`}
                  >
                    <UserPlus size={13} /> Invite
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
