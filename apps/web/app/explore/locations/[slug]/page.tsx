'use client';

import { useParams } from 'next/navigation';
import { AppShell } from '../../../../components/app-shell';
import { ExploreCollectionView } from '../../../../components/explore/explore-collection-view';

export default function LocationExplorePage() {
  const params = useParams<{ slug: string }>();
  const raw = params?.slug ?? '';
  const decoded = decodeURIComponent(raw);

  return (
    <AppShell>
      <ExploreCollectionView mode="location" value={decoded} />
    </AppShell>
  );
}
