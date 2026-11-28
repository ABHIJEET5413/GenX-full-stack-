import { DmShell } from '../../components/dm-shell';

export default function MessagesInboxPage() {
  return <DmShell initialFolder="inbox" conversationId={null} />;
}
