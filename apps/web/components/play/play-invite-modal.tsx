'use client';

import { useEffect, useState } from 'react';
import { KeyRound, Search, Shuffle, UserPlus, Users } from 'lucide-react';
import { Avatar, Button, Modal, useToast } from '@genx/ui-kit';
import { playApi, type PlayGameKey, type PlayOnlinePlayerDto, type PlayRoomDto } from '../../lib/play-api';
import { socialApi } from '../../lib/social-api';
import type { SearchUserResult } from '../../lib/social-types';
import { useAuth } from '../app-providers';

export function PlayInviteModal({
  open,
  onClose,
  realm,
  gameKey,
  onlinePlayers,
  onRoomReady,
}: {
  open: boolean;
  onClose: () => void;
  realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
  gameKey: PlayGameKey;
  onlinePlayers: PlayOnlinePlayerDto[];
  onRoomReady: (room: PlayRoomDto) => void;
}) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchUserResult[]>([]);
  const [roomCode, setRoomCode] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [matching, setMatching] = useState(false);

  const onlineIds = new Set(onlinePlayers.map((p) => p.userId));
  const otherOnline = onlinePlayers.filter((p) => p.userId !== user?.id);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (!q) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      void socialApi
        .search(q, 'USERS')
        .then((res) => setResults((res.users ?? []).filter((u) => u.id !== user?.id)))
        .catch(() => setResults([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [open, query, user?.id]);

  const sendInvite = async (targetUserId: string, username: string) => {
    setBusyId(targetUserId);
    try {
      const { room } = await playApi.createRoom({
        realm,
        gameKey,
        inviteeUserId: targetUserId,
        ...(user?.username ? { fromUsername: user.username } : {}),
      });
      addToast('success', `Invited @${username} · Room ${room.code}`);
      onRoomReady(room);
      onClose();
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Could not send invite.');
    } finally {
      setBusyId(null);
    }
  };

  const joinByCode = async () => {
    if (!roomCode.trim()) return;
    setBusyId('join');
    try {
      const room = await playApi.joinRoom(roomCode.trim());
      addToast('success', `Joined room ${room.code}!`);
      onRoomReady(room);
      onClose();
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Room code not found.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRandomMatch = async () => {
    setMatching(true);
    try {
      const res = await playApi.matchmake({
        realm,
        gameKey,
        ...(user?.username ? { username: user.username } : {}),
      });
      addToast('success', res.matched ? `Matched into room ${res.room.code}!` : `Waiting in matchmaking room ${res.room.code}…`);
      onRoomReady(res.room);
      onClose();
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Matchmaking unavailable right now.');
    } finally {
      setMatching(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Invite Followers or Matchmake" size="md">
      <div style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button type="button" size="sm" loading={matching} onClick={() => void handleRandomMatch()}>
            <Shuffle size={14} aria-hidden="true" /> Random Match (Play Online)
          </Button>
          <div style={{ display: 'flex', gap: 6, flex: 1, minWidth: 180 }}>
            <input
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter 6-letter room code"
              maxLength={8}
              style={{
                flex: 1,
                height: 34,
                padding: '0 10px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                background: 'var(--bg)',
                color: 'var(--ink)',
                fontSize: '0.84rem',
              }}
            />
            <Button type="button" size="sm" variant="secondary" loading={busyId === 'join'} onClick={() => void joinByCode()}>
              <KeyRound size={13} aria-hidden="true" /> Join
            </Button>
          </div>
        </div>

        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: 11, color: 'var(--muted)' }} aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search followers by @username…"
            aria-label="Search followers to invite"
            style={{
              width: '100%',
              height: 36,
              padding: '0 12px 0 34px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              background: 'var(--bg)',
              color: 'var(--ink)',
              fontSize: '0.86rem',
            }}
          />
        </div>

        {query.trim() ? (
          <div style={{ display: 'grid', gap: 8 }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
              Followers &amp; Players
            </span>
            {results.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>No matching users found.</p>
            ) : (
              results.map((u) => (
                <div
                  key={u.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '8px 10px',
                    borderRadius: 12,
                    border: '1px solid var(--line)',
                    background: 'var(--bg)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <Avatar
                      size="sm"
                      name={u.name || u.username}
                      {...(u.avatarUrl ? { src: u.avatarUrl } : {})}
                      {...(onlineIds.has(u.id) ? { status: 'online' as const } : {})}
                    />
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: 'block', fontSize: '0.86rem' }}>@{u.username}</strong>
                      <span style={{ fontSize: '0.74rem', color: onlineIds.has(u.id) ? '#22f090' : 'var(--muted)' }}>
                        {onlineIds.has(u.id) ? 'Online in Play' : u.name || 'Offline in Play'}
                      </span>
                    </div>
                  </div>
                  <Button type="button" size="sm" loading={busyId === u.id} onClick={() => void sendInvite(u.id, u.username)}>
                    <UserPlus size={13} aria-hidden="true" /> Invite
                  </Button>
                </div>
              ))
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 700, color: '#22f090', textTransform: 'uppercase' }}>
              <Users size={13} aria-hidden="true" /> Online in Play Right Now ({otherOnline.length})
            </span>
            {otherOnline.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>
                No other players are inside Play right now. Search a follower above to send an invite or start a Random Match!
              </p>
            ) : (
              otherOnline.map((p) => (
                <div
                  key={p.userId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '8px 10px',
                    borderRadius: 12,
                    border: '1px solid var(--line)',
                    background: 'var(--bg)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar size="sm" name={p.displayName} {...(p.avatarUrl ? { src: p.avatarUrl } : {})} status="online" />
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.86rem' }}>@{p.username}</strong>
                      <span style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>{p.activity}</span>
                    </div>
                  </div>
                  <Button type="button" size="sm" loading={busyId === p.userId} onClick={() => void sendInvite(p.userId, p.username)}>
                    <UserPlus size={13} aria-hidden="true" /> Invite
                  </Button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
