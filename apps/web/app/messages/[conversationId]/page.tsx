import { DmShell } from '../../../components/dm-shell';

export default async function ConversationPage({
  params,
  searchParams,
}: {
  params: Promise<{ conversationId: string }>;
  searchParams: Promise<{ to?: string; username?: string; name?: string }>;
}) {
  const { conversationId } = await params;
  const query = await searchParams;
  return (
    <DmShell
      initialFolder="inbox"
      conversationId={conversationId}
      draftTarget={
        conversationId === 'new' && query.to
          ? {
              id: query.to,
              ...(query.username ? { username: query.username } : {}),
              ...(query.name ? { name: query.name } : {}),
            }
          : null
      }
    />
  );
}
