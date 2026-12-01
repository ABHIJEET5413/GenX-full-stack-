'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Flame, Heart, Lock, Radio, Settings, Unlock, Users, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import {
  voiceApi,
  type VoiceChatMessageDto,
  type VoiceGiftReceiptDto,
  type VoiceRoomDetailDto,
  type VoiceSeatDto,
  type VoiceSelfProfileDto,
} from '../../lib/voice-api';
import { getRoomBackgroundGradient, type VoiceExpressionId } from '../../lib/voice-catalog';
import { playVoiceChime } from './voice-ambient-audio';
import { useVoiceAudioEngine } from './voice-audio-engine';
import { VoiceGiftCanvas, type LevelUpBanner } from './voice-gift-canvas';
import { VoiceGiftDrawer } from './voice-gift-drawer';
import { VoiceMissionsModal } from './voice-missions-modal';
import { VoiceProfileCardModal } from './voice-profile-card-modal';
import { VoiceRoomChatRail } from './voice-room-chat-rail';
import { VoiceRoomDock } from './voice-room-dock';
import { VoiceRoomListenersDrawer } from './voice-room-listeners-drawer';
import { VoiceRoomSettingsModal } from './voice-room-settings-modal';
import { useVoiceRoomSocket } from './voice-room-socket';
import { VoiceSeatStage } from './voice-seat-stage';
import s from './voice-room-stage.module.css';

export function VoiceRoomStage({
  initialRoom, myUserId, myProfile, soundMuted, onProfileChange, onLeaveRoom,
}: {
  initialRoom: VoiceRoomDetailDto;
  myUserId: string;
  myProfile: VoiceSelfProfileDto;
  soundMuted: boolean;
  onProfileChange: (p: VoiceSelfProfileDto) => void;
  onLeaveRoom: () => void;
}) {
  const { addToast } = useToast();
  const [room, setRoom] = useState<VoiceRoomDetailDto>(initialRoom);
  const [messages, setMessages] = useState<VoiceChatMessageDto[]>([]);
  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [exprOpen, setExprOpen] = useState(false);
  const [expressions, setExpressions] = useState<Record<string, string>>({});
  const [activeGift, setActiveGift] = useState<VoiceGiftReceiptDto | null>(null);
  const [levelUp, setLevelUp] = useState<LevelUpBanner | null>(null);

  const [giftOpen, setGiftOpen] = useState(false);
  const [giftPreselect, setGiftPreselect] = useState<string | null>(null);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [listenersOpen, setListenersOpen] = useState(false);
  const [cardTarget, setCardTarget] = useState<{ profileId: string; seat: VoiceSeatDto | null } | null>(null);
  const [staffEmptySeat, setStaffEmptySeat] = useState<VoiceSeatDto | null>(null);
  const [masterVolume, setMasterVolume] = useState(0.9);
  const [sfuNoticeDismissed, setSfuNoticeDismissed] = useState(false);
  const [socketOnline, setSocketOnline] = useState(false);

  const lastInteractionRef = useRef<number>(Date.now());
  const giftTimerRef = useRef<number | null>(null);
  const lvlTimerRef = useRef<number | null>(null);

  const applyRoomForMe = useCallback((next: VoiceRoomDetailDto) => {
    const me = next.members.find((m) => m.profile.profileId === myProfile.profileId);
    const st = next.seats.find((seat) => seat.occupant?.profileId === myProfile.profileId);
    setRoom({
      ...next,
      myRole: me?.role ?? (next.owner.profileId === myProfile.profileId ? 'OWNER' : 'LISTENER'),
      mySeatIndex: st ? st.seatIndex : (me?.seatIndex ?? null),
      myInvitedSeatIdx: me?.invitedSeatIdx ?? null,
    });
  }, [myProfile.profileId]);

  const refreshProfile = useCallback(async () => {
    try { const me = await voiceApi.getMe(); if (me.profile) onProfileChange(me.profile); } catch { /* ignore */ }
  }, [onProfileChange]);
  const refreshRoom = useCallback(async () => {
    try { const r = await voiceApi.getRoom(room.id); applyRoomForMe(r.room); } catch { /* ignore */ }
  }, [room.id, applyRoomForMe]);
  useEffect(() => { voiceApi.listChat(room.id, 60).then((r) => setMessages(r.items)).catch(() => undefined); }, [room.id]);
  useEffect(() => {
    const bump = () => { lastInteractionRef.current = Date.now(); };
    window.addEventListener('pointerdown', bump);
    window.addEventListener('keydown', bump);
    return () => { window.removeEventListener('pointerdown', bump); window.removeEventListener('keydown', bump); };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      const visible = document.visibilityState === 'visible';
      const activeInteraction = Date.now() - lastInteractionRef.current < 90_000;
      voiceApi.heartbeat(room.id, visible, activeInteraction).then((res) => {
        if (res.coinBalance !== myProfile.coinBalance) onProfileChange({ ...myProfile, coinBalance: res.coinBalance });
        for (const rw of res.rewardsAwarded) {
          playVoiceChime('coin', soundMuted);
          addToast('success', `+${rw.coins} Free Coins · ${rw.label}`);
        }
      }).catch(() => undefined);
    }, 15_000);
    return () => window.clearInterval(id);
  }, [room.id, myProfile, onProfileChange, soundMuted, addToast]);

  const showGiftBanner = useCallback((receipt: VoiceGiftReceiptDto) => {
    setActiveGift(receipt);
    if (giftTimerRef.current) window.clearTimeout(giftTimerRef.current);
    const ms = receipt.animKind === 'ROOM_SPECTACLE' ? 5_200 : receipt.animKind === 'ROOM_CANVAS' ? 4_000 : 2_800;
    giftTimerRef.current = window.setTimeout(() => setActiveGift(null), ms);
  }, []);

  const showLevelUp = useCallback((r: { profileId: string; displayName: string; newLevel: number; levelName: string; levelEmoji: string }) => {
    playVoiceChime('levelup', soundMuted);
    setLevelUp({ id: `${r.profileId}-${r.newLevel}-${Date.now()}`, displayName: r.displayName, newLevel: r.newLevel, levelName: r.levelName, levelEmoji: r.levelEmoji });
    if (lvlTimerRef.current) window.clearTimeout(lvlTimerRef.current);
    lvlTimerRef.current = window.setTimeout(() => setLevelUp(null), 4_800);
  }, [soundMuted]);

  useVoiceRoomSocket(room.id, myUserId, {
    onConnectChange: setSocketOnline,
    onReconnect: () => { void refreshRoom(); },
    onRoomState: applyRoomForMe,
    onChat: (msg) => setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev.slice(-119), msg])),
    onChatCleared: () => setMessages([]),
    onExpression: (ev) => {
      setExpressions((prev) => ({ ...prev, [ev.profileId]: ev.emoji }));
      window.setTimeout(() => {
        setExpressions((prev) => { if (prev[ev.profileId] !== ev.emoji) return prev; const c = { ...prev }; delete c[ev.profileId]; return c; });
      }, 3_200);
    },
    onGift: (receipt, updated) => {
      showGiftBanner(receipt);
      if (updated) applyRoomForMe(updated);
      if (receipt.sender.profileId === myProfile.profileId) onProfileChange({ ...myProfile, coinBalance: receipt.senderBalanceAfter });
      if (receipt.chatMessage) setMessages((prev) => (prev.some((m) => m.id === receipt.chatMessage.id) ? prev : [...prev.slice(-119), receipt.chatMessage]));
    },
    onLevelUp: (list) => { if (list[0]) showLevelUp(list[0]); },
    onBondEvent: () => { void refreshProfile(); void refreshRoom(); },
    onKicked: (action, pid) => {
      if (pid === myProfile.profileId) {
        addToast('error', action === 'BAN' ? 'You were banned from this Voice Room.' : 'You were removed from this Voice Room.');
        onLeaveRoom();
      }
    },
    onRoomEnded: () => { addToast('info', 'This Voice Room has ended.'); onLeaveRoom(); },
  });

  const audio = useVoiceAudioEngine({
    room, myProfileId: myProfile.profileId, blockedProfileIds: myProfile.blockedProfileIds, masterVolume, onRoomUpdated: setRoom,
  });

  const mySeat = useMemo(() => room.seats.find((st) => st.occupant?.profileId === myProfile.profileId) ?? null, [room.seats, myProfile.profileId]);
  const isStaff = room.myRole === 'OWNER' || room.myRole === 'MODERATOR';
  const incomingBond = myProfile.pendingBonds.find((b) => b.direction === 'INCOMING') ?? null;

  const takeOrRequestSeat = async (seat: VoiceSeatDto) => {
    try {
      const action = mySeat ? 'SHIFT' : room.seatApprovalRequired && !isStaff && !seat.isPartnerSeat ? 'REQUEST' : 'TAKE';
      const res = await voiceApi.seatAction(room.id, { action, seatIndex: seat.seatIndex });
      setRoom(res.room);
      if (action === 'REQUEST') addToast('info', `Requested Seat #${seat.seatIndex}. Waiting for host approval.`);
      if (res.rewardAwarded) {
        playVoiceChime('coin', soundMuted);
        addToast('success', `+${res.rewardAwarded.coins} Free Coins · ${res.rewardAwarded.label}`);
        void refreshProfile();
      }
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not take seat.');
    }
  };

  const handleSelectSeat = (seat: VoiceSeatDto) => {
    if (seat.occupant) { setCardTarget({ profileId: seat.occupant.profileId, seat }); return; }
    if (isStaff && !seat.isHostSeat) { setStaffEmptySeat(seat); return; }
    void takeOrRequestSeat(seat);
  };

  const handleQuickSeatBtn = async () => {
    if (mySeat) {
      try { const res = await voiceApi.seatAction(room.id, { action: 'LEAVE' }); setRoom(res.room); }
      catch (err: unknown) { addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not leave seat.'); }
      return;
    }
    const openSeat = room.seats.find((st) => {
      if (st.occupant || st.locked || st.isHostSeat || st.isPartnerSeat) return false;
      if (st.genderRule === 'MALE' && myProfile.gender !== 'MALE') return false;
      if (st.genderRule === 'FEMALE' && myProfile.gender !== 'FEMALE') return false;
      return true;
    });
    if (!openSeat) { addToast('info', 'No eligible open seats available right now.'); return; }
    await takeOrRequestSeat(openSeat);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = chatText.trim();
    if (!body || sendingChat) return;
    setSendingChat(true);
    try {
      const res = await voiceApi.sendChat(room.id, body);
      setChatText('');
      setMessages((prev) => (prev.some((m) => m.id === res.message.id) ? prev : [...prev.slice(-119), res.message]));
      if (res.piiWarned) addToast('info', 'Personal contact details or external links were redacted for safety.');
      if (res.rewardAwarded) {
        playVoiceChime('coin', soundMuted);
        addToast('success', `+${res.rewardAwarded.coins} Free Coins · ${res.rewardAwarded.label}`);
        void refreshProfile();
      }
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not send chat message.');
    } finally { setSendingChat(false); }
  };

  const handleSendExpression = async (exprId: VoiceExpressionId) => {
    setExprOpen(false);
    try {
      const res = await voiceApi.sendExpression(room.id, exprId);
      setExpressions((prev) => ({ ...prev, [res.profileId]: res.emoji }));
      window.setTimeout(() => {
        setExpressions((prev) => { if (prev[res.profileId] !== res.emoji) return prev; const c = { ...prev }; delete c[res.profileId]; return c; });
      }, 3_200);
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Sit on a seat to send expressions.');
    }
  };

  const handleLeave = async (endForAll = false) => {
    try { await voiceApi.leaveRoom(room.id, endForAll); } catch { /* ignore */ }
    onLeaveRoom();
  };

  const visibleMessages = useMemo(
    () => messages.filter((m) => !m.senderProfileId || !myProfile.blockedProfileIds.includes(m.senderProfileId)),
    [messages, myProfile.blockedProfileIds],
  );

  return (
    <div className={s.roomShell} style={{ background: getRoomBackgroundGradient(room.background) }} data-testid="voice-room-stage" data-room-id={room.id}>
      <header className={s.topBar}>
        <div className={s.topLeft}>
          <button type="button" className={s.iconBtn} onClick={() => void handleLeave(false)} aria-label="Back to lobby" data-testid="voice-room-back-btn">
            <ArrowLeft size={16} />
          </button>
          <div style={{ minWidth: 0 }}>
            <h1 className={s.roomTitle}>{room.title}</h1>
            <div className={s.roomMetaRow}>
              <span className={`${s.metaPill} ${s.metaPillTeal}`}><Radio size={11} /> {room.roomType === 'CIRCLE' ? 'Circle 5♂/5♀' : 'Open Seats'}</span>
              <span className={`${s.metaPill} ${s.metaPillGold}`} data-testid="voice-room-popularity"><Flame size={11} /> {room.popularityScore.toLocaleString()} Pop</span>
              <span className={s.metaPill} data-testid="voice-room-listeners"><Users size={11} /> {room.listenerCount}</span>
              <span className={s.metaPill} data-testid="voice-audio-status">
                {audio.sfuStatus === 'CONNECTED' ? `SFU · ${audio.latencyMs}ms` : `Audio · ${audio.latencyMs || 1}ms`}{socketOnline ? ' · Live' : ''}
              </span>
            </div>
          </div>
        </div>
        <div className={s.topRight}>
          {isStaff && (
            <button type="button" className={s.iconBtn} onClick={() => setSettingsOpen(true)} aria-label="Room settings" data-testid="voice-room-settings-btn">
              <Settings size={16} />
            </button>
          )}
          <button type="button" className={s.leaveBtn} onClick={() => void handleLeave(false)} data-testid="voice-room-leave-btn">Leave</button>
        </div>
      </header>

      <div className={s.mainSplit}>
        <section className={s.stageColumn}>
          {audio.sfuStatus === 'LOCAL_ONLY' && !sfuNoticeDismissed && (
            <div className={s.sfuNotice} data-testid="voice-sfu-preview-notice">
              <span>LiveKit SFU not configured — running local mic preview mode.</span>
              <button type="button" onClick={() => setSfuNoticeDismissed(true)} aria-label="Dismiss notice" style={{ border: 'none', background: 'none', color: '#99f6e4', cursor: 'pointer', padding: 0 }}>
                <X size={13} />
              </button>
            </div>
          )}

          {audio.audioError && (
            <div className={s.inviteBanner} style={{ borderColor: 'rgba(248,113,113,0.55)', background: 'rgba(248,113,113,0.16)' }}>
              <span>{audio.audioError}</span>
              <button type="button" className={s.secondaryBtn} onClick={audio.clearAudioError}>Dismiss</button>
            </div>
          )}

          {room.myInvitedSeatIdx !== null && !mySeat && (
            <div className={s.inviteBanner} data-testid="voice-seat-invite-banner">
              <span>Host invited you to take <strong>Seat #{room.myInvitedSeatIdx}</strong>!</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className={s.earnCoinsBtn} onClick={() => void voiceApi.seatAction(room.id, { action: 'ACCEPT_INVITE' }).then((r) => setRoom(r.room))} data-testid="voice-accept-seat-invite">Accept</button>
                <button type="button" className={s.secondaryBtn} onClick={() => void voiceApi.seatAction(room.id, { action: 'DECLINE_INVITE' }).then((r) => setRoom(r.room))}>Decline</button>
              </div>
            </div>
          )}

          {incomingBond && (
            <div className={s.inviteBanner} data-testid="voice-incoming-bond-banner">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Heart size={15} color="#f472b6" />
                <strong>{incomingBond.partner.displayName}</strong> proposed a <strong>{incomingBond.bondType}</strong> bond!
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className={s.bondActionBtn} data-testid="voice-banner-accept-bond"
                  onClick={() => void voiceApi.respondBond(incomingBond.bondId, 'ACCEPT').then(() => {
                    playVoiceChime('bond', soundMuted);
                    addToast('success', `You and ${incomingBond.partner.displayName} are now bonded!`);
                    void refreshProfile();
                    void refreshRoom();
                  })}>Accept</button>
                <button type="button" className={s.secondaryBtn} onClick={() => void voiceApi.respondBond(incomingBond.bondId, 'DECLINE').then(() => refreshProfile())}>Decline</button>
              </div>
            </div>
          )}

          <VoiceSeatStage room={room} myGender={myProfile.gender} speakingProfileIds={audio.speakingIds} expressionsByProfile={expressions} onSelectSeat={handleSelectSeat} />
        </section>

        <VoiceRoomChatRail
          messages={visibleMessages}
          slowModeSec={room.slowModeSec}
          chatText={chatText}
          sendingChat={sendingChat}
          onChatTextChange={setChatText}
          onSendChat={(e) => void handleSendChat(e)}
          onSelectSender={(pid) => setCardTarget({ profileId: pid, seat: null })}
        />
      </div>

      <VoiceRoomDock
        room={room}
        mySeat={mySeat}
        isStaff={isStaff}
        micOn={audio.micOn}
        micBusy={audio.micBusy}
        coinBalance={myProfile.coinBalance}
        exprOpen={exprOpen}
        onQuickSeat={() => void handleQuickSeatBtn()}
        onToggleMic={() => void audio.toggleMic()}
        onToggleExpr={() => setExprOpen((v) => !v)}
        onSendExpression={(id) => void handleSendExpression(id)}
        onOpenMembers={() => setListenersOpen(true)}
        onOpenMissions={() => setMissionsOpen(true)}
        onOpenGifts={() => { setGiftPreselect(null); setGiftOpen(true); }}
      />

      {staffEmptySeat && (
        <div className={s.modalBackdrop} onClick={(e) => { if (e.target === e.currentTarget) setStaffEmptySeat(null); }}>
          <div className={s.profileModal} style={{ maxWidth: 360 }} data-testid="voice-empty-seat-modal">
            <div className={s.drawerHeader}>
              <strong>Seat #{staffEmptySeat.seatIndex} {staffEmptySeat.isPartnerSeat ? '(Partner)' : ''}</strong>
              <button type="button" className={s.iconBtn} onClick={() => setStaffEmptySeat(null)}><X size={15} /></button>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {!staffEmptySeat.locked && (
                <button type="button" className={s.earnCoinsBtn} data-testid="voice-staff-take-empty-seat"
                  onClick={() => { const st = staffEmptySeat; setStaffEmptySeat(null); void takeOrRequestSeat(st); }}>
                  {mySeat ? 'Move Here' : 'Sit Here'}
                </button>
              )}
              <button type="button" className={s.secondaryBtn} data-testid="voice-staff-toggle-lock-seat"
                onClick={() => void voiceApi.seatAction(room.id, { action: staffEmptySeat.locked ? 'UNLOCK' : 'LOCK', seatIndex: staffEmptySeat.seatIndex }).then((r) => { setRoom(r.room); setStaffEmptySeat(null); })}>
                {staffEmptySeat.locked ? <Unlock size={14} /> : <Lock size={14} />}
                {staffEmptySeat.locked ? 'Unlock Seat' : 'Lock Seat'}
              </button>
            </div>
          </div>
        </div>
      )}

      <VoiceGiftCanvas activeGift={activeGift} levelUp={levelUp} />

      <VoiceGiftDrawer
        open={giftOpen} room={room} myProfileId={myProfile.profileId} coinBalance={myProfile.coinBalance} preselectedProfileId={giftPreselect} soundMuted={soundMuted}
        onGiftSent={(receipt, updated) => {
          setRoom(updated);
          onProfileChange({ ...myProfile, coinBalance: receipt.senderBalanceAfter });
          showGiftBanner(receipt);
          const leveled = receipt.recipients.find((r) => r.leveledUp);
          if (leveled) showLevelUp(leveled);
          setGiftOpen(false);
        }}
        onOpenMissions={() => setMissionsOpen(true)}
        onClose={() => setGiftOpen(false)}
      />

      <VoiceProfileCardModal
        profileId={cardTarget?.profileId ?? null} seat={cardTarget?.seat ?? null} room={room} myProfile={myProfile}
        isLocallyMuted={Boolean(cardTarget && audio.localMutedIds.includes(cardTarget.profileId))} soundMuted={soundMuted}
        onToggleLocalMute={audio.toggleLocalMute} onOpenGiftFor={(pid) => { setGiftPreselect(pid); setGiftOpen(true); }}
        onRoomUpdated={setRoom} onProfileUpdated={() => { void refreshProfile(); void refreshRoom(); }} onClose={() => setCardTarget(null)}
      />

      <VoiceRoomSettingsModal open={settingsOpen} room={room} onRoomUpdated={setRoom} onEndRoom={() => void handleLeave(true)} onClose={() => setSettingsOpen(false)} />
      <VoiceRoomListenersDrawer open={listenersOpen} room={room} masterVolume={masterVolume} onVolumeChange={setMasterVolume}
        onSelectProfile={(pid) => setCardTarget({ profileId: pid, seat: room.seats.find((st) => st.occupant?.profileId === pid) ?? null })}
        onRoomUpdated={setRoom} onClose={() => setListenersOpen(false)} />
      <VoiceMissionsModal open={missionsOpen} soundMuted={soundMuted} onBalanceChange={(bal) => onProfileChange({ ...myProfile, coinBalance: bal })} onClose={() => setMissionsOpen(false)} />
    </div>
  );
}
