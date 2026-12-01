'use client';

import { useEffect, useState } from 'react';
import { Crown, Flame, Heart, Sparkles, Trophy, X } from 'lucide-react';
import { voiceApi, type VoiceRankingItemDto } from '../../lib/voice-api';
import sol from './voice-solaris.module.css';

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
    <div className={sol.modalOverlay} onClick={onClose} data-testid="voice-rankings-modal">
      <div className={sol.modalSheet} style={{ width: 'min(620px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Trophy size={18} color="#e5b869" /> Solaris Popularity Rankings
          </h2>
          <button type="button" className={sol.ghostBtn} onClick={onClose} aria-label="Close"><X size={15} /></button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className={sol.tabRail}>
            {([['PEOPLE', 'Top Stars', Crown], ['ROOMS', 'Top Halls', Sparkles], ['BONDS', 'Top Bonds', Heart]] as const).map(([k, label, Icon]) => (
              <button key={k} type="button" className={`${sol.tabPill} ${kind === k ? sol.tabPillActive : ''}`} onClick={() => setKind(k)}>
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            {(['HOUR', 'DAY', 'WEEK'] as const).map((w) => (
              <button key={w} type="button" className={`${sol.tagChip} ${windowKey === w ? sol.tagChipActive : ''}`} onClick={() => setWindowKey(w)}>
                {w === 'HOUR' ? 'Hour' : w === 'DAY' ? 'Today' : 'Week'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ height: 54, borderRadius: 14, background: 'rgba(255,255,255,0.05)' }} />
            <div style={{ height: 54, borderRadius: 14, background: 'rgba(255,255,255,0.05)' }} />
          </div>
        ) : items.length === 0 ? (
          <div className={sol.emptyCard} style={{ padding: 26 }}>
            <Flame size={24} color="#e5b869" />
            <span>No rankings yet for this window. Send a 3D gift or form a bond to claim #1!</span>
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
                  padding: '10px 14px',
                  borderRadius: 14,
                  background: item.rank <= 3 ? 'rgba(229,184,105,0.12)' : 'rgba(255,255,255,0.04)',
                  border: item.rank === 1 ? '1px solid rgba(229,184,105,0.52)' : '1px solid rgba(229,184,105,0.14)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span style={{ width: 28, textAlign: 'center', fontWeight: 900, color: item.rank === 1 ? '#f7dba0' : item.rank === 2 ? '#e2e8f0' : item.rank === 3 ? '#d97736' : '#94a3b8' }}>
                    #{item.rank}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'rgba(245,239,230,0.66)' }}>{item.subtitle}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#f7dba0' }}>{item.score.toLocaleString()}</span>
                  {kind === 'ROOMS' && onSelectRoom && (
                    <button type="button" className={sol.ghostBtn} style={{ height: 30, padding: '0 12px' }} onClick={() => { onSelectRoom(item.id); onClose(); }}>
                      Enter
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
