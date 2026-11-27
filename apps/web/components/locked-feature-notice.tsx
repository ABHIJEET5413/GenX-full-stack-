'use client';

import Link from 'next/link';
import { Button, Card } from '@genx/ui-kit';
import { useLocale } from './app-providers';

export function LockedFeatureNotice({ feature }: { feature?: string }) {
  const { tr } = useLocale();
  return (
    <Card variant="glass" padding={28} style={{ display: 'grid', gap: 12, maxWidth: 520, margin: '24px auto' }}>
      <h2 style={{ margin: 0 }}>{feature ? `${feature} — ` : ''}{tr('guest.lockedPrompt')}</h2>
      <p style={{ margin: 0, color: 'var(--muted)' }}>{tr('guest.banner')}</p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Link href="/complete-account" style={{ textDecoration: 'none' }}>
          <Button>{tr('guest.completeButton')}</Button>
        </Link>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <Button variant="secondary">Return to public feed</Button>
        </Link>
      </div>
    </Card>
  );
}
