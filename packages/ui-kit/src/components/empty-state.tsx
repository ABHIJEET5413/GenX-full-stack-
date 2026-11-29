import { type ReactNode } from 'react';
import { AlertCircle, Inbox, Lock, WifiOff } from 'lucide-react';
import { Button } from './button';
import s from './empty-state.module.css';

export type EmptyStateVariant = 'empty' | 'error' | 'offline' | 'denied';

export interface EmptyStateProps {
  variant?: EmptyStateVariant;
  icon?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryAction?: ReactNode;
  className?: string;
}

const DEFAULT_ICONS: Record<EmptyStateVariant, ReactNode> = {
  empty: <Inbox size={26} strokeWidth={1.6} />,
  error: <AlertCircle size={26} strokeWidth={1.6} />,
  offline: <WifiOff size={26} strokeWidth={1.6} />,
  denied: <Lock size={26} strokeWidth={1.6} />,
};

export function EmptyState({
  variant = 'empty',
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={`${s['wrap']} ${s[variant]} ${className ?? ''}`}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      <div className={s['iconCircle']} aria-hidden="true">
        {icon ?? DEFAULT_ICONS[variant]}
      </div>
      <h3 className={s['title']}>{title}</h3>
      {description && <p className={s['desc']}>{description}</p>}
      {(actionLabel || secondaryAction) && (
        <div className={s['actions']}>
          {actionLabel && onAction && (
            <Button type="button" variant={variant === 'error' ? 'primary' : 'secondary'} size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
