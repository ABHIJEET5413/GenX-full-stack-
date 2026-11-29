import { type ReactNode } from 'react';
import s from './menu.module.css';

export interface ActionMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  tone?: 'default' | 'danger' | 'accent';
  disabled?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

export interface ActionMenuProps {
  items: readonly ActionMenuItem[];
  ariaLabel?: string;
  className?: string;
}

export function ActionMenu({ items, ariaLabel = 'Actions', className }: ActionMenuProps) {
  return (
    <div className={`${s['menu']} ${className ?? ''}`} role="menu" aria-label={ariaLabel}>
      {items.map((item) => (
        <div key={item.id}>
          {item.dividerBefore && <div className={s['divider']} role="separator" />}
          <button
            type="button"
            role="menuitem"
            disabled={item.disabled}
            onClick={item.onSelect}
            className={`${s['item']} ${
              item.tone === 'danger' ? s['danger'] : item.tone === 'accent' ? s['accent'] : ''
            }`}
          >
            {item.icon && (
              <span className={s['icon']} aria-hidden="true">
                {item.icon}
              </span>
            )}
            <span className={s['label']}>{item.label}</span>
          </button>
        </div>
      ))}
    </div>
  );
}
