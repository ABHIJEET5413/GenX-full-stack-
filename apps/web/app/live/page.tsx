'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type LiveChatRecord, type LiveStreamRecord } from '../../lib/social-api';

export default function LivePage() {
  const { addToast } = useToast();
  const [streams, setStreams] = useState<LiveStreamRecord[]>([]);
  const [active, setActive] = useState<{ stream: LiveStreamRecord; grant: { url: string; roomName: string; token: string } } | null>(null);
  const [chat, setChat] = useState<LiveChatRecord[]>([]);
  const [title, setTitle] = useState('');
  const [chatBody, setChatBody] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const page = await socialApi.listLiveStreams(undefined, 20);
      setStreams(page.items);
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const goLive = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await socialApi.startLiveStream(title.trim());
      setActive(res);
      setTitle('');
      addToast('success', 'You are LIVE!');
      await load();
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const joinStream = async (streamId: string) => {
    try {
      const [joined, chatRes] = await Promise.all([
        socialApi.joinLiveStream(streamId),
        socialApi.listLiveChat(streamId),
      ]);
      setActive(joined);
      setChat(chatRes.items);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const sendChat = async (e: FormEvent) => {
    e.preventDefault();
    if (!active || !chatBody.trim()) return;
    try {
      const msg = await socialApi.postLiveChat(active.stream.id, chatBody.trim());
      setChat((prev) => [msg, ...prev]);
      setChatBody('');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const endStream = async () => {
    if (!active) return;
    try {
      const ended = await socialApi.endLiveStream(active.stream.id);
      addToast('success', `Stream ended. Replay: ${ended.replayUrl ?? 'queued'}`);
      setActive({ ...active, stream: ended });
      await load();
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <AppShell>
      <div style={{ display: 'grid', gap: 18 }}>
        <div>
          <Badge variant="accent">LiveKit Broadcast &amp; Egress Replay</Badge>
          <h1 style={{ margin: '6px 0 0' }}>GenX Live</h1>
        </div>

        <Card variant="glass" padding={18}>
          <form onSubmit={goLive} style={{ display: 'flex', gap: 10 }}>
            <input
              style={{ flex: 1, padding: '9px 12px', borderRadius: 9, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--ink)' }}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Broadcast title…"
            />
            <Button type="submit">Go Live</Button>
          </form>
        </Card>

        {active && (
          <Card variant="glass" padding={20}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>{active.stream.title} <Badge variant={active.stream.status === 'LIVE' ? 'error' : 'default'}>{active.stream.status}</Badge></h2>
              {active.stream.status === 'LIVE' && <Button type="button" variant="danger" size="sm" onClick={() => void endStream()}>End Broadcast</Button>}
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
              Room: <code>{active.grant.roomName}</code> · Viewers: {active.stream.viewerCount}
            </p>
            {active.stream.replayUrl && <p style={{ fontSize: '0.84rem' }}>Replay URL: <code>{active.stream.replayUrl}</code></p>}
            <form onSubmit={sendChat} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <input
                style={{ flex: 1, padding: '9px 12px', borderRadius: 9, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--ink)' }}
                value={chatBody}
                onChange={(e) => setChatBody(e.target.value)}
                placeholder="Say something in live chat…"
              />
              <Button type="submit">Send</Button>
            </form>
            <ul style={{ listStyle: 'none', padding: 0, marginTop: 12, display: 'grid', gap: 6 }}>
              {chat.map((c) => <li key={c.id}><strong>@{c.senderId.slice(0, 8)}</strong>: {c.body}</li>)}
            </ul>
          </Card>
        )}

        <Card variant="flat" padding={18}>
          <h2>Live Now</h2>
          {loading ? <Spinner size="md" /> : streams.length === 0 ? <p>No active broadcasts right now.</p> : (
            <div style={{ display: 'grid', gap: 10 }}>
              {streams.map((s) => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, border: '1px solid var(--line)', borderRadius: 10 }}>
                  <div>
                    <strong>{s.title}</strong>
                    <small style={{ display: 'block', color: 'var(--muted)' }}>Host @{s.hostId.slice(0, 8)} · {s.viewerCount} watching</small>
                  </div>
                  <Button type="button" size="sm" onClick={() => void joinStream(s.id)}>Join</Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
