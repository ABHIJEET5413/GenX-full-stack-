'use client';

import { useParams } from 'next/navigation';
import { AppShell } from '../../../../components/app-shell';
import { ExploreCollectionView } from '../../../../components/explore/explore-collection-view';

export default function HashtagExplorePage() {
  const params = useParams<{ tag: string }>();
  const raw = params?.tag ?? '';
  const decoded = decodeURIComponent(raw);

  return (
    <AppShell>
      <ExploreCollectionView mode="hashtag" value={decoded} />
    </AppShell>
  );
}
