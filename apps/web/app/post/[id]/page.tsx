import { redirect } from 'next/navigation';

export default async function LegacyPostRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/p/${encodeURIComponent(id)}`);
}
