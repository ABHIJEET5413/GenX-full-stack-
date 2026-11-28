'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../components/app-providers';
import { AppShell, LockedFeatureNotice } from '../../components/app-shell';

export default function PrivacyRedirectPage() {
  const router = useRouter();
  const { authStatus, user } = useAuth();

  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    if (user?.accountType === 'NORMAL') {
      router.replace('/settings');
    }
  }, [authStatus, user, router]);

  if (authStatus === 'authenticated' && user?.accountType === 'ANONYMOUS') {
    return (
      <AppShell>
        <LockedFeatureNotice feature="Settings & privacy" />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div style={{ padding: 32, textAlign: 'center', color: 'var(--muted)' }}>Opening settings…</div>
    </AppShell>
  );
}
