'use client';

import { useState } from 'react';
import { type Theme, useTheme } from '@genx/ui-kit';
import { DesignSystemGallery } from '../../components/design-system/design-system-gallery';
import { SampleHomePreview } from '../../components/design-system/sample-home-preview';
import s from '../../components/design-system/design-system.module.css';

const THEME_OPTIONS: ReadonlyArray<{ id: Theme; label: string }> = [
  { id: 'dark', label: 'Obsidian' },
  { id: 'light', label: 'Alabaster' },
  { id: 'neon', label: 'Neon' },
  { id: 'cyberpunk', label: 'Cyber' },
  { id: 'system', label: 'System' },
];

export default function DesignSystemPage() {
  const { theme, setTheme } = useTheme();
  const [view, setView] = useState<'gallery' | 'home'>('gallery');

  return (
    <div className={s['page']}>
      <header className={s['topBar']}>
        <div className={s['topBarInner']}>
          <div className={s['brandGroup']}>
            <span className={s['wordmark']}>
              GenX<i>.</i>
            </span>
            <div className={s['seg']} role="tablist" aria-label="Preview view">
              <button
                type="button"
                role="tab"
                aria-selected={view === 'gallery'}
                className={`${s['segBtn']} ${view === 'gallery' ? s['segBtnActive'] : ''}`}
                onClick={() => setView('gallery')}
              >
                Design System Gallery
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === 'home'}
                className={`${s['segBtn']} ${view === 'home' ? s['segBtnActive'] : ''}`}
                onClick={() => setView('home')}
              >
                Sample Home Screen
              </button>
            </div>
          </div>

          <div className={s['controls']} role="group" aria-label="Theme switcher">
            <div className={s['seg']}>
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={theme === opt.id}
                  className={`${s['segBtn']} ${theme === opt.id ? s['segBtnActive'] : ''}`}
                  onClick={() => setTheme(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {view === 'gallery' ? <DesignSystemGallery /> : <SampleHomePreview />}
    </div>
  );
}
