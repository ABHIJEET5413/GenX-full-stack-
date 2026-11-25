import { type ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import s from './modal.module.css';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg';
  footer?: ReactNode;
  children: ReactNode;
}

export function Modal({ open, onClose, title, size = 'md', footer, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className={s['overlay']} onClick={onClose} role="presentation">
      <div
        className={`${s['dialog']} ${s[size]}`}
        role="dialog"
        aria-modal="true"
        aria-label={title ?? 'Dialog'}
        onClick={e => e.stopPropagation()}
      >
        {title && (
          <div className={s['header']}>
            <h2 className={s['title']}>{title}</h2>
            <button className={s['closeBtn']} onClick={onClose} aria-label="Close">×</button>
          </div>
        )}
        <div className={s['body']}>{children}</div>
        {footer && <div className={s['footer']}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
