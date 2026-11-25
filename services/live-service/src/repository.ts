export type LiveStreamRecord = {
  id: string;
  hostId: string;
  title: string;
  status: string;
  livekitRoomName: string;
  replayUrl: string | null;
  viewerCount: number;
  startedAt: Date;
  endedAt: Date | null;
};

export type LiveChatRecord = { id: string; streamId: string; senderId: string; body: string; createdAt: Date };
export type LiveStreamPage = { items: LiveStreamRecord[]; nextCursor?: string };
export type LiveChatPage = { items: LiveChatRecord[]; nextCursor?: string };

export class StreamNotFoundError extends Error { constructor() { super('Live stream not found'); } }
export class StreamForbiddenError extends Error { constructor() { super('Only the stream host can end the stream'); } }

export interface LiveRepository {
  startStream(hostId: string, title: string, idempotencyKey: string): Promise<LiveStreamRecord>;
  listActive(cursor: string | undefined, limit: number): Promise<LiveStreamPage>;
  endStream(hostId: string, streamId: string, replayUrl: string, idempotencyKey: string): Promise<LiveStreamRecord>;
  joinViewer(streamId: string): Promise<LiveStreamRecord>;
  postChat(senderId: string, streamId: string, body: string, idempotencyKey: string): Promise<LiveChatRecord>;
  listChat(streamId: string, cursor: string | undefined, limit: number): Promise<LiveChatPage>;
  isReady(): Promise<boolean>;
}

export class UnavailableLiveRepository implements LiveRepository {
  async startStream(): Promise<LiveStreamRecord> { throw new Error('LIVE_PERSISTENCE_UNAVAILABLE'); }
  async listActive(): Promise<LiveStreamPage> { throw new Error('LIVE_PERSISTENCE_UNAVAILABLE'); }
  async endStream(): Promise<LiveStreamRecord> { throw new Error('LIVE_PERSISTENCE_UNAVAILABLE'); }
  async joinViewer(): Promise<LiveStreamRecord> { throw new Error('LIVE_PERSISTENCE_UNAVAILABLE'); }
  async postChat(): Promise<LiveChatRecord> { throw new Error('LIVE_PERSISTENCE_UNAVAILABLE'); }
  async listChat(): Promise<LiveChatPage> { throw new Error('LIVE_PERSISTENCE_UNAVAILABLE'); }
  async isReady(): Promise<boolean> { return false; }
}
