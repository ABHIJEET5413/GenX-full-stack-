import { type HTMLAttributes, type ReactNode } from 'react';
import s from './card.module.css';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'flat' | 'elevated' | 'glass';
  padding?: number | string;
  interactive?: boolean;
  children: ReactNode;
}

export function Card({ variant = 'flat', padding = 16, interactive, children, className, style, ...rest }: CardProps) {
  const cls = [s['card'], s[variant], interactive ? s['interactive'] : '', className ?? ''].filter(Boolean).join(' ');
  return (
    <div className={cls} style={{ padding, ...style }} {...rest}>
      {children}
    </div>
  );
}
