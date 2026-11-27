'use client';

import Link from 'next/link';
import { Button, Card } from '@genx/ui-kit';
import { type Theme, useTheme } from '@genx/ui-kit';
import { useLocale } from './app-providers';
import styles from './auth-gate.module.css';

const THEME_OPTIONS: readonly Theme[] = ['dark', 'neon', 'cyberpunk', 'light', 'system'];

export function AuthGate() {
  const { theme, setTheme } = useTheme();
  const { locale, toggleLocale, tr } = useLocale();

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/" aria-label="GenX home">
          <span>G</span>enX<i>·</i>
        </Link>
        <div className={styles.controls}>
          <select
            aria-label="Theme selector"
            className={styles.select}
            value={theme}
            onChange={(event) => setTheme(event.target.value as Theme)}
          >
            {THEME_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {tr(`themes.${option}`)}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={styles.toggleBtn}
            onClick={toggleLocale}
            aria-label={locale === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
          >
            {locale === 'en' ? 'EN / हि' : 'हि / EN'}
          </button>
        </div>
      </header>

      <main className={styles.center}>
        <Card variant="glass" padding={32} className={styles.card} aria-labelledby="gate-title">
          <p className={styles.kicker}>{tr('gate.kicker')}</p>
          <h1 id="gate-title">{tr('gate.title')}</h1>
          <p className={styles.subtitle}>{tr('gate.subtitle')}</p>

          <div className={styles.actions}>
            <Link href="/register" className={styles.ctaLink}>
              <Button fullWidth>{tr('auth.createAccount')}</Button>
            </Link>
            <Link href="/login" className={styles.ctaLink}>
              <Button variant="secondary" fullWidth>{tr('auth.signIn')}</Button>
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
