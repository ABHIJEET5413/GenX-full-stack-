import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import s from './icon-button.module.css';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  tone?: 'default' | 'accent' | 'danger';
  size?: 'sm' | 'md';
  badgeCount?: number;
  badgeDot?: boolean;
  children: ReactNode;
}

export function IconButton({
  label,
  active = false,
  tone = 'default',
  size = 'md',
  badgeCount,
  badgeDot,
  children,
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  const cls = [
    s['btn'],
    s[size],
    active ? s['active'] : '',
    tone === 'accent' ? s['toneAccent'] : tone === 'danger' ? s['toneDanger'] : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={cls} aria-label={label} title={label} {...rest}>
      {children}
      {badgeCount !== undefined && badgeCount > 0 ? (
        <span className={s['badgeCount']} aria-hidden="true">
          {badgeCount > 99 ? '99+' : badgeCount}
        </span>
      ) : badgeDot ? (
        <span className={s['badgeDot']} aria-hidden="true" />
      ) : null}
    </button>
  );
}
