import { useState, type ReactNode } from 'react';
import s from './tabs.module.css';

export interface TabItem { key: string; label: string; content: ReactNode }

export interface TabsProps {
  items: TabItem[];
  activeKey?: string;
  onChange?: (key: string) => void;
  className?: string;
}

export function Tabs({ items, activeKey, onChange, className }: TabsProps) {
  const [internal, setInternal] = useState(items[0]?.key ?? '');
  const current = activeKey ?? internal;

  const handleClick = (key: string) => {
    if (onChange) onChange(key);
    else setInternal(key);
  };

  return (
    <div className={className}>
      <div className={s['list']} role="tablist">
        {items.map(it => (
          <button
            key={it.key} role="tab" aria-selected={current === it.key}
            className={`${s['tab']} ${current === it.key ? s['active'] : ''}`}
            onClick={() => handleClick(it.key)}
          >
            {it.label}
          </button>
        ))}
      </div>
      <div className={s['panel']} role="tabpanel">
        {items.find(it => it.key === current)?.content}
      </div>
    </div>
  );
}
