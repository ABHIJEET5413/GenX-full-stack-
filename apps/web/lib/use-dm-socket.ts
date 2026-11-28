'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { DmConversationStatus, DmMessageView, DmReactionEntry } from './dm-types';

export type DmSocketHandlers = {
  onMessage?: (payload: { conversationId: string; conversationStatus: DmConversationStatus; message: DmMessageView }) => void;
  onUnsend?: (payload: { messageId: string; conversationId: string; unsentAt: string }) => void;
  onReaction?: (payload: { messageId: string; conversationId: string; reactions: DmReactionEntry[] }) => void;
  onRead?: (payload: { conversationId: string; userId: string; readAt: string }) => void;
  onRequestAccepted?: (payload: { conversationId: string; acceptedBy: string; systemMessage: DmMessageView }) => void;
  onTyping?: (payload: { conversationId: string; userId: string; active: boolean }) => void;
  onPresence?: (payload: { userId: string; online: boolean; lastActiveAt: string }) => void;
};

const resolveSocketOrigin = (): string => {
  const configured = process.env.NEXT_PUBLIC_GATEWAY_URL;
  if (configured) return configured;
  if (typeof window === 'undefined') return 'http://localhost:4000';
  if (window.location.port === '3000') {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }
  return window.location.origin;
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

    const token = typeof window !== 'undefined' ? sessionStorage.getItem('genx.accessToken') : null;
    const socket = io(resolveSocketOrigin(), {
      withCredentials: true,
      ...(token ? { auth: { token } } : {}),
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1_500,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      if (activeConvRef.current) {
        socket.emit('conversation:join', { conversationId: activeConvRef.current }, () => undefined);
      }
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('message:new', (msg: DmMessageView & { conversationStatus?: DmConversationStatus }) => {
      handlersRef.current.onMessage?.({
        conversationId: msg.conversationId,
        conversationStatus: msg.conversationStatus ?? 'ACTIVE',
        message: msg,
      });
    });
    socket.on('message:unsent', (payload) => handlersRef.current.onUnsend?.(payload));
    socket.on('message:reaction', (payload) => handlersRef.current.onReaction?.(payload));
    socket.on('conversation:read', (payload) => handlersRef.current.onRead?.(payload));
    socket.on('conversation:accepted', (payload) => handlersRef.current.onRequestAccepted?.(payload));
    socket.on('typing:start', (payload: { conversationId: string; userId: string }) => {
      handlersRef.current.onTyping?.({ conversationId: payload.conversationId, userId: payload.userId, active: true });
    });
    socket.on('typing:stop', (payload: { conversationId: string; userId: string }) => {
      handlersRef.current.onTyping?.({ conversationId: payload.conversationId, userId: payload.userId, active: false });
    });
    socket.on('presence:update', (payload: { userId: string; status: string; updatedAt: string }) => {
      handlersRef.current.onPresence?.({
        userId: payload.userId,
        online: payload.status === 'ONLINE',
        lastActiveAt: payload.updatedAt,
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [enabled, userId]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !socket.connected || !userId || !activeConversationId) return;
    socket.emit('conversation:join', { conversationId: activeConversationId }, () => undefined);
  }, [activeConversationId, userId]);

  const emitTypingStart = useCallback(
    (conversationId: string) => {
      const socket = socketRef.current;
      if (!socket || !socket.connected || !userId) return;
      const now = Date.now();
      const prev = lastTypingEmitRef.current[conversationId] ?? 0;
      if (now - prev < 1_200) return;
      lastTypingEmitRef.current[conversationId] = now;
      socket.emit('typing:start', { conversationId });
    },
    [userId],
  );

  const emitTypingStop = useCallback(
    (conversationId: string) => {
      const socket = socketRef.current;
      if (!socket || !socket.connected || !userId) return;
      delete lastTypingEmitRef.current[conversationId];
      socket.emit('typing:stop', { conversationId });
    },
    [userId],
  );

  return { connected, emitTypingStart, emitTypingStop };
}
