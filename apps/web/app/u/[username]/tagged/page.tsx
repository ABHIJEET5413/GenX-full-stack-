'use client';

import { useParams } from 'next/navigation';
import { ProfileView } from '../../../../components/profile-view';

export default function UserProfileTaggedPage() {
  const params = useParams<{ username: string }>();
  const username = decodeURIComponent(params?.username ?? '');
  return <ProfileView identifier={username} tab="tagged" />;
}
