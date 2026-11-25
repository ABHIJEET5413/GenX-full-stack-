'use client';

import Link from 'next/link';
import { Badge, Card } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { useLocale } from '../../components/app-providers';

export default function ExplorePlaceholderPage() {
  const { tr } = useLocale();
  return (
    <AppShell>
      <Card variant="glass" padding={28}>
        <Badge variant="accent">Phase 6 Ready</Badge>
        <h1>{tr('nav.explore')}</h1>
        <p>Stories, Reels, and topic discovery arrive in Wave 2 / Phase 6.</p>
        <Link href="/" style={{ color: 'var(--accent)', fontWeight: 600 }}>
          Return to {tr('nav.home')} →
        </Link>
      </Card>
    </AppShell>
  );
}
