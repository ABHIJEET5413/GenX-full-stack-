import { useState } from 'react';
import s from './avatar.module.css';

export interface AvatarProps {
  src?: string; alt?: string; name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'offline';
  storyRing?: boolean;
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('');
}

export function Avatar({ src, alt, name, size = 'md', status, storyRing }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const sz = s[size]!;

  const inner = src && !failed
    ? <img className={`${s['img']} ${sz}`} src={src} alt={alt ?? name ?? ''} onError={() => setFailed(true)} />
    : <span className={`${s['fallback']} ${sz}`}>{name ? initials(name) : '?'}</span>;

  return (
    <span className={s['wrap']}>
      {storyRing ? <span className={s['ring']}>{inner}</span> : inner}
      {status && <span className={`${s['dot']} ${s[status]}`} />}
    </span>
  );
}
