import s from './badge.module.css';

export interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'accent';
  dot?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'default', dot, children, className }: BadgeProps) {
  const cls = [s['badge'], s[variant], dot ? s['dot'] : '', className ?? ''].filter(Boolean).join(' ');
  return <span className={cls}>{dot ? null : children}</span>;
}
