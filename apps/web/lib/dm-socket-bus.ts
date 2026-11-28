'use client';

import { io, type Socket } from 'socket.io-client';

export const resolveSocketOrigin = (): string => {
  const configured = process.env.NEXT_PUBLIC_GATEWAY_URL;
  if (configured) return configured;
  if (typeof window === 'undefined') return 'http://localhost:4000';
  if (window.location.port === '3000') {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }
  return window.location.origin;
};

type SocketSubscriber = (socket: Socket | null) => void | (() => void);

let sharedSocket: Socket | null = null;
let sharedUserId: string | null = null;
let refCount = 0;
const subscribers = new Map<SocketSubscriber, (() => void) | void>();

export function getSharedSocket(): Socket | null {
  return sharedSocket;
}

export function subscribeSharedSocket(cb: SocketSubscriber): () => void {
  const cleanup = cb(sharedSocket);
  subscribers.set(cb, cleanup);
  return () => {
    const prev = subscribers.get(cb);
    subscribers.delete(cb);
    if (typeof prev === 'function') prev();
  };
}

function notifySubscribers(sock: Socket | null): void {
  for (const [cb, prev] of subscribers.entries()) {
    if (typeof prev === 'function') prev();
    subscribers.set(cb, cb(sock));
  }
}

export function retainSharedSocket(userId: string | null): () => void {
  if (!userId || typeof window === 'undefined') {
    return () => undefined;
  }

  if (sharedUserId !== userId && sharedSocket) {
    sharedSocket.disconnect();
    sharedSocket = null;
    sharedUserId = null;
    refCount = 0;
  }

  refCount += 1;
  if (!sharedSocket) {
    sharedUserId = userId;
    const token = sessionStorage.getItem('genx.accessToken');
    sharedSocket = io(resolveSocketOrigin(), {
      withCredentials: true,
      ...(token ? { auth: { token } } : {}),
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 12,
      reconnectionDelay: 1_200,
    });
    notifySubscribers(sharedSocket);
  }

  return () => {
    refCount = Math.max(0, refCount - 1);
    if (refCount === 0 && sharedSocket) {
      const toClose = sharedSocket;
      sharedSocket = null;
      sharedUserId = null;
      notifySubscribers(null);
      toClose.disconnect();
    }
  };
}
