'use client';

import { useEffect, useRef } from 'react';
import { retainSharedSocket, subscribeSharedSocket } from '../../lib/dm-socket-bus';
import type {
  WatchChatMessageDto,
  WatchEffectEventDto,
  WatchPartyStateDto,
  WatchReactionEmoji,
} from '../../lib/watch-api';

export type WatchRoomSocketCallbacks = {
  onConnectChange: (connected: boolean) => void;
  onReconnect: () => void;
  onPartyState: (party: WatchPartyStateDto) => void;
  onChat: (msg: WatchChatMessageDto, serverSentAtMs?: number) => void;
  onChatCleared: () => void;
  onReaction: (reaction: { id: string; partyId: string; emoji: WatchReactionEmoji; displayName: string }) => void;
  onEffect: (effect: WatchEffectEventDto) => void;
  onKicked: (action: string) => void;
  onMutedByHost: (action?: string) => void;
};

export function useWatchRoomSocket(
  partyId: string,
  myUserId: string,
  callbacks: WatchRoomSocketCallbacks,
): void {
  const cbRef = useRef(callbacks);
  cbRef.current = callbacks;

  useEffect(() => {
    let active = true;
    const release = retainSharedSocket(myUserId);
    const unsub = subscribeSharedSocket((sock) => {
      if (!sock) return;

      const joinRoom = () => {
        cbRef.current.onConnectChange(true);
        sock.emit('watch:join', { partyId }, (res?: { ok?: boolean }) => {
          if (active && res && !res.ok) {
            window.setTimeout(() => {
              if (active && sock.connected) sock.emit('watch:join', { partyId }, () => undefined);
            }, 500);
          }
        });
      };
      if (sock.connected) joinRoom();

      const handleConnect = () => { joinRoom(); cbRef.current.onReconnect(); };
      const handleDisconnect = () => cbRef.current.onConnectChange(false);
      const handleState = (p: { party?: WatchPartyStateDto }) => {
        if (p?.party && p.party.id === partyId) cbRef.current.onPartyState(p.party);
      };
      const handleChat = (p: { message?: WatchChatMessageDto; serverSentAtMs?: number }) => {
        if (p?.message && p.message.partyId === partyId) cbRef.current.onChat(p.message, p.serverSentAtMs);
      };
      const handleChatCleared = (p: { partyId?: string }) => {
        if (p?.partyId === partyId) cbRef.current.onChatCleared();
      };
      const handleReaction = (p: { id?: string; partyId?: string; emoji?: WatchReactionEmoji; displayName?: string }) => {
        if (p?.id && p.partyId === partyId && p.emoji) {
          cbRef.current.onReaction({ id: p.id, partyId: p.partyId, emoji: p.emoji, displayName: p.displayName ?? '' });
        }
      };
      const handleEffect = (p: WatchEffectEventDto) => {
        if (p?.id && p.partyId === partyId && p.command) cbRef.current.onEffect(p);
      };
      const handleKicked = (p: { partyId?: string; targetUserId?: string; action?: string }) => {
        if (p?.partyId === partyId && p.targetUserId === myUserId) cbRef.current.onKicked(p.action ?? 'KICK');
      };
      const handleMuted = (p: { partyId?: string; targetUserId?: string; action?: string }) => {
        if (p?.partyId === partyId && p.targetUserId === myUserId) cbRef.current.onMutedByHost(p.action);
      };

      sock.on('connect', handleConnect);
      sock.on('disconnect', handleDisconnect);
      sock.on('watch:state', handleState);
      sock.on('watch:member-joined', handleState);
      sock.on('watch:member-left', handleState);
      sock.on('watch:member-media', handleState);
      sock.on('watch:hand-updated', handleState);
      sock.on('watch:queue-updated', handleState);
      sock.on('watch:settings-updated', handleState);
      sock.on('watch:privacy-updated', handleState);
      sock.on('watch:host-transferred', handleState);
      sock.on('watch:room-ended', handleState);
      sock.on('watch:chat', handleChat);
      sock.on('watch:chat-cleared', handleChatCleared);
      sock.on('watch:reaction', handleReaction);
      sock.on('watch:effect', handleEffect);
      sock.on('watch:kicked', handleKicked);
      sock.on('watch:muted-by-host', handleMuted);

      return () => {
        sock.emit('watch:leave', { partyId });
        sock.off('connect', handleConnect);
        sock.off('disconnect', handleDisconnect);
        sock.off('watch:state', handleState);
        sock.off('watch:member-joined', handleState);
        sock.off('watch:member-left', handleState);
        sock.off('watch:member-media', handleState);
        sock.off('watch:hand-updated', handleState);
        sock.off('watch:queue-updated', handleState);
        sock.off('watch:settings-updated', handleState);
        sock.off('watch:privacy-updated', handleState);
        sock.off('watch:host-transferred', handleState);
        sock.off('watch:room-ended', handleState);
        sock.off('watch:chat', handleChat);
        sock.off('watch:chat-cleared', handleChatCleared);
        sock.off('watch:reaction', handleReaction);
        sock.off('watch:effect', handleEffect);
        sock.off('watch:kicked', handleKicked);
        sock.off('watch:muted-by-host', handleMuted);
      };
    });

    return () => {
      active = false;
      unsub();
      release();
    };
  }, [partyId, myUserId]);
}
