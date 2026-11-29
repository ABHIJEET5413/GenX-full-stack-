import { useState } from 'react';
import { Plus } from 'lucide-react';
import s from './avatar.module.css';

export type AvatarRing = 'none' | 'unseen' | 'seen' | 'close-friends';

export interface AvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'offline';
  online?: boolean;
  storyRing?: boolean;
  ring?: AvatarRing;
  showAddBadge?: boolean;
  className?: string;
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('');
}

export function Avatar({
  src,
  alt,
  name,
  size = 'md',
  status,
  online,
  storyRing,
  ring,
  showAddBadge = false,
  className,
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const sz = s[size]!;
  const effectiveRing: AvatarRing = ring ?? (storyRing ? 'unseen' : 'none');
  const effectiveStatus = status ?? (online ? 'online' : undefined);

  const inner =
    src && !failed ? (
      <img
        className={`${s['img']} ${sz}`}
        src={src}
        alt={alt ?? name ?? ''}
        onError={() => setFailed(true)}
      />
    ) : (
      <span className={`${s['fallback']} ${sz}`}>{name ? initials(name) : '?'}</span>
    );

  const ringClass =
    effectiveRing === 'unseen'
      ? s['ringUnseen']
      : effectiveRing === 'seen'
        ? s['ringSeen']
        : effectiveRing === 'close-friends'
          ? s['ringCloseFriends']
          : '';

  return (
    <span className={`${s['wrap']} ${className ?? ''}`}>
      {effectiveRing !== 'none' ? (
        <span className={`${s['ring']} ${ringClass}`}>
          <span className={s['ringGap']}>{inner}</span>
        </span>
      ) : (
        inner
      )}
      {effectiveStatus && <span className={`${s['dot']} ${s[effectiveStatus]}`} aria-hidden="true" />}
      {showAddBadge && (
        <span className={s['addBadge']} aria-hidden="true">
          <Plus size={11} strokeWidth={2.8} />
        </span>
      )}
    </span>
  );
}
