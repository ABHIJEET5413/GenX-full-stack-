'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { useCallPip } from '../../components/call-pip-provider';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type CallMode, type CallSessionRecord, type IceConfiguration, type LiveKitJoinGrant } from '../../lib/social-api';
import styles from './calls.module.css';

export default function CallsPage() {
  const { addToast } = useToast();
  const { activeCall, setCallSession, setMinimized, toggleMute, toggleCamera, toggleScreenShare, endActiveCall } = useCallPip();
  const [participantInput, setParticipantInput] = useState('');
  const [mode, setMode] = useState<CallMode>('VIDEO');
  const [ice, setIce] = useState<IceConfiguration | null>(null);
  const [livekitGrant, setLivekitGrant] = useState<LiveKitJoinGrant | null>(null);
  const [history, setHistory] = useState<CallSessionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [iceRes, histRes] = await Promise.all([
        socialApi.iceConfig(),
        socialApi.callHistory(undefined, 20),
      ]);
      setIce(iceRes);
      setHistory(histRes.items);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const start = async (e: FormEvent) => {
    e.preventDefault();
    const ids = participantInput.split(',').map((s) => s.trim()).filter(Boolean);
    if (ids.length === 0) { addToast('error', 'Enter at least one recipient UUID.'); return; }
    try {
      const session = await socialApi.startCall(ids, mode);
      setCallSession(session);
      if (mode === 'GROUP') {
        const grant = await socialApi.livekitToken(session.id);
        setLivekitGrant(grant);
      } else if (typeof RTCPeerConnection !== 'undefined' && ice) {
        const pc = new RTCPeerConnection({ iceServers: ice.iceServers });
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await socialApi.sendCallSignal(session.id, 'OFFER', { sdp: offer.sdp, type: offer.type });
        pc.close();
      }
      addToast('success', `${mode} call initiated with TURN + signaling.`);
      setParticipantInput('');
      await load();
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <AppShell>
      <div className={styles.wrap}>
        <div>
          <Badge variant="accent">WebRTC + TURN + LiveKit SFU</Badge>
          <h1 style={{ margin: '6px 0 0' }}>Calls &amp; Screen Share</h1>
        </div>

        {loading && <Card variant="flat" padding={24}><Spinner size="md" /></Card>}
        {error && <Card variant="flat" padding={24}><p role="alert">{error}</p></Card>}

        <div className={styles.grid}>
          <Card variant="glass" padding={20}>
            <h2>Start a Call</h2>
            <form className={styles.form} onSubmit={start}>
              <label>
                <span>Participant UUID(s), comma-separated</span>
                <input className={styles.input} value={participantInput} onChange={(e) => setParticipantInput(e.target.value)} placeholder="123e4567-e89b-12d3-a456-426614174001" />
              </label>
              <label>
                <span>Mode</span>
                <select className={styles.select} value={mode} onChange={(e) => setMode(e.target.value as CallMode)}>
                  <option value="AUDIO">1:1 P2P Audio</option>
                  <option value="VIDEO">1:1 P2P Video</option>
                  <option value="GROUP">Group Call + Screen Share (LiveKit SFU)</option>
                </select>
              </label>
              <Button type="submit">Start Call</Button>
            </form>
            {ice && (
              <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 12 }}>
                TURN ICE ready ({ice.iceServers.length} servers, expires {new Date(ice.expiresAt).toLocaleTimeString()})
              </p>
            )}
          </Card>

          {activeCall && (
            <Card variant="glass" padding={20}>
              <h2>Active Call <Badge variant="success">{activeCall.call.mode}</Badge></h2>
              <p>Session: {activeCall.call.id}</p>
              {livekitGrant && <p style={{ fontSize: '0.8rem' }}>LiveKit Room: <code>{livekitGrant.roomName}</code></p>}
              <div className={styles.controls}>
                <Button type="button" size="sm" variant="secondary" onClick={toggleMute}>{activeCall.muted ? 'Unmute' : 'Mute'}</Button>
                <Button type="button" size="sm" variant="secondary" onClick={toggleCamera}>{activeCall.cameraOn ? 'Camera Off' : 'Camera On'}</Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => void toggleScreenShare()}>
                  {activeCall.screenSharing ? 'Stop Share' : 'Share Screen'}
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setMinimized(true)}>Float PiP ↘</Button>
                <Button type="button" size="sm" variant="danger" onClick={() => void endActiveCall()}>End Call</Button>
              </div>
            </Card>
          )}
        </div>

        <Card variant="flat" padding={20}>
          <h2>Call History</h2>
          {history.length === 0 ? (
            <p>No calls recorded yet.</p>
          ) : (
            <ul className={styles.list}>
              {history.map((c) => {
                const durSec = c.answeredAt && c.endedAt
                  ? Math.max(0, Math.round((Date.parse(c.endedAt) - Date.parse(c.answeredAt)) / 1000))
                  : 0;
                const mins = Math.floor(durSec / 60);
                const rem = String(durSec % 60).padStart(2, '0');
                return (
                  <li key={c.id} className={styles.row}>
                    <div>
                      <strong>{c.mode} Call {c.endReason ? `(${c.endReason})` : ''}</strong>
                      <small style={{ display: 'block', color: 'var(--muted)' }}>
                        {new Date(c.createdAt).toLocaleString()} · {c.participants.length} participants
                        {durSec > 0 ? ` · ${mins}:${rem}` : ''}
                      </small>
                    </div>
                    <div className={styles.controls}>
                      <Badge variant={c.status === 'ACTIVE' ? 'success' : 'default'}>{c.status}</Badge>
                      {c.status === 'RINGING' && (
                        <>
                          <Button type="button" size="sm" onClick={() => void socialApi.respondCall(c.id, 'ACCEPT').then((s) => { setCallSession(s); void load(); })}>Accept</Button>
                          <Button type="button" size="sm" variant="ghost" onClick={() => void socialApi.respondCall(c.id, 'DECLINE').then(() => load())}>Decline</Button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
