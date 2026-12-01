'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Spinner, useToast } from '@genx/ui-kit';
import { useAuth } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { WatchLobby } from '../../components/watch/watch-lobby';
import { WatchRoomStage } from '../../components/watch/watch-room-stage';
import { formatApiError } from '../../lib/error-messages';
import { ensurePlayBackendReady, type PlayBackendStatus } from '../../lib/play-api';
import { watchApi, type WatchPartyStateDto } from '../../lib/watch-api';

function WatchTogetherContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { authStatus, user } = useAuth();
  const { addToast } = useToast();

  const roomParam = searchParams.get('room');
  const inviteParam = searchParams.get('invite');
  const codeParam = searchParams.get('code');
  const isAuthed = authStatus === 'authenticated' && Boolean(user);
  const isAnonymous = user?.accountType === 'ANONYMOUS';

  const [activeParty, setActiveParty] = useState<WatchPartyStateDto | null>(null);
  const [joiningRoom, setJoiningRoom] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [backendStatus, setBackendStatus] = useState<PlayBackendStatus>('checking');
  const [wakeSec, setWakeSec] = useState(0);
  const activePartyIdRef = useRef<string | null>(null);
  const exitingRef = useRef(false);

  useEffect(() => {
    if (!isAuthed) return;
    const ac = new AbortController();
    void ensurePlayBackendReady({
      signal: ac.signal,
      onStatus: (st, sec) => {
        setBackendStatus(st);
        setWakeSec(sec);
      },
    });
    return () => ac.abort();
  }, [isAuthed]);

  useEffect(() => {
    if (!isAuthed || !roomParam) {
      exitingRef.current = false;
      activePartyIdRef.current = null;
      setActiveParty(null);
      setJoiningRoom(false);
      setJoinError('');
      return;
    }
    if (backendStatus === 'checking' || backendStatus === 'waking') return;
    if (exitingRef.current) return;
    if (activePartyIdRef.current === roomParam && !inviteParam && !codeParam) {
      setJoiningRoom(false);
      return;
    }
    let cancelled = false;
    setJoiningRoom(true);
    setJoinError('');

    const enter = async () => {
      try {
        if (inviteParam && !isAnonymous) {
          const accepted = await watchApi.respondInvite(inviteParam, 'ACCEPT');
          if (!cancelled && accepted.party) {
            activePartyIdRef.current = accepted.party.id;
            setActiveParty(accepted.party);
            setJoiningRoom(false);
            router.replace(`/watch?room=${encodeURIComponent(accepted.party.id)}`);
            return;
          }
        }
        const joined = await watchApi.joinParty(roomParam, codeParam ?? undefined);
        if (!cancelled) {
          activePartyIdRef.current = joined.id;
          setActiveParty(joined);
          if (codeParam) router.replace(`/watch?room=${encodeURIComponent(joined.id)}`);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = formatApiError(err) || 'You do not have access to this Watch Together room.';
          setJoinError(msg);
          addToast('error', msg);
        }
      } finally {
        if (!cancelled) setJoiningRoom(false);
      }
    };
    void enter();
    return () => { cancelled = true; };
  }, [isAuthed, isAnonymous, backendStatus, roomParam, inviteParam, codeParam, router, addToast]);

  const handleExitToLobby = useCallback(() => {
    exitingRef.current = true;
    activePartyIdRef.current = null;
    setActiveParty(null);
    setJoiningRoom(false);
    setJoinError('');
    router.replace('/watch');
  }, [router]);

  if (activeParty && user) {
    return (
      <WatchRoomStage
        initialParty={activeParty}
        myUserId={user.id}
        myDisplayName={user.name || user.username || 'You'}
        isAnonymous={isAnonymous}
        onExitToLobby={handleExitToLobby}
      />
    );
  }

  return (
    <AppShell>
      {joiningRoom ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '80px 16px' }} data-testid="watch-joining-state">
          <Spinner />
          <span style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>Joining Watch Together room…</span>
        </div>
      ) : (
        <>
          {backendStatus === 'waking' && (
            <div
              role="status"
              data-testid="watch-backend-wake-banner"
              style={{
                margin: '12px auto 0',
                maxWidth: 1272,
                padding: '11px 16px',
                borderRadius: 14,
                border: '1px solid rgba(139, 92, 246, 0.4)',
                background: 'rgba(139, 92, 246, 0.14)',
                color: '#e9d5ff',
                fontSize: '0.84rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Spinner size="sm" />
              <span>Waking up Watch Together server… ({wakeSec}s) — rooms will load automatically.</span>
            </div>
          )}
          {joinError && (
            <div
              role="alert"
              data-testid="watch-join-error"
              style={{
                margin: '12px auto 0',
                maxWidth: 1272,
                padding: '12px 16px',
                borderRadius: 14,
                border: '1px solid rgba(248, 113, 113, 0.4)',
                background: 'rgba(248, 113, 113, 0.12)',
                color: '#fca5a5',
                fontSize: '0.86rem',
                fontWeight: 600,
              }}
            >
              {joinError}
            </div>
          )}
          <WatchLobby
            myUserId={user?.id ?? null}
            isAnonymous={isAnonymous}
            backendReady={backendStatus !== 'checking' && backendStatus !== 'waking'}
            onCreated={(party) => {
              exitingRef.current = false;
              activePartyIdRef.current = party.id;
              setActiveParty(party);
              router.push(`/watch?room=${encodeURIComponent(party.id)}`);
            }}
            onOpenRoom={(partyId, inviteId) => {
              const url = inviteId
                ? `/watch?room=${encodeURIComponent(partyId)}&invite=${encodeURIComponent(inviteId)}`
                : `/watch?room=${encodeURIComponent(partyId)}`;
              router.push(url);
            }}
          />
        </>
      )}
    </AppShell>
  );
}

export default function WatchTogetherPage() {
  return (
    <Suspense fallback={<div style={{ padding: 48, display: 'flex', justifyContent: 'center' }}><Spinner /></div>}>
      <WatchTogetherContent />
    </Suspense>
  );
}
