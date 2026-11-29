import { useId } from 'react';
import s from './switch.module.css';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
  'aria-label': ariaLabel,
}: SwitchProps) {
  const id = useId();
  return (
    <div className={`${s['row']} ${className ?? ''}`}>
      {(label || description) && (
        <label htmlFor={id} className={s['meta']}>
          {label && <span className={s['label']}>{label}</span>}
          {description && <span className={s['desc']}>{description}</span>}
        </label>
      )}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`${s['track']} ${checked ? s['trackOn'] : ''}`}
      >
        <span className={`${s['thumb']} ${checked ? s['thumbOn'] : ''}`} aria-hidden="true" />
      </button>
    </div>
  );
}
