'use client';

import { useEffect, useRef } from 'react';
import { retainSharedSocket, subscribeSharedSocket } from '../../lib/dm-socket-bus';
import type {
  VoiceChatMessageDto,
  VoiceGiftReceiptDto,
  VoiceRoomDetailDto,
} from '../../lib/voice-api';

export type VoiceRoomSocketHandlers = {
  onConnectChange: (connected: boolean) => void;
  onReconnect: () => void;
  onRoomState: (room: VoiceRoomDetailDto) => void;
  onChat: (msg: VoiceChatMessageDto) => void;
  onChatCleared: () => void;
  onExpression: (ev: { profileId: string; seatIndex: number | null; emoji: string; label: string }) => void;
  onGift: (receipt: VoiceGiftReceiptDto, room?: VoiceRoomDetailDto) => void;
  onLevelUp: (recipients: Array<{ profileId: string; displayName: string; newLevel: number; levelName: string; levelEmoji: string }>) => void;
  onBondEvent: (payload: Record<string, unknown>) => void;
  onKicked: (action: string, profileId: string) => void;
  onRoomEnded: () => void;
};

export function useVoiceRoomSocket(roomId: string, myUserId: string, handlers: VoiceRoomSocketHandlers): void {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    let active = true;
    const release = retainSharedSocket(myUserId);
    const unsub = subscribeSharedSocket((sock) => {
      if (!sock) return;

      const join = () => {
        ref.current.onConnectChange(true);
        sock.emit('voice:join', { roomId }, (res?: { ok?: boolean }) => {
          if (active && res && !res.ok) {
            window.setTimeout(() => {
              if (active && sock.connected) sock.emit('voice:join', { roomId }, () => undefined);
            }, 500);
          }
        });
      };
      if (sock.connected) join();

      const onConnect = () => { join(); ref.current.onReconnect(); };
      const onDisconnect = () => ref.current.onConnectChange(false);
      const onState = (p: { room?: VoiceRoomDetailDto }) => {
        if (p?.room && p.room.id === roomId) ref.current.onRoomState(p.room);
      };
      const onChat = (p: { message?: VoiceChatMessageDto }) => {
        if (p?.message && p.message.roomId === roomId) ref.current.onChat(p.message);
      };
      const onCleared = (p: { roomId?: string }) => {
        if (p?.roomId === roomId) ref.current.onChatCleared();
      };
      const onExpr = (p: { roomId?: string; profileId?: string; seatIndex?: number | null; emoji?: string; label?: string }) => {
        if (p?.roomId === roomId && p.profileId && p.emoji) {
          ref.current.onExpression({ profileId: p.profileId, seatIndex: p.seatIndex ?? null, emoji: p.emoji, label: p.label ?? '' });
        }
      };
      const onGift = (p: { receipt?: VoiceGiftReceiptDto; room?: VoiceRoomDetailDto }) => {
        if (p?.receipt && p.receipt.roomId === roomId) ref.current.onGift(p.receipt, p.room);
      };
      const onLvl = (p: { recipients?: Array<{ profileId: string; displayName: string; newLevel: number; levelName: string; levelEmoji: string }> }) => {
        if (p?.recipients?.length) ref.current.onLevelUp(p.recipients);
      };
      const onBond = (p: Record<string, unknown>) => ref.current.onBondEvent(p);
      const onKicked = (p: { roomId?: string; action?: string; profileId?: string }) => {
        if (p?.roomId === roomId && p.profileId) ref.current.onKicked(p.action ?? 'KICK', p.profileId);
      };
      const onEnded = (p: { room?: { id?: string } }) => {
        if (!p?.room?.id || p.room.id === roomId) ref.current.onRoomEnded();
      };

      sock.on('connect', onConnect);
      sock.on('disconnect', onDisconnect);
      sock.on('voice:room-state', onState);
      sock.on('voice:chat', onChat);
      sock.on('voice:chat-cleared', onCleared);
      sock.on('voice:seat-expression', onExpr);
      sock.on('voice:gift', onGift);
      sock.on('voice:level-up', onLvl);
      sock.on('voice:bond-event', onBond);
      sock.on('voice:kicked', onKicked);
      sock.on('voice:room-ended', onEnded);

      return () => {
        sock.emit('voice:leave', { roomId });
        sock.off('connect', onConnect);
        sock.off('disconnect', onDisconnect);
        sock.off('voice:room-state', onState);
        sock.off('voice:chat', onChat);
        sock.off('voice:chat-cleared', onCleared);
        sock.off('voice:seat-expression', onExpr);
        sock.off('voice:gift', onGift);
        sock.off('voice:level-up', onLvl);
        sock.off('voice:bond-event', onBond);
        sock.off('voice:kicked', onKicked);
        sock.off('voice:room-ended', onEnded);
      };
    });

    return () => { active = false; unsub(); release(); };
  }, [roomId, myUserId]);
}
