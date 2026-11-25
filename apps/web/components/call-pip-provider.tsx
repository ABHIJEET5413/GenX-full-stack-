'use client';

import Link from 'next/link';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { Badge, Button } from '@genx/ui-kit';
import { socialApi, type CallSessionRecord } from '../lib/social-api';
import styles from './call-pip.module.css';

interface ActiveCallState {
  call: CallSessionRecord;
  muted: boolean;
  cameraOn: boolean;
  screenSharing: boolean;
  minimized: boolean;
}

interface CallPipContextValue {
  activeCall: ActiveCallState | null;
  setCallSession: (call: CallSessionRecord | null) => void;
  setMinimized: (minimized: boolean) => void;
  toggleMute: () => void;
  toggleCamera: () => void;
  toggleScreenShare: () => Promise<void>;
  endActiveCall: () => Promise<void>;
}

const CallPipContext = createContext<CallPipContextValue | null>(null);

export function CallPipProvider({ children }: { children: ReactNode }) {
  const [activeCall, setActiveCall] = useState<ActiveCallState | null>(null);

  const setCallSession = (call: CallSessionRecord | null) => {
    if (!call) { setActiveCall(null); return; }
    setActiveCall({
      call,
      muted: false,
      cameraOn: call.mode !== 'AUDIO',
      screenSharing: false,
      minimized: false,
    });
  };

  const value = useMemo<CallPipContextValue>(() => ({
    activeCall,
    setCallSession,
    setMinimized: (minimized) => setActiveCall((prev) => (prev ? { ...prev, minimized } : null)),
    toggleMute: () => setActiveCall((prev) => (prev ? { ...prev, muted: !prev.muted } : null)),
    toggleCamera: () => setActiveCall((prev) => (prev ? { ...prev, cameraOn: !prev.cameraOn } : null)),
    toggleScreenShare: async () => {
      if (!activeCall) return;
      const next = !activeCall.screenSharing;
      setActiveCall((prev) => (prev ? { ...prev, screenSharing: next } : null));
      await socialApi.sendCallSignal(activeCall.call.id, 'SCREEN_SHARE', { active: next }).catch(() => undefined);
    },
    endActiveCall: async () => {
      if (!activeCall) return;
      await socialApi.respondCall(activeCall.call.id, 'END').catch(() => undefined);
      setActiveCall(null);
    },
  }), [activeCall]);

  return (
    <CallPipContext.Provider value={value}>
      {children}
      {activeCall && activeCall.minimized && (
        <aside className={styles.pipDock} aria-label="Floating call Picture-in-Picture">
          <div className={styles.pipHeader}>
            <Badge variant="accent">{activeCall.call.mode} · {activeCall.call.status}</Badge>
            <Link href="/calls" onClick={() => value.setMinimized(false)} style={{ color: 'var(--accent)', fontSize: '0.8rem' }}>
              Expand ↗
            </Link>
          </div>
          <div className={styles.pipMeta}>
            Call #{activeCall.call.id.slice(0, 8)} {activeCall.screenSharing ? '· Screen Sharing' : ''}
          </div>
          <div className={styles.pipActions}>
            <Button type="button" size="sm" variant="secondary" onClick={value.toggleMute}>
              {activeCall.muted ? 'Unmute' : 'Mute'}
            </Button>
            <Button type="button" size="sm" variant="secondary" onClick={value.toggleCamera}>
              {activeCall.cameraOn ? 'Cam Off' : 'Cam On'}
            </Button>
            <Button type="button" size="sm" variant="danger" onClick={() => void value.endActiveCall()}>
              End
            </Button>
          </div>
        </aside>
      )}
    </CallPipContext.Provider>
  );
}

export function useCallPip(): CallPipContextValue {
  const ctx = useContext(CallPipContext);
  if (!ctx) throw new Error('useCallPip must be used within CallPipProvider');
  return ctx;
}
