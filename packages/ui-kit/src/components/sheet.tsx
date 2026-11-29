import { type ReactNode } from 'react';
import { Modal } from './modal';
import s from './sheet.module.css';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg';
  footer?: ReactNode;
  children: ReactNode;
}

export function Sheet({ open, onClose, title, size = 'sm', footer, children }: SheetProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size={size}
      variant="sheet"
      {...(title !== undefined ? { title } : {})}
      {...(footer !== undefined ? { footer } : {})}
    >
      <div className={s['handleWrap']} aria-hidden="true">
        <span className={s['handle']} />
      </div>
      {children}
    </Modal>
  );
}
