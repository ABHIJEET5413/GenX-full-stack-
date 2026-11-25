'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import {
  socialApi,
  type GameKind,
  type GameMatchRecord,
  type GameMode,
  type LeaderboardEntryRecord,
} from '../../lib/social-api';
import styles from './play.module.css';

const GAME_CATALOG: ReadonlyArray<{ kind: GameKind; label: string; desc: string }> = [
  { kind: 'TIC_TAC_TOE', label: 'Tic Tac Toe', desc: 'Classic 3x3 tactical duel' },
  { kind: 'ROCK_PAPER_SCISSORS', label: 'Rock Paper Scissors', desc: 'Best-of-3 with hidden commit' },
  { kind: 'GUESS_THE_WORD', label: 'Guess the Word', desc: '5-letter word puzzle in 6 tries' },
  { kind: 'CHESS', label: 'Chess', desc: 'Standard 8x8 rated strategy' },
  { kind: 'LUDO', label: 'Ludo', desc: 'Deterministic dice & race to home' },
  { kind: 'FLAPPY_BIRD', label: 'Flappy Bird', desc: 'Seeded physics sprint challenge' },
];

export default function PlayHubPage() {
  const { addToast } = useToast();
  const [kind, setKind] = useState<GameKind>('TIC_TAC_TOE');
  const [mode, setMode] = useState<GameMode>('PVP');
  const [opponentId, setOpponentId] = useState('');
  const [matches, setMatches] = useState<GameMatchRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (selectedKind: GameKind) => {
    setLoading(true);
    setError('');
    try {
      const [mRes, lRes] = await Promise.all([
        socialApi.listGameMatches(undefined, undefined, 20),
        socialApi.gameLeaderboard(selectedKind, undefined, 10),
      ]);
      setMatches(mRes.items);
      setLeaderboard(lRes.items);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(kind);
  }, [kind]);

  const createMatch = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const created = await socialApi.createGameMatch(kind, mode, opponentId.trim() || undefined);
      setMatches((prev) => [created, ...prev]);
      addToast('success', `${kind} match created.`);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <AppShell>
      <div className={styles.stack}>
        <div className={styles.headerRow}>
          <div>
            <h1>GenX Play Arena</h1>
            <p>Server-authoritative multiplayer games with Redis locks, ELO rankings & spectators.</p>
          </div>
          <Link href="/matchmaking"><Button variant="secondary">Explore Blind Date</Button></Link>
        </div>

        <div className={styles.gameGrid}>
          {GAME_CATALOG.map((item) => (
            <Card key={item.kind} variant={kind === item.kind ? 'glass' : 'flat'} padding={16}>
              <div className={styles.headerRow}>
                <strong>{item.label}</strong>
                {kind === item.kind && <Badge>Selected</Badge>}
              </div>
              <p>{item.desc}</p>
              <Button size="sm" variant={kind === item.kind ? 'primary' : 'ghost'} onClick={() => setKind(item.kind)}>
                Select
              </Button>
            </Card>
          ))}
        </div>

        <Card variant="flat" padding={16}>
          <form onSubmit={createMatch} className={styles.row}>
            <select className={styles.input} value={mode} onChange={(e) => setMode(e.target.value as GameMode)} aria-label="Game mode">
              <option value="PVP">PvP</option>
              <option value="RANKED">Ranked (ELO)</option>
              <option value="SOLO">Solo</option>
            </select>
            <input
              className={styles.input}
              placeholder="Optional opponent UUID"
              value={opponentId}
              onChange={(e) => setOpponentId(e.target.value)}
            />
            <Button type="submit">Start {kind} Match</Button>
          </form>
        </Card>

        {error && <p className={styles.error} role="alert">{error}</p>}

        {loading ? <Spinner size="md" /> : (
          <div className={styles.gameGrid}>
            <Card variant="flat" padding={16}>
              <h2>Active & Recent Matches</h2>
              <div className={styles.stack}>
                {matches.length === 0 ? <p>No matches yet. Start one above!</p> : matches.map((m) => (
                  <div key={m.id} className={styles.headerRow}>
                    <div>
                      <strong>{m.kind}</strong> · <Badge>{m.status}</Badge> · Turn {m.turn}
                    </div>
                    <Link href={`/play/${m.id}`}><Button size="sm">Open Arena</Button></Link>
                  </div>
                ))}
              </div>
            </Card>

            <Card variant="flat" padding={16}>
              <h2>{kind} ELO Leaderboard</h2>
              <div className={styles.stack}>
                {leaderboard.length === 0 ? <p>No rated matches completed yet.</p> : leaderboard.map((entry, idx) => (
                  <div key={entry.userId} className={styles.headerRow}>
                    <span>#{idx + 1} {entry.userId.slice(0, 8)}</span>
                    <strong>{entry.elo} ELO ({entry.wins}W / {entry.losses}L)</strong>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
}
