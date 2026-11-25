'use client';

import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { AppShell } from '../../../components/app-shell';
import { formatApiError } from '../../../lib/error-messages';
import { socialApi, type GameMatchRecord } from '../../../lib/social-api';
import styles from '../play.module.css';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export default function PlayMatchPage() {
  const { matchId } = useParams<{ matchId: string }>();
  const router = useRouter();
  const { addToast } = useToast();
  const [match, setMatch] = useState<GameMatchRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [wordGuess, setWordGuess] = useState('');
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [flappyTaps, setFlappyTaps] = useState('5,14,23,32');

  const refresh = async () => {
    if (!matchId) return;
    try {
      setMatch(await socialApi.getGameMatch(matchId));
      setError('');
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, [matchId]);

  const sendMove = async (action: Record<string, unknown>) => {
    if (!match) return;
    try {
      const updated = await socialApi.submitGameMove(match.id, action, match.turn);
      setMatch(updated);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const joinAs = async (role: 'PLAYER' | 'SPECTATOR') => {
    if (!match) return;
    try {
      setMatch(await socialApi.joinGameMatch(match.id, role));
      addToast('success', `Joined as ${role}.`);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const handleRematch = async () => {
    if (!match) return;
    try {
      const next = await socialApi.rematchGame(match.id);
      router.push(`/play/${next.id}`);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const submitWord = async (e: FormEvent) => {
    e.preventDefault();
    if (!wordGuess.trim()) return;
    await sendMove({ word: wordGuess.trim() });
    setWordGuess('');
  };

  const submitFlappy = async (e: FormEvent) => {
    e.preventDefault();
    const tapTicks = flappyTaps.split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n >= 0);
    await sendMove({ tapTicks });
  };

  return (
    <AppShell>
      <div className={styles.stack}>
        {loading ? <Spinner size="md" /> : error ? <p className={styles.error}>{error}</p> : match && (
          <>
            <Card variant="glass" padding={16}>
              <div className={styles.headerRow}>
                <div>
                  <h1>{match.kind}</h1>
                  <p>Mode: {match.mode} · Turn {match.turn} · Online: {match.presenceUserIds.length}</p>
                </div>
                <div className={styles.row}>
                  <Badge>{match.status}</Badge>
                  <Button size="sm" variant="secondary" onClick={() => void joinAs('PLAYER')}>Join Player</Button>
                  <Button size="sm" variant="ghost" onClick={() => void joinAs('SPECTATOR')}>Spectate</Button>
                  {match.status === 'COMPLETED' && <Button size="sm" onClick={() => void handleRematch()}>Rematch</Button>}
                </div>
              </div>
              {match.winnerId && <p>Winner: <strong>{match.winnerId}</strong> {match.eloDelta ? `(±${match.eloDelta} ELO)` : ''}</p>}
            </Card>

            {match.kind === 'TIC_TAC_TOE' && (
              <Card variant="flat" padding={16}>
                <div className={styles.tttGrid}>
                  {((match.state.board as Array<string | null>) ?? Array(9).fill(null)).map((cell, idx) => (
                    <button key={idx} type="button" className={styles.tttCell} onClick={() => void sendMove({ index: idx })}>
                      {cell ?? ''}
                    </button>
                  ))}
                </div>
              </Card>
            )}

            {match.kind === 'ROCK_PAPER_SCISSORS' && (
              <Card variant="flat" padding={16}>
                <div className={styles.row}>
                  {(['ROCK', 'PAPER', 'SCISSORS'] as const).map((choice) => (
                    <Button key={choice} onClick={() => void sendMove({ choice })}>{choice}</Button>
                  ))}
                </div>
                <pre>{JSON.stringify(match.state, null, 2)}</pre>
              </Card>
            )}

            {match.kind === 'GUESS_THE_WORD' && (
              <Card variant="flat" padding={16}>
                <form onSubmit={submitWord} className={styles.row}>
                  <input className={styles.input} maxLength={5} value={wordGuess} onChange={(e) => setWordGuess(e.target.value)} placeholder="5-letter word" />
                  <Button type="submit">Guess</Button>
                </form>
                <pre>{JSON.stringify(match.state, null, 2)}</pre>
              </Card>
            )}

            {match.kind === 'CHESS' && (
              <Card variant="flat" padding={16}>
                <p>{selectedSquare ? `Selected: ${selectedSquare}` : 'Click a source square then target square.'}</p>
                <div className={styles.chessBoard}>
                  {((match.state.board as Array<string | null>) ?? []).map((piece, idx) => {
                    const rank = 8 - Math.floor(idx / 8);
                    const file = FILES[idx % 8]!;
                    const sq = `${file}${rank}`;
                    const dark = (Math.floor(idx / 8) + (idx % 8)) % 2 === 1;
                    return (
                      <button
                        key={sq}
                        type="button"
                        className={`${styles.chessSquare} ${dark ? styles.darkSq : styles.lightSq} ${selectedSquare === sq ? styles.selectedSq : ''}`}
                        onClick={() => {
                          if (!selectedSquare) { setSelectedSquare(sq); return; }
                          const from = selectedSquare;
                          setSelectedSquare(null);
                          void sendMove({ from, to: sq });
                        }}
                      >
                        {piece ?? ''}
                      </button>
                    );
                  })}
                </div>
              </Card>
            )}

            {match.kind === 'LUDO' && (
              <Card variant="flat" padding={16}>
                <div className={styles.row}>
                  <Button onClick={() => void sendMove({ op: 'ROLL' })}>Roll Dice</Button>
                  {[0, 1, 2, 3].map((idx) => (
                    <Button key={idx} variant="secondary" onClick={() => void sendMove({ op: 'MOVE', tokenIndex: idx })}>
                      Move Token #{idx + 1}
                    </Button>
                  ))}
                </div>
                <pre>{JSON.stringify(match.state, null, 2)}</pre>
              </Card>
            )}

            {match.kind === 'FLAPPY_BIRD' && (
              <Card variant="flat" padding={16}>
                <form onSubmit={submitFlappy} className={styles.row}>
                  <input className={styles.input} value={flappyTaps} onChange={(e) => setFlappyTaps(e.target.value)} placeholder="Tap ticks e.g. 5,14,23" />
                  <Button type="submit">Submit Verified Run</Button>
                </form>
                <pre>{JSON.stringify(match.state, null, 2)}</pre>
              </Card>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
