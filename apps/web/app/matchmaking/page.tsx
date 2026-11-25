'use client';

import { FormEvent, useState } from 'react';
import { Badge, Button, Card, useToast } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type BlindDateMessageRecord, type BlindDateSessionRecord } from '../../lib/social-api';
import styles from '../play/play.module.css';

export default function MatchmakingPage() {
  const { addToast } = useToast();
  const [interests, setInterests] = useState('music, coffee, design');
  const [age, setAge] = useState(25);
  const [minAge, setMinAge] = useState(21);
  const [maxAge, setMaxAge] = useState(30);
  const [queued, setQueued] = useState(false);
  const [session, setSession] = useState<BlindDateSessionRecord | null>(null);
  const [messages, setMessages] = useState<BlindDateMessageRecord[]>([]);
  const [chatText, setChatText] = useState('');

  const joinQueue = async (e: FormEvent) => {
    e.preventDefault();
    const list = interests.split(',').map((s) => s.trim()).filter(Boolean);
    if (list.length === 0) { addToast('error', 'Enter at least one interest.'); return; }
    try {
      const res = await socialApi.joinBlindDateQueue({ interests: list, age, minAge, maxAge });
      if ('queued' in res) {
        setQueued(true);
        addToast('info', 'Added to blind-date queue. Waiting for compatible match.');
      } else {
        setQueued(false);
        setSession(res);
        addToast('success', `Matched! Compatibility ${(res.compatibilityScore * 100).toFixed(0)}%`);
      }
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const sendChat = async (e: FormEvent) => {
    e.preventDefault();
    if (!session || !chatText.trim()) return;
    try {
      const msg = await socialApi.sendBlindDateChat(session.id, chatText.trim());
      setMessages((prev) => [...prev, msg]);
      setChatText('');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const reveal = async () => {
    if (!session) return;
    try {
      const updated = await socialApi.revealBlindDate(session.id);
      setSession(updated);
      addToast('success', updated.status === 'MUTUAL_REVEAL' ? 'Mutual reveal unlocked!' : 'Reveal requested.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const skip = async () => {
    if (!session) return;
    try {
      const updated = await socialApi.skipBlindDate(session.id);
      setSession(updated);
      addToast('info', 'Session skipped.');
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <AppShell>
      <div className={styles.stack}>
        <h1>Explore Blind-Date Matchmaking</h1>
        <p>Match anonymously by shared interests and compatibility policy, chat first, then reveal mutually.</p>

        <Card variant="glass" padding={16}>
          <form onSubmit={joinQueue} className={styles.row}>
            <input className={styles.input} value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="Comma-separated interests" />
            <input className={styles.input} type="number" min={18} max={120} value={age} onChange={(e) => setAge(Number(e.target.value))} aria-label="Your age" />
            <input className={styles.input} type="number" min={18} max={120} value={minAge} onChange={(e) => setMinAge(Number(e.target.value))} aria-label="Minimum age" />
            <input className={styles.input} type="number" min={18} max={120} value={maxAge} onChange={(e) => setMaxAge(Number(e.target.value))} aria-label="Maximum age" />
            <Button type="submit">{queued ? 'Searching Queue…' : 'Find Blind Match'}</Button>
          </form>
        </Card>

        {session && (
          <Card variant="flat" padding={16}>
            <div className={styles.headerRow}>
              <div>
                <strong>Blind Date Session</strong> · Compatibility {(session.compatibilityScore * 100).toFixed(0)}%
              </div>
              <div className={styles.row}>
                <Badge>{session.status}</Badge>
                <Button size="sm" onClick={() => void reveal()} disabled={session.status === 'SKIPPED'}>Reveal Identity</Button>
                <Button size="sm" variant="ghost" onClick={() => void skip()}>Skip</Button>
              </div>
            </div>

            {session.status === 'MUTUAL_REVEAL' && (
              <p>Revealed participants: {session.revealedUserIds.join(', ')}</p>
            )}

            <div className={styles.chatList}>
              {messages.map((m) => (
                <div key={m.id} className={styles.chatItem}>
                  <strong>{session.status === 'MUTUAL_REVEAL' ? m.senderId.slice(0, 8) : 'Anonymous'}:</strong> {m.body}
                </div>
              ))}
            </div>

            <form onSubmit={sendChat} className={styles.row}>
              <input className={styles.input} value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Say hello anonymously…" />
              <Button type="submit">Send</Button>
            </form>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
