import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import s from './button.module.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary', size = 'md', loading, fullWidth,
  disabled, children, className, ...rest
}: ButtonProps) {
  const cls = [
    s['btn'], s[variant], s[size],
    fullWidth ? s['full'] : '',
    className ?? '',
  ].filter(Boolean).join(' ');

  return (
    <button
      className={cls}
      disabled={disabled || loading}
      aria-disabled={disabled || loading}
      aria-busy={loading}
      {...rest}
    >
      {loading && <span className={s['spinner']} aria-hidden="true" />}
      {children}
    </button>
  );
}
