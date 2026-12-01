'use client';

import { useEffect, useState } from 'react';
import { Crown, Flame, Heart, Radio, Trophy, X } from 'lucide-react';
import { voiceApi, type VoiceRankingItemDto } from '../../lib/voice-api';
import s from './voice-lobby.module.css';

export function VoiceRankingsModal({
  open,
  onClose,
  onSelectRoom,
}: {
  open: boolean;
  onClose: () => void;
  onSelectRoom?: (roomId: string) => void;
}) {
  const [windowKey, setWindowKey] = useState<'HOUR' | 'DAY' | 'WEEK'>('DAY');
  const [kind, setKind] = useState<'PEOPLE' | 'ROOMS' | 'BONDS'>('PEOPLE');
  const [items, setItems] = useState<VoiceRankingItemDto[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    void voiceApi.getRankings(windowKey, kind, 15)
      .then((res) => { if (!cancelled) setItems(res.items); })
      .catch(() => { if (!cancelled) setItems([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [open, windowKey, kind]);

  if (!open) return null;

  return (
    <div className={s.modalBackdrop} onClick={onClose} data-testid="voice-rankings-modal">
      <div className={s.modalCard} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Trophy size={18} color="#fbbf24" /> Realm Popularity Rankings
          </h2>
          <button type="button" className={s.ghostBtn} onClick={onClose} aria-label="Close"><X size={15} /></button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {([['PEOPLE', 'Top Stars', Crown], ['ROOMS', 'Top Rooms', Radio], ['BONDS', 'Top Bonds', Heart]] as const).map(([k, label, Icon]) => (
              <button key={k} type="button" className={`${s.tabBtn} ${kind === k ? s.tabBtnActive : ''}`} onClick={() => setKind(k)}>
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            {(['HOUR', 'DAY', 'WEEK'] as const).map((w) => (
              <button key={w} type="button" className={`${s.tagChip} ${windowKey === w ? s.tagChipActive : ''}`} onClick={() => setWindowKey(w)}>
                {w === 'HOUR' ? 'This Hour' : w === 'DAY' ? 'Today' : 'This Week'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gap: 8 }}>
            <div className={s.skeletonCard} style={{ height: 54 }} />
            <div className={s.skeletonCard} style={{ height: 54 }} />
          </div>
        ) : items.length === 0 ? (
          <div className={s.emptyPanel} style={{ padding: 24 }}>
            <Flame size={24} color="#fbbf24" />
            <span>No rankings yet for this window. Send a gift or form a bond to claim #1!</span>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 14,
                  background: item.rank <= 3 ? 'rgba(251,191,36,0.1)' : 'rgba(255,255,255,0.04)',
                  border: item.rank === 1 ? '1px solid rgba(251,191,36,0.5)' : '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span style={{ width: 26, textAlign: 'center', fontWeight: 900, color: item.rank === 1 ? '#fbbf24' : item.rank === 2 ? '#e2e8f0' : item.rank === 3 ? '#f59e0b' : '#94a3b8' }}>
                    #{item.rank}
                  </span>
                  <div className={s.ownerAvatar} style={{ width: 36, height: 36, fontSize: '0.85rem' }}>
                    {item.avatarUrl ? <img src={item.avatarUrl} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : item.badgeEmoji}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.badgeEmoji} {item.title}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'rgba(226,232,240,0.68)' }}>{item.subtitle}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 900, fontSize: '0.84rem', color: '#fde68a' }}>{item.score.toLocaleString()}</span>
                  {kind === 'ROOMS' && onSelectRoom && (
                    <button type="button" className={s.ghostBtn} style={{ height: 30, padding: '0 10px' }} onClick={() => { onSelectRoom(item.id); onClose(); }}>
                      Visit
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
