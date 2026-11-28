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

const isSameSiteSocket = (origin: string): boolean => {
  if (typeof window === 'undefined') return true;
  try {
    const target = new URL(origin, window.location.origin);
    return target.hostname === window.location.hostname;
  } catch {
    return true;
  }
};

const fetchMemorySocketToken = async (): Promise<string | undefined> => {
  try {
    const response = await fetch('/auth/socket-token', { credentials: 'include' });
    if (!response.ok) return undefined;
    const data = (await response.json()) as { socketToken?: unknown };
    return typeof data.socketToken === 'string' && data.socketToken.length > 0 ? data.socketToken : undefined;
  } catch {
    return undefined;
  }
};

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
    const origin = resolveSocketOrigin();
    const sameSite = isSameSiteSocket(origin);
    sharedSocket = io(origin, {
      withCredentials: true,
      ...(sameSite
        ? {}
        : {
            auth: (cb) => {
              void fetchMemorySocketToken().then((socketToken) => {
                cb(socketToken ? { token: socketToken } : {});
              });
            },
          }),
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 12,
      reconnectionDelay: 1_200,
    });
    sharedSocket.on('session:expired', () => {
      if (typeof window !== 'undefined' && typeof Event === 'function') {
        window.dispatchEvent(new Event('genx:session-expired'));
      }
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
