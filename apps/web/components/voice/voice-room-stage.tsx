'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from '@genx/ui-kit';
import {
  voiceApi, type VoiceChatMessageDto, type VoiceGiftReceiptDto,
  type VoiceRoomDetailDto, type VoiceSeatDto, type VoiceSelfProfileDto,
} from '../../lib/voice-api';
import { VOICE_GIFT_CATALOG } from '../../lib/voice-catalog';
import type { ProximityPrompt } from './engine/voice-3d-controller';
import { Voice3DRoomScene, type ProjectedAvatarHud } from './engine/voice-3d-scene';
import { normalizeClientAvatarConfig, type AvatarEmoteId, type GraphicsQuality } from './engine/voice-3d-types';
import { useVoiceAudioEngine } from './voice-audio-engine';
import { VoiceGiftDrawer } from './voice-gift-drawer';
import { VoiceMissionsModal } from './voice-missions-modal';
import { VoiceProfileCardModal } from './voice-profile-card-modal';
import { useVoiceRoom3DEffects, VoiceRoom3DBottomDock, VoiceRoom3DTopHud } from './voice-room-3d-hud';
import { VoiceRoom3DOverlays, type AvatarBubbleItem, type LevelUpNotice } from './voice-room-3d-overlays';
import { VoiceRoomListenersDrawer } from './voice-room-listeners-drawer';
import { VoiceRoomGameOverlay } from './voice-room-game-overlay';
import { VoiceRoomSettingsModal } from './voice-room-settings-modal';
import { useVoiceRoomSocket } from './voice-room-socket';
import sol from './voice-solaris.module.css';

export function VoiceRoomStage({
  initialRoom, myUserId, myProfile, graphicsQuality, onGraphicsQualityChange,
  soundMuted, onToggleSoundMuted, onProfileChange, onLeaveRoom,
}: {
  initialRoom: VoiceRoomDetailDto; myUserId: string; myProfile: VoiceSelfProfileDto;
  graphicsQuality: GraphicsQuality; onGraphicsQualityChange: (q: GraphicsQuality) => void;
  soundMuted: boolean; onToggleSoundMuted: () => void;
  onProfileChange: (p: VoiceSelfProfileDto) => void; onLeaveRoom: () => void;
}) {
  const { addToast } = useToast();
  const [room, setRoom] = useState<VoiceRoomDetailDto>(initialRoom);
  const [messages, setMessages] = useState<VoiceChatMessageDto[]>([]);
  const [bubbles, setBubbles] = useState<Record<string, AvatarBubbleItem>>({});
  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [chatOpen, setChatOpen] = useState(true);
  const [emotesOpen, setEmotesOpen] = useState(false);
  const [activeGift, setActiveGift] = useState<VoiceGiftReceiptDto | null>(null);
  const [levelUp, setLevelUp] = useState<LevelUpNotice | null>(null);
  const [entryPhase, setEntryPhase] = useState<'APPROACH' | 'DOORS_OPEN' | 'ENTER' | 'PLAYING'>('APPROACH');
  const [prompt, setPrompt] = useState<ProximityPrompt>(null);
  const [projectedHud, setProjectedHud] = useState<ProjectedAvatarHud[]>([]);

  const [giftOpen, setGiftOpen] = useState(false);
  const [giftPreselect, setGiftPreselect] = useState<string | null>(null);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [listenersOpen, setListenersOpen] = useState(false);
  const [cardTarget, setCardTarget] = useState<{ profileId: string; seat: VoiceSeatDto | null } | null>(null);
  const [masterVolume, setMasterVolume] = useState(0.9);
  const [socketOnline, setSocketOnline] = useState(false);
  const [sceneReady, setSceneReady] = useState(0);

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<Voice3DRoomScene | null>(null);
  const skipWantedRef = useRef(false);
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const lastInteractionRef = useRef(Date.now());
  const giftTimerRef = useRef<number | null>(null);
  const lvlTimerRef = useRef<number | null>(null);
  const roomRef = useRef(room);
  roomRef.current = room;
  const promptRef = useRef(prompt);
  promptRef.current = prompt;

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

  const pushBubble = useCallback((profileId: string, body: string) => {
    setBubbles((prev) => ({ ...prev, [profileId]: { profileId, body, expiresAt: Date.now() + 6500 } }));
    sceneRef.current?.sound.playBubblePop();
  }, []);

  const showGiftBanner = useCallback((receipt: VoiceGiftReceiptDto) => {
    setActiveGift(receipt);
    const spec = VOICE_GIFT_CATALOG.find((g) => g.id === receipt.giftId);
    sceneRef.current?.play3DGift({
      giftId: receipt.giftId,
      tier: spec?.tier ?? 'STARTER',
      accent: receipt.accent || '#e5b869',
      senderProfileId: receipt.sender.profileId,
      recipientProfileIds: receipt.recipients.map((r) => r.profileId),
    });
    if (giftTimerRef.current) window.clearTimeout(giftTimerRef.current);
    const ms = receipt.animKind === 'ROOM_SPECTACLE' ? 5_600 : receipt.animKind === 'ROOM_CANVAS' ? 4_000 : 2_800;
    giftTimerRef.current = window.setTimeout(() => setActiveGift(null), ms);
  }, []);

  const showLevelUp = useCallback((r: { profileId: string; displayName: string; newLevel: number; levelName: string }) => {
    setLevelUp({ id: `${r.profileId}-${r.newLevel}-${Date.now()}`, displayName: r.displayName, newLevel: r.newLevel, levelName: r.levelName });
    if (lvlTimerRef.current) window.clearTimeout(lvlTimerRef.current);
    lvlTimerRef.current = window.setTimeout(() => setLevelUp(null), 4_800);
  }, []);

  const { emitAvatarMove, emitAvatarEmote } = useVoiceRoomSocket(room.id, myUserId, {
    onConnectChange: setSocketOnline,
    onReconnect: () => { void refreshRoom(); },
    onRoomState: applyRoomForMe,
    onChat: (msg) => {
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev.slice(-119), msg]));
      if (msg.kind === 'TEXT' && msg.senderProfileId) pushBubble(msg.senderProfileId, msg.body);
    },
    onChatCleared: () => setMessages([]),
    onExpression: () => undefined,
    onAvatarMove: (pose) => sceneRef.current?.applyRemotePose(pose),
    onAvatarEmote: (ev) => sceneRef.current?.triggerEmote(ev.profileId, ev.emote),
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
        addToast('error', action === 'BAN' ? 'You were banned from this hall.' : 'You were removed from this hall.');
        onLeaveRoom();
      }
    },
    onRoomEnded: () => { addToast('info', 'This temporary hall has closed.'); onLeaveRoom(); },
  });

  const audio = useVoiceAudioEngine({
    room, myProfileId: myProfile.profileId, blockedProfileIds: myProfile.blockedProfileIds, masterVolume, onRoomUpdated: applyRoomForMe,
  });

  const sitOnSeat = useCallback(async (seatIndex: number) => {
    const cur = roomRef.current;
    try {
      const action = cur.mySeatIndex !== null ? 'SHIFT' : 'TAKE';
      const res = await voiceApi.seatAction(cur.id, { action, seatIndex });
      applyRoomForMe(res.room);
      if (res.rewardAwarded) {
        addToast('success', `+${res.rewardAwarded.coins} Free Coins · ${res.rewardAwarded.label}`);
        void refreshProfile();
      }
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not sit on this sofa.');
    }
  }, [applyRoomForMe, addToast, refreshProfile]);

  const standUp = useCallback(async () => {
    try {
      const res = await voiceApi.seatAction(roomRef.current.id, { action: 'LEAVE' });
      applyRoomForMe(res.room);
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not stand up.');
    }
  }, [applyRoomForMe, addToast]);

  const activatePrompt = useCallback(() => {
    const pr = promptRef.current;
    if (!pr) return;
    if (pr.kind === 'SIT') void sitOnSeat(pr.seatIndex);
    else if (pr.kind === 'STAND') void standUp();
  }, [sitOnSeat, standUp]);

  // Mount Three.js WebGL2 Solaris Penthouse Scene on next animation frame so stage DOM paints instantly
  useEffect(() => {
    const el = canvasHostRef.current;
    if (!el) return;
    let engine: Voice3DRoomScene | null = null;
    const raf = window.requestAnimationFrame(() => {
      engine = new Voice3DRoomScene(el, myProfile.profileId, graphicsQuality, {
        onEntryProgress: (phase) => setEntryPhase(phase),
        onPromptChange: (pr) => setPrompt(pr),
        onProjectedHud: (items) => setProjectedHud(items),
        onLocalPose: (pose) => emitAvatarMove(pose),
        onClickAvatar: (pid) => setCardTarget({ profileId: pid, seat: roomRef.current.seats.find((s) => s.occupant?.profileId === pid) ?? null }),
        onClickSeat: (seatIdx) => {
          const seat = roomRef.current.seats.find((s) => s.seatIndex === seatIdx);
          if (seat?.occupant) { setCardTarget({ profileId: seat.occupant.profileId, seat }); return; }
          if (roomRef.current.mySeatIndex === seatIdx) void standUp();
          else void sitOnSeat(seatIdx);
        },
      });
      engine.sound.setMuted(soundMuted);
      sceneRef.current = engine;
      if (skipWantedRef.current) engine.skipEntryCinematic();
      setSceneReady((v) => v + 1);
    });
    const entryGuard = window.setTimeout(() => { skipWantedRef.current = true; setEntryPhase('PLAYING'); sceneRef.current?.skipEntryCinematic(); }, 6_000);
    return () => {
      window.clearTimeout(entryGuard);
      window.cancelAnimationFrame(raf);
      engine?.dispose();
      sceneRef.current = null;
    };
  }, [myProfile.profileId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { sceneRef.current?.setGraphicsQuality(graphicsQuality); }, [graphicsQuality]);
  useEffect(() => { sceneRef.current?.sound.setMuted(soundMuted); }, [soundMuted]);

  // Push live room members, seats & speaking flags to 3D scene
  useEffect(() => {
    const bondedIds = new Set<string>();
    for (const pair of room.activeBondPairs) { bondedIds.add(pair.profileAId); bondedIds.add(pair.profileBId); }
    const seatByProfile = new Map<string, VoiceSeatDto>();
    for (const st of room.seats) if (st.occupant) seatByProfile.set(st.occupant.profileId, st);

    sceneRef.current?.syncRoomState({
      backgroundId: room.background,
      companionEnabled: room.partnerSeatEnabled,
      leaderName: room.owner.displayName,
      isLeader: room.myRole === 'OWNER',
      mySeatIndex: room.mySeatIndex,
      myMicOn: audio.micOn,
      mySpeaking: audio.speakingIds.includes(myProfile.profileId),
      members: room.members.map((m) => {
        const seat = seatByProfile.get(m.profile.profileId);
        return {
          profileId: m.profile.profileId,
          displayName: m.profile.displayName,
          level: m.profile.level,
          levelEmoji: m.profile.levelEmoji,
          role: m.role,
          seatIndex: seat ? seat.seatIndex : null,
          micOn: m.profile.profileId === myProfile.profileId ? audio.micOn : Boolean(seat?.micOn),
          speaking: audio.speakingIds.includes(m.profile.profileId),
          hasPartnerBond: bondedIds.has(m.profile.profileId),
          avatarConfig: normalizeClientAvatarConfig(m.profile.avatarConfig, m.profile.gender),
        };
      }),
      seats: room.seats.map((st) => ({
        seatIndex: st.seatIndex,
        occupantProfileId: st.occupant?.profileId ?? null,
        occupantName: st.occupant?.displayName ?? null,
        locked: st.locked,
      })),
      gameState: room.gameState,
    });
  }, [room, audio.micOn, audio.speakingIds, myProfile.profileId, sceneReady]);

  // Load chat, heartbeat rewards, bubble expiry & PC hotkeys ([E]/[M]/[G]/[Enter]/[1-5])
  useEffect(() => { voiceApi.listChat(room.id, 60).then((r) => setMessages(r.items)).catch(() => undefined); }, [room.id]);
  const triggerMyEmote = useCallback((id: AvatarEmoteId) => {
    setEmotesOpen(false);
    sceneRef.current?.triggerEmote(myProfile.profileId, id);
    emitAvatarEmote(id);
  }, [myProfile.profileId, emitAvatarEmote]);

  useVoiceRoom3DEffects({
    roomId: room.id,
    myProfile,
    onProfileChange,
    addToast,
    lastInteractionRef,
    setBubbles,
    onActivatePrompt: activatePrompt,
    onToggleMic: () => void audio.toggleMic(),
    onToggleGifts: () => { setGiftPreselect(null); setGiftOpen((v) => !v); },
    onFocusChat: () => { setChatOpen(true); window.setTimeout(() => chatInputRef.current?.focus(), 30); },
    onEmote: triggerMyEmote,
  });

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = chatText.trim();
    if (!body || sendingChat) return;
    setSendingChat(true);
    try {
      const res = await voiceApi.sendChat(room.id, body);
      setChatText('');
      setMessages((prev) => (prev.some((m) => m.id === res.message.id) ? prev : [...prev.slice(-119), res.message]));
      pushBubble(myProfile.profileId, res.message.body);
      if (res.piiWarned) addToast('info', 'Personal contact details or external links were redacted for safety.');
      if (res.rewardAwarded) { addToast('success', `+${res.rewardAwarded.coins} Free Coins · ${res.rewardAwarded.label}`); void refreshProfile(); }
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not send message.');
    } finally { setSendingChat(false); }
  };

  const handleLeave = async (endForAll = false) => {
    try { await voiceApi.leaveRoom(room.id, endForAll); } catch { /* ignore */ }
    onLeaveRoom();
  };

  const isStaff = room.myRole === 'OWNER' || room.myRole === 'MODERATOR';
  const incomingBond = myProfile.pendingBonds.find((b) => b.direction === 'INCOMING') ?? null;
  const visibleMessages = useMemo(
    () => messages.filter((m) => !m.senderProfileId || !myProfile.blockedProfileIds.includes(m.senderProfileId)),
    [messages, myProfile.blockedProfileIds],
  );

  return (
    <div className={sol.stageViewport} data-testid="voice-room-stage" data-room-id={room.id}>
      <div ref={canvasHostRef} className={sol.canvasMount} data-testid="voice-3d-canvas" />

      <VoiceRoom3DTopHud
        room={room}
        sfuStatus={audio.sfuStatus}
        latencyMs={audio.latencyMs}
        socketOnline={socketOnline}
        graphicsQuality={graphicsQuality}
        onGraphicsQualityChange={onGraphicsQualityChange}
        soundMuted={soundMuted}
        onToggleSoundMuted={onToggleSoundMuted}
        isStaff={isStaff}
        onOpenMembers={() => setListenersOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onLeave={() => void handleLeave(false)}
        incomingBond={incomingBond}
        onAcceptBond={(bondId) => void voiceApi.respondBond(bondId, 'ACCEPT').then(() => { addToast('success', 'Bond formed!'); void refreshProfile(); void refreshRoom(); })}
      />

      {/* 3D Projected Speech Bubbles, Proximity Sit Prompt, Entry Cinematic & Chat Drawer */}
      <VoiceRoom3DOverlays
        roomTitle={room.title}
        entryPhase={entryPhase}
        onSkipEntry={() => { skipWantedRef.current = true; setEntryPhase('PLAYING'); sceneRef.current?.skipEntryCinematic(); }}
        projectedHud={projectedHud}
        bubbles={bubbles}
        prompt={prompt}
        onActivatePrompt={activatePrompt}
        chatOpen={chatOpen}
        onCloseChat={() => setChatOpen(false)}
        messages={visibleMessages}
        slowModeSec={room.slowModeSec}
        chatText={chatText}
        sendingChat={sendingChat}
        chatInputRef={chatInputRef}
        onChatTextChange={setChatText}
        onSendChat={(e) => void handleSendChat(e)}
        onSelectProfile={(pid) => setCardTarget({ profileId: pid, seat: room.seats.find((s) => s.occupant?.profileId === pid) ?? null })}
        activeGift={activeGift}
        levelUp={levelUp}
      />

      {entryPhase === 'PLAYING' && (
        <VoiceRoomGameOverlay room={room} myProfileId={myProfile.profileId} onRoomUpdated={applyRoomForMe} />
      )}

      {entryPhase === 'PLAYING' && (
        <VoiceRoom3DBottomDock
          micOn={audio.micOn}
          micBusy={audio.micBusy}
          onToggleMic={() => void audio.toggleMic()}
          emotesOpen={emotesOpen}
          onToggleEmotes={() => setEmotesOpen((v) => !v)}
          onEmote={triggerMyEmote}
          chatOpen={chatOpen}
          onToggleChat={() => setChatOpen((v) => !v)}
          onOpenGifts={() => { setGiftPreselect(null); setGiftOpen(true); }}
          coinBalance={myProfile.coinBalance}
          onOpenMissions={() => setMissionsOpen(true)}
        />
      )}

      <VoiceGiftDrawer
        open={giftOpen} room={room} myProfileId={myProfile.profileId} coinBalance={myProfile.coinBalance} preselectedProfileId={giftPreselect}
        onGiftSent={(receipt, updated) => {
          applyRoomForMe(updated);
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
        onRoomUpdated={applyRoomForMe} onProfileUpdated={() => { void refreshProfile(); void refreshRoom(); }} onClose={() => setCardTarget(null)}
      />

      <VoiceRoomSettingsModal open={settingsOpen} room={room} onRoomUpdated={applyRoomForMe} onEndRoom={() => void handleLeave(true)} onClose={() => setSettingsOpen(false)} />
      <VoiceRoomListenersDrawer open={listenersOpen} room={room} masterVolume={masterVolume} onVolumeChange={setMasterVolume}
        onSelectProfile={(pid) => setCardTarget({ profileId: pid, seat: room.seats.find((st) => st.occupant?.profileId === pid) ?? null })}
        onRoomUpdated={applyRoomForMe} onClose={() => setListenersOpen(false)} />
      <VoiceMissionsModal open={missionsOpen} soundMuted={soundMuted} onBalanceChange={(bal) => onProfileChange({ ...myProfile, coinBalance: bal })} onClose={() => setMissionsOpen(false)} />
    </div>
  );
}
