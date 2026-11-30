'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { retainSharedSocket, subscribeSharedSocket } from './dm-socket-bus';
import type { DmConversationStatus, DmMessageView, DmReactionEntry } from './dm-types';

export type DmSocketHandlers = {
  onMessage?: (payload: { conversationId: string; conversationStatus: DmConversationStatus; message: DmMessageView }) => void;
  onUnsend?: (payload: { messageId: string; conversationId: string; unsentAt: string }) => void;
  onReaction?: (payload: { messageId: string; conversationId: string; reactions: DmReactionEntry[] }) => void;
  onRead?: (payload: { conversationId: string; userId: string; readAt: string }) => void;
  onRequestAccepted?: (payload: { conversationId: string; acceptedBy: string; systemMessage: DmMessageView }) => void;
  onTyping?: (payload: { conversationId: string; userId: string; active: boolean }) => void;
  onPresence?: (payload: { userId: string; online: boolean; lastActiveAt: string }) => void;
  onWatchInviteUpdated?: (payload: { inviteId: string; partyId: string; status: string; dmMessageId?: string | null; dmConversationId?: string | null }) => void;
};

export function useDmSocket(
  userId: string | null,
  activeConversationId: string | null,
  enabled: boolean,
  handlers: DmSocketHandlers,
) {
  const socketRef = useRef<Socket | null>(null);
  const handlersRef = useRef<DmSocketHandlers>(handlers);
  handlersRef.current = handlers;
  const activeConvRef = useRef<string | null>(activeConversationId);
  activeConvRef.current = activeConversationId;
  const lastTypingEmitRef = useRef<Record<string, number>>({});
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!enabled || !userId) {
      setConnected(false);
      return;
    }
    const release = retainSharedSocket(userId);
    const unsub = subscribeSharedSocket((socket) => {
      socketRef.current = socket;
      if (!socket) {
        setConnected(false);
        return;
      }
      setConnected(socket.connected);
      if (socket.connected && activeConvRef.current) {
        socket.emit('conversation:join', { conversationId: activeConvRef.current }, () => undefined);
        socket.emit('conversation:active', { conversationId: activeConvRef.current });
      }

      const onConnect = () => {
        setConnected(true);
        if (activeConvRef.current) {
          socket.emit('conversation:join', { conversationId: activeConvRef.current }, () => undefined);
          socket.emit('conversation:active', { conversationId: activeConvRef.current });
        }
      };
      const onDisconnect = () => setConnected(false);
      const onMessage = (msg: DmMessageView & { conversationStatus?: DmConversationStatus }) => {
        handlersRef.current.onMessage?.({
          conversationId: msg.conversationId,
          conversationStatus: msg.conversationStatus ?? 'ACTIVE',
          message: msg,
        });
      };
      const onUnsend = (payload: { messageId: string; conversationId: string; unsentAt: string }) => handlersRef.current.onUnsend?.(payload);
      const onReaction = (payload: { messageId: string; conversationId: string; reactions: DmReactionEntry[] }) => handlersRef.current.onReaction?.(payload);
      const onRead = (payload: { conversationId: string; userId: string; readAt: string }) => handlersRef.current.onRead?.(payload);
      const onAccepted = (payload: { conversationId: string; acceptedBy: string; systemMessage: DmMessageView }) => handlersRef.current.onRequestAccepted?.(payload);
      const onTypingStart = (payload: { conversationId: string; userId: string }) => handlersRef.current.onTyping?.({ conversationId: payload.conversationId, userId: payload.userId, active: true });
      const onTypingStop = (payload: { conversationId: string; userId: string }) => handlersRef.current.onTyping?.({ conversationId: payload.conversationId, userId: payload.userId, active: false });
      const onPresence = (payload: { userId: string; status: string; updatedAt: string }) => {
        handlersRef.current.onPresence?.({
          userId: payload.userId,
          online: payload.status === 'ONLINE',
          lastActiveAt: payload.updatedAt,
        });
      };
      const onWatchInviteUpdated = (payload: { inviteId: string; partyId: string; status: string; dmMessageId?: string | null; dmConversationId?: string | null }) => {
        handlersRef.current.onWatchInviteUpdated?.(payload);
      };

      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);
      socket.on('message:new', onMessage);
      socket.on('message:unsent', onUnsend);
      socket.on('message:reaction', onReaction);
      socket.on('conversation:read', onRead);
      socket.on('conversation:accepted', onAccepted);
      socket.on('typing:start', onTypingStart);
      socket.on('typing:stop', onTypingStop);
      socket.on('presence:update', onPresence);
      socket.on('watch:invite-updated', onWatchInviteUpdated);

      return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
        socket.off('message:new', onMessage);
        socket.off('message:unsent', onUnsend);
        socket.off('message:reaction', onReaction);
        socket.off('conversation:read', onRead);
        socket.off('conversation:accepted', onAccepted);
        socket.off('typing:start', onTypingStart);
        socket.off('typing:stop', onTypingStop);
        socket.off('presence:update', onPresence);
        socket.off('watch:invite-updated', onWatchInviteUpdated);
      };
    });

    return () => {
      unsub();
      release();
      setConnected(false);
    };
  }, [enabled, userId]);

  useEffect(() => {
    const sock = socketRef.current;
    if (!connected || !sock) return;
    if (activeConversationId) {
      sock.emit('conversation:join', { conversationId: activeConversationId }, () => undefined);
    }
    sock.emit('conversation:active', { conversationId: activeConversationId ?? null });
    return () => {
      sock.emit('conversation:active', { conversationId: null });
    };
  }, [connected, activeConversationId]);

  const emitTypingStart = useCallback((conversationId: string) => {
    const now = Date.now();
    if (now - (lastTypingEmitRef.current[conversationId] ?? 0) < 1_500) return;
    lastTypingEmitRef.current[conversationId] = now;
    socketRef.current?.emit('typing:start', { conversationId });
  }, []);

  const emitTypingStop = useCallback((conversationId: string) => {
    socketRef.current?.emit('typing:stop', { conversationId });
  }, []);

  return { connected, emitTypingStart, emitTypingStop };
}
