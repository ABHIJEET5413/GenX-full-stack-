'use client';

import { useParams } from 'next/navigation';
import { PostModalView } from '../../../../components/post-modal/post-modal-view';

export default function InterceptedPostModalPage() {
  const params = useParams<{ postId: string }>();
  const postId = decodeURIComponent(params?.postId ?? '');
  if (!postId) return null;
  return <PostModalView postId={postId} isModal />;
}
