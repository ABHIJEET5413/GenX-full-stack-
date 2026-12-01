'use client';

import { useEffect, useState } from 'react';
import {
  Ban, Flag, Gift, Heart, Lock, MicOff, Shield, Sparkles, UserCheck, UserMinus, UserPlus, Volume2, VolumeX, X,
} from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import {
  voiceApi,
  type VoicePublicProfileDto,
  type VoiceRoomDetailDto,
  type VoiceSeatDto,
  type VoiceSelfProfileDto,
} from '../../lib/voice-api';
import { VoiceGiftArtwork } from './engine/voice-gift-art';
import { playVoiceChime } from './voice-ambient-audio';
import s from './voice-room-stage.module.css';
import sol from './voice-solaris.module.css';

export function VoiceProfileCardModal({
  profileId, seat, room, myProfile, isLocallyMuted, soundMuted,
  onToggleLocalMute, onOpenGiftFor, onRoomUpdated, onProfileUpdated, onClose,
}: {
  profileId: string | null;
  seat: VoiceSeatDto | null;
  room: VoiceRoomDetailDto;
  myProfile: VoiceSelfProfileDto;
  isLocallyMuted: boolean;
  soundMuted: boolean;
  onToggleLocalMute: (profileId: string) => void;
  onOpenGiftFor: (profileId: string) => void;
  onRoomUpdated: (room: VoiceRoomDetailDto) => void;
  onProfileUpdated: () => void;
  onClose: () => void;
}) {
  const { addToast } = useToast();
  const [profile, setProfile] = useState<VoicePublicProfileDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportCat, setReportCat] = useState('HARASSMENT');
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    if (!profileId) { setProfile(null); setReportOpen(false); return; }
    let cancelled = false;
    setLoading(true);
    voiceApi
      .getPublicProfile(profileId)
      .then((res) => { if (!cancelled) setProfile(res.profile); })
      .catch(() => { if (!cancelled) setProfile(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [profileId]);

  if (!profileId) return null;

  const isMe = profileId === myProfile.profileId;
  const isStaff = room.myRole === 'OWNER' || room.myRole === 'MODERATOR';
  const targetMember = room.members.find((m) => m.profile.profileId === profileId) ?? null;
  const targetIsOwner = targetMember?.role === 'OWNER';
  const targetIsMod = targetMember?.role === 'MODERATOR';
  const existingBond =
    myProfile.bonds.find((b) => b.partner.profileId === profileId) ??
    myProfile.pendingBonds.find((b) => b.partner.profileId === profileId) ??
    null;
  const isBlocked = myProfile.blockedProfileIds.includes(profileId);
  const isFollowed = myProfile.followingProfileIds.includes(profileId);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); }
    catch (err: unknown) { addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Action failed.'); }
    finally { setBusy(false); }
  };

  return (
    <div className={sol.modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={sol.modalSheet} style={{ width: 'min(480px, 100%)' }} role="dialog" aria-modal="true" aria-label="Voice Profile Card" data-testid="voice-profile-card">
        <div className={s.drawerHeader}>
          <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#e5b869', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
            Solaris Voice Identity
          </span>
          <button type="button" className={sol.ghostBtn} style={{ height: 32, padding: '0 10px' }} onClick={onClose} aria-label="Close profile card"><X size={15} /></button>
        </div>

        {loading || !profile ? (
          <div style={{ padding: 28, textAlign: 'center', color: '#94a3b8' }}>Loading voice profile...</div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div className={s.cardAvatar}>
                {profile.avatarUrl ? <img src={profile.avatarUrl} alt={profile.displayName} /> : profile.displayName.slice(0, 1).toUpperCase()}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '1.08rem', color: '#f8fafc' }}>{profile.displayName}</strong>
                  <span className={s.levelPill} style={{ borderColor: `${profile.levelAccent}66` }}>
                    {profile.levelEmoji} Lv.{profile.level} {profile.levelName}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 2 }}>
                  @{profile.voiceHandle} · {profile.gender.replace(/_/g, ' ')}
                </div>
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#fde68a', fontWeight: 700 }}>
                    <span>Popularity {profile.popularity.toLocaleString()}</span>
                    <span>{profile.nextLevelPopularity ? `Next: ${profile.nextLevelPopularity.toLocaleString()}` : 'MAX LEVEL'}</span>
                  </div>
                  <div className={s.popBarTrack}><div className={s.popBarFill} style={{ width: `${profile.progressPct}%` }} /></div>
                </div>
              </div>
            </div>

            {profile.bio && <p style={{ margin: 0, fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.5 }}>{profile.bio}</p>}

            {profile.partner && (
              <div className={s.bondBanner}>
                <Heart size={14} color="#f472b6" />
                <span>
                  {profile.partner.bondType === 'PARTNER' ? 'Partner' : 'Bestie'} with{' '}
                  <strong>{profile.partner.partner.displayName}</strong> · {profile.partner.bondTierEmoji} {profile.partner.bondTierName} (T{profile.partner.bondTier})
                </span>
              </div>
            )}

            {profile.recentGiftsReceived && profile.recentGiftsReceived.length > 0 && (
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#e5b869', marginBottom: 6 }}>Recent 3D Gifts Received</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {profile.recentGiftsReceived.slice(0, 5).map((g) => (
                    <span key={g.giftId} className={s.miniGiftPill} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <VoiceGiftArtwork giftId={g.giftId} size={18} /> {g.giftName} ×{g.count}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {!isMe && (
              <div className={s.cardActionGrid}>
                <button type="button" className={sol.goldBtn} style={{ justifyContent: 'center' }} onClick={() => { onClose(); onOpenGiftFor(profile.profileId); }} data-testid="voice-card-gift-btn">
                  <Gift size={14} /> Send 3D Gift
                </button>

                {!existingBond && (
                  <>
                    <button
                      type="button" className={s.bondActionBtn} disabled={busy} data-testid="voice-propose-partner-btn"
                      onClick={() => void run(async () => {
                        await voiceApi.proposeBond(profile.profileId, 'PARTNER', room.id);
                        playVoiceChime('bond', soundMuted);
                        addToast('success', `Partner bond proposed to ${profile.displayName}!`);
                        onProfileUpdated();
                      })}
                    >
                      <Heart size={14} /> Propose Partner
                    </button>
                    <button
                      type="button" className={s.secondaryBtn} disabled={busy} data-testid="voice-propose-bestie-btn"
                      onClick={() => void run(async () => {
                        await voiceApi.proposeBond(profile.profileId, 'BESTIE', room.id);
                        addToast('success', `Bestie bond proposed to ${profile.displayName}!`);
                        onProfileUpdated();
                      })}
                    >
                      <Sparkles size={14} /> Propose Bestie
                    </button>
                  </>
                )}

                {existingBond?.status === 'PENDING' && existingBond.direction === 'INCOMING' && (
                  <button
                    type="button" className={s.bondActionBtn} disabled={busy} data-testid="voice-accept-bond-btn"
                    onClick={() => void run(async () => {
                      await voiceApi.respondBond(existingBond.bondId, 'ACCEPT');
                      playVoiceChime('bond', soundMuted);
                      addToast('success', `Bond accepted with ${profile.displayName}!`);
                      onProfileUpdated();
                    })}
                  >
                    <Heart size={14} /> Accept {existingBond.bondType}
                  </button>
                )}

                {existingBond?.status === 'ACTIVE' && (
                  <button
                    type="button" className={s.secondaryBtn} disabled={busy} data-testid="voice-unbind-bond-btn"
                    onClick={() => void run(async () => {
                      await voiceApi.respondBond(existingBond.bondId, 'UNBIND');
                      addToast('info', 'Bond unbound.');
                      onProfileUpdated();
                    })}
                  >
                    Unbind {existingBond.bondType}
                  </button>
                )}

                <button
                  type="button" className={s.secondaryBtn} disabled={busy}
                  onClick={() => void run(async () => { await voiceApi.setFollowHost(profile.profileId, !isFollowed); onProfileUpdated(); })}
                >
                  {isFollowed ? <UserCheck size={14} /> : <UserPlus size={14} />} {isFollowed ? 'Following' : 'Follow'}
                </button>

                <button type="button" className={s.secondaryBtn} onClick={() => onToggleLocalMute(profile.profileId)} data-testid="voice-local-mute-btn">
                  {isLocallyMuted ? <Volume2 size={14} /> : <VolumeX size={14} />} {isLocallyMuted ? 'Unmute for Me' : 'Mute for Me'}
                </button>

                <button
                  type="button" className={s.secondaryBtn} disabled={busy} data-testid="voice-block-btn"
                  onClick={() => void run(async () => {
                    await voiceApi.setBlock(profile.profileId, !isBlocked);
                    addToast('info', isBlocked ? 'User unblocked.' : 'User blocked in Voice Rooms.');
                    onProfileUpdated();
                  })}
                >
                  <Ban size={14} /> {isBlocked ? 'Unblock' : 'Block'}
                </button>

                <button type="button" className={s.secondaryBtn} onClick={() => setReportOpen((v) => !v)} data-testid="voice-report-toggle-btn">
                  <Flag size={14} /> Report
                </button>
              </div>
            )}

            {reportOpen && !isMe && (
              <div className={s.reportBox} data-testid="voice-report-form">
                <select className={s.smallSelect} value={reportCat} onChange={(e) => setReportCat(e.target.value)}>
                  <option value="HARASSMENT">Harassment or Abuse</option>
                  <option value="SEXUAL_OR_EXPLICIT">Sexual or Explicit Content</option>
                  <option value="UNDERAGE">Suspected Under-18 User</option>
                  <option value="SCAM_OR_SPAM">Scam, Links, or Spam</option>
                  <option value="HATE_SPEECH">Hate Speech</option>
                </select>
                <input className={s.smallInput} placeholder="Describe what happened..." value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} data-testid="voice-report-details" />
                <button
                  type="button" className={s.dangerBtn} disabled={busy || reportDetails.trim().length < 4} data-testid="voice-report-submit-btn"
                  onClick={() => void run(async () => {
                    await voiceApi.createReport({ targetType: 'VOICE_PROFILE', targetId: profile.profileId, roomId: room.id, category: reportCat, details: reportDetails.trim() });
                    addToast('success', 'Safety report submitted. Thank you.');
                    setReportOpen(false);
                    setReportDetails('');
                  })}
                >
                  Submit Report
                </button>
              </div>
            )}

            {isStaff && !isMe && !targetIsOwner && (
              <div className={s.staffBox} data-testid="voice-staff-actions">
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fca5a5', textTransform: 'uppercase' }}>Host / Moderator Powers</div>
                <div className={s.cardActionGrid}>
                  {seat && (
                    <>
                      <button type="button" className={s.secondaryBtn} disabled={busy} data-testid="voice-mod-mute-seat"
                        onClick={() => void run(async () => { const res = await voiceApi.seatAction(room.id, { action: seat.mutedByHost ? 'UNMUTE_SEAT' : 'MUTE_SEAT', seatIndex: seat.seatIndex }); onRoomUpdated(res.room); })}>
                        <MicOff size={14} /> {seat.mutedByHost ? 'Unmute Seat' : 'Mute Seat'}
                      </button>
                      <button type="button" className={s.secondaryBtn} disabled={busy} data-testid="voice-mod-remove-seat"
                        onClick={() => void run(async () => { const res = await voiceApi.seatAction(room.id, { action: 'REMOVE_FROM_SEAT', seatIndex: seat.seatIndex }); onRoomUpdated(res.room); onClose(); })}>
                        <UserMinus size={14} /> Remove from Seat
                      </button>
                      <button type="button" className={s.secondaryBtn} disabled={busy} data-testid="voice-mod-lock-seat"
                        onClick={() => void run(async () => { const res = await voiceApi.seatAction(room.id, { action: seat.locked ? 'UNLOCK' : 'LOCK', seatIndex: seat.seatIndex }); onRoomUpdated(res.room); })}>
                        <Lock size={14} /> {seat.locked ? 'Unlock Seat' : 'Lock Seat'}
                      </button>
                    </>
                  )}
                  {room.myRole === 'OWNER' && (
                    <button type="button" className={s.secondaryBtn} disabled={busy} data-testid="voice-mod-promote"
                      onClick={() => void run(async () => { const res = await voiceApi.moderateRoom(room.id, { action: targetIsMod ? 'DEMOTE_MOD' : 'PROMOTE_MOD', targetProfileId: profile.profileId }); onRoomUpdated(res.room); })}>
                      <Shield size={14} /> {targetIsMod ? 'Demote Mod' : 'Promote Mod'}
                    </button>
                  )}
                  <button type="button" className={s.dangerBtn} disabled={busy} data-testid="voice-mod-kick"
                    onClick={() => void run(async () => { const res = await voiceApi.moderateRoom(room.id, { action: 'KICK', targetProfileId: profile.profileId }); onRoomUpdated(res.room); onClose(); })}>
                    Kick
                  </button>
                  <button type="button" className={s.dangerBtn} disabled={busy} data-testid="voice-mod-ban"
                    onClick={() => void run(async () => { const res = await voiceApi.moderateRoom(room.id, { action: 'BAN', targetProfileId: profile.profileId }); onRoomUpdated(res.room); onClose(); })}>
                    Ban from Room
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
