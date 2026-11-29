'use client';

import { useParams } from 'next/navigation';
import { AppShell } from '../../../components/app-shell';
import { PostModalView } from '../../../components/post-modal/post-modal-view';

export default function StandalonePostPage() {
  const params = useParams<{ postId: string }>();
  const postId = decodeURIComponent(params?.postId ?? '');
  return (
    <AppShell>
      {postId ? <PostModalView postId={postId} isModal showMobileMedia /> : null}
    </AppShell>
  );
}
