import s from './spinner.module.css';

export interface SpinnerProps { size?: 'sm' | 'md' | 'lg'; className?: string }

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return <span className={`${s['spinner']} ${s[size]} ${className ?? ''}`} role="status" aria-label="Loading" />;
}
