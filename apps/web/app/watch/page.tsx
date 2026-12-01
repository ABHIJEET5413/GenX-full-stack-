'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell, LockedFeatureNotice } from '../../components/app-shell';
import { WatchLobby } from '../../components/watch/watch-lobby';
import { WatchRoomStage } from '../../components/watch/watch-room-stage';
import { formatApiError } from '../../lib/error-messages';
import { ensurePlayBackendReady, type PlayBackendStatus } from '../../lib/play-api';
import { watchApi, type WatchPartyStateDto } from '../../lib/watch-api';

function WatchTogetherContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { authStatus, user } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();

  const roomParam = searchParams.get('room');
  const inviteParam = searchParams.get('invite');
  const isNormal = authStatus === 'authenticated' && user?.accountType === 'NORMAL';

  const [parties, setParties] = useState<WatchPartyStateDto[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [activeParty, setActiveParty] = useState<WatchPartyStateDto | null>(null);
  const [joiningRoom, setJoiningRoom] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [backendStatus, setBackendStatus] = useState<PlayBackendStatus>('checking');
  const [wakeSec, setWakeSec] = useState(0);
  const activePartyIdRef = useRef<string | null>(null);
  const exitingRef = useRef(false);

  const loadParties = useCallback(async () => {
    if (!isNormal) return;
    setLoadingList(true);
    try {
      const page = await watchApi.listParties(20);
      setParties(page.items ?? []);
    } catch {
      setParties([]);
    } finally {
      setLoadingList(false);
    }
  }, [isNormal]);

  useEffect(() => {
    if (!isNormal) return;
    const ac = new AbortController();
    void ensurePlayBackendReady({
      signal: ac.signal,
      onStatus: (st, sec) => {
        setBackendStatus(st);
        setWakeSec(sec);
      },
    }).then((ready) => {
      if (ready && !ac.signal.aborted) void loadParties();
    });
    return () => ac.abort();
  }, [isNormal, loadParties]);

  useEffect(() => {
    if (!isNormal || !roomParam) {
      exitingRef.current = false;
      activePartyIdRef.current = null;
      setActiveParty(null);
      setJoiningRoom(false);
      setJoinError('');
      return;
    }
    if (backendStatus === 'checking' || backendStatus === 'waking') return;
    if (exitingRef.current) return;
    if (activePartyIdRef.current === roomParam && !inviteParam) {
      setJoiningRoom(false);
      return;
    }
    let cancelled = false;
    setJoiningRoom(true);
    setJoinError('');

    const enter = async () => {
      try {
        if (inviteParam) {
          const accepted = await watchApi.respondInvite(inviteParam, 'ACCEPT');
          if (!cancelled && accepted.party) {
            activePartyIdRef.current = accepted.party.id;
            setActiveParty(accepted.party);
            setJoiningRoom(false);
            router.replace(`/watch?room=${encodeURIComponent(accepted.party.id)}`);
            return;
          }
        }
        const joined = await watchApi.joinParty(roomParam);
        if (!cancelled) {
          activePartyIdRef.current = joined.id;
          setActiveParty(joined);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = formatApiError(err) || 'You need a valid invite to enter this private room.';
          setJoinError(msg);
          addToast('error', msg);
        }
      } finally {
        if (!cancelled) setJoiningRoom(false);
      }
    };
    void enter();
    return () => { cancelled = true; };
  }, [isNormal, backendStatus, roomParam, inviteParam, router, addToast]);

  const handleExitToLobby = useCallback(() => {
    exitingRef.current = true;
    activePartyIdRef.current = null;
    setActiveParty(null);
    setJoiningRoom(false);
    setJoinError('');
    router.replace('/watch');
    void loadParties();
  }, [router, loadParties]);

  if (authStatus === 'authenticated' && user?.accountType === 'ANONYMOUS') {
    return (
      <AppShell>
        <LockedFeatureNotice />
      </AppShell>
    );
  }

  if (activeParty && user) {
    return (
      <WatchRoomStage
        initialParty={activeParty}
        myUserId={user.id}
        myDisplayName={user.name || user.username || 'You'}
        onExitToLobby={handleExitToLobby}
      />
    );
  }

  return (
    <AppShell>
      {joiningRoom ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '80px 16px' }}>
          <Spinner />
          <span style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>Joining private Watch Together room…</span>
        </div>
      ) : (
        <>
          {backendStatus === 'waking' && (
            <div
              role="status"
              data-testid="watch-backend-wake-banner"
              style={{
                marginBottom: 14,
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
                marginBottom: 14,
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
            parties={parties}
            loading={loadingList}
            onRefresh={() => void loadParties()}
            onCreated={(party) => {
              exitingRef.current = false;
              activePartyIdRef.current = party.id;
              setActiveParty(party);
              router.push(`/watch?room=${encodeURIComponent(party.id)}`);
            }}
            onOpenRoom={(partyId) => router.push(`/watch?room=${encodeURIComponent(partyId)}`)}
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
