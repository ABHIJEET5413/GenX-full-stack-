'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type WatchPartyChatRecord, type WatchPartySourceType, type WatchPartyState } from '../../lib/social-api';

const youtubeEmbedUrl = (raw: string): string | null => {
  try {
    const u = new URL(raw);
    const id = u.hostname.includes('youtu.be') ? u.pathname.slice(1) : u.searchParams.get('v');
    return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
  } catch { return null; }
};

export default function WatchPartyPage() {
  const { addToast } = useToast();
  const [parties, setParties] = useState<WatchPartyState[]>([]);
  const [active, setActive] = useState<WatchPartyState | null>(null);
  const [chat, setChat] = useState<WatchPartyChatRecord[]>([]);
  const [title, setTitle] = useState('');
  const [sourceType, setSourceType] = useState<WatchPartySourceType>('YOUTUBE');
  const [sourceUrl, setSourceUrl] = useState('');
  const [chatBody, setChatBody] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await socialApi.listWatchParties(undefined, 20);
      setParties(res.items);
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const createParty = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !sourceUrl.trim()) return;
    try {
      const created = await socialApi.createWatchParty(title.trim(), sourceType, sourceUrl.trim());
      setActive(created);
      setTitle('');
      setSourceUrl('');
      addToast('success', 'Watch Party created.');
      await load();
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const join = async (partyId: string) => {
    try {
      const [party, chatPage] = await Promise.all([
        socialApi.joinWatchParty(partyId),
        socialApi.listWatchChat(partyId),
      ]);
      setActive(party);
      setChat(chatPage.items);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const sync = async (status: 'PLAYING' | 'PAUSED', positionMs: number) => {
    if (!active) return;
    try {
      const updated = await socialApi.syncWatchParty(active.id, {
        status,
        positionMs,
        playbackRate: active.playbackRate,
        expectedVersion: active.version,
      });
      setActive(updated);
      addToast('success', `Synced (${status} @ ${Math.round(updated.positionMs / 1000)}s)`);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const sendChat = async (e: FormEvent) => {
    e.preventDefault();
    if (!active || !chatBody.trim()) return;
    try {
      const msg = await socialApi.postWatchChat(active.id, chatBody.trim());
      setChat((prev) => [msg, ...prev]);
      setChatBody('');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const embed = active?.sourceType === 'YOUTUBE' ? youtubeEmbedUrl(active.sourceUrl) : null;

  return (
    <AppShell>
      <div style={{ display: 'grid', gap: 18 }}>
        <div>
          <Badge variant="accent">Server-Authoritative Sync · YouTube &amp; HLS/MP4</Badge>
          <h1 style={{ margin: '6px 0 0' }}>Watch Parties</h1>
        </div>

        <Card variant="glass" padding={18}>
          <form onSubmit={createParty} style={{ display: 'grid', gap: 10 }}>
            <input
              style={{ padding: '9px 12px', borderRadius: 9, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--ink)' }}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Party title (e.g. Cyberpunk Marathon)…"
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <select
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value as WatchPartySourceType)}
                style={{ padding: '9px 12px', borderRadius: 9, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--ink)' }}
              >
                <option value="YOUTUBE">YouTube</option>
                <option value="HLS">Owned HLS (.m3u8)</option>
                <option value="MP4">Owned MP4</option>
              </select>
              <input
                style={{ flex: 1, padding: '9px 12px', borderRadius: 9, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--ink)' }}
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=…"
              />
              <Button type="submit">Create Party</Button>
            </div>
          </form>
        </Card>

        {active && (
          <Card variant="glass" padding={20}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2>{active.title} <Badge variant="accent">{active.status} · v{active.version}</Badge></h2>
              <Button type="button" size="sm" variant="ghost" onClick={() => void join(active.id)}>Resync Clock</Button>
            </div>
            {embed ? (
              <iframe title={active.title} src={embed} style={{ width: '100%', height: 340, border: 0, borderRadius: 12 }} allowFullScreen />
            ) : (
              <video src={active.sourceUrl} controls style={{ width: '100%', maxHeight: 340, borderRadius: 12 }} />
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <Button type="button" size="sm" onClick={() => void sync('PLAYING', active.effectivePositionMs ?? active.positionMs)}>Play Sync</Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => void sync('PAUSED', active.effectivePositionMs ?? active.positionMs)}>Pause Sync</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => void sync('PLAYING', 0)}>Restart 0:00</Button>
              <small style={{ color: 'var(--muted)' }}>Server Pos: {Math.round((active.effectivePositionMs ?? active.positionMs) / 1000)}s</small>
            </div>
            <form onSubmit={sendChat} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <input
                style={{ flex: 1, padding: '9px 12px', borderRadius: 9, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--ink)' }}
                value={chatBody}
                onChange={(e) => setChatBody(e.target.value)}
                placeholder="Chat with the watch party…"
              />
              <Button type="submit">Send</Button>
            </form>
            <ul style={{ listStyle: 'none', padding: 0, marginTop: 10, display: 'grid', gap: 6 }}>
              {chat.map((c) => <li key={c.id}><strong>@{c.senderId.slice(0, 8)}</strong>: {c.body}</li>)}
            </ul>
          </Card>
        )}

        <Card variant="flat" padding={18}>
          <h2>Active Parties</h2>
          {loading ? <Spinner size="md" /> : parties.length === 0 ? <p>No active watch parties yet.</p> : (
            <div style={{ display: 'grid', gap: 10 }}>
              {parties.map((p) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, border: '1px solid var(--line)', borderRadius: 10 }}>
                  <div>
                    <strong>{p.title}</strong>
                    <small style={{ display: 'block', color: 'var(--muted)' }}>{p.sourceType} · {p.status}</small>
                  </div>
                  <Button type="button" size="sm" onClick={() => void join(p.id)}>Join Party</Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
