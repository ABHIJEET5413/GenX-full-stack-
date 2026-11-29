import { type ReactNode, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import s from './modal.module.css';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dialog' | 'sheet';
  footer?: ReactNode;
  children: ReactNode;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.offsetParent !== null || element.getClientRects().length > 0,
  );
}

export function Modal({ open, onClose, title, size = 'md', variant = 'dialog', footer, children }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const restoreKeyboardFocusRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    restoreKeyboardFocusRef.current = false;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (!dialog.contains(document.activeElement)) {
        const focusables = getFocusableElements(dialog);
        (focusables[0] ?? dialog).focus();
      }
    });

    const handlePointerDown = () => {
      restoreKeyboardFocusRef.current = false;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      restoreKeyboardFocusRef.current = true;
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusables = getFocusableElements(dialog);
      if (focusables.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const index = active ? focusables.indexOf(active) : -1;

      if (index === -1 || !dialog.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && index === 0) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && index === focusables.length - 1) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (restoreKeyboardFocusRef.current) {
        previousFocusRef.current?.focus?.({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className={`${s['overlay']} ${variant === 'sheet' ? s['overlaySheet'] : ''}`}
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`${s['dialog']} ${s[size]} ${variant === 'sheet' ? s['sheet'] : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title ?? 'Dialog'}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className={s['header']}>
            <h2 className={s['title']}>{title}</h2>
            <button type="button" className={s['closeBtn']} onClick={onClose} aria-label="Close">×</button>
          </div>
        )}
        <div className={s['body']}>{children}</div>
        {footer && <div className={s['footer']}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
