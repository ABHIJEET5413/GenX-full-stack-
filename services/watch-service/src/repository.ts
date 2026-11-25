import type { z } from 'zod';
import type { createWatchPartySchema, watchPartyPlaybackSchema } from '@genx/shared-types';

export type CreateWatchPartyInput = z.infer<typeof createWatchPartySchema>;
export type WatchPartySyncInput = z.infer<typeof watchPartyPlaybackSchema>;

export type WatchPartyRecord = {
  id: string;
  hostId: string;
  title: string;
  sourceType: string;
  sourceUrl: string;
  status: string;
  positionMs: number;
  playbackRate: number;
  serverTimestampMs: number;
  version: number;
  createdAt: Date;
};

export type WatchPartyState = WatchPartyRecord & { effectivePositionMs: number; memberCount: number };
export type WatchPartyChatRecord = { id: string; partyId: string; senderId: string; body: string; createdAt: Date };
export type WatchPartyPage = { items: WatchPartyRecord[]; nextCursor?: string };
export type WatchChatPage = { items: WatchPartyChatRecord[]; nextCursor?: string };

export const computeEffectivePositionMs = (
  party: { status: string; positionMs: number; playbackRate: number; serverTimestampMs: number },
  nowMs: number,
): number => {
  if (party.status !== 'PLAYING') return party.positionMs;
  const elapsed = Math.max(0, nowMs - party.serverTimestampMs);
  return Math.round(party.positionMs + elapsed * party.playbackRate);
};

export class PartyNotFoundError extends Error { constructor() { super('Watch party not found'); } }
export class PartyHostOnlyError extends Error { constructor() { super('Only the host controls synchronized playback'); } }
export class PartyVersionConflictError extends Error { constructor() { super('Playback state version conflict'); } }

export interface WatchRepository {
  createParty(hostId: string, input: CreateWatchPartyInput): Promise<WatchPartyState>;
  listParties(cursor: string | undefined, limit: number): Promise<WatchPartyPage>;
  getParty(partyId: string): Promise<WatchPartyState | null>;
  joinParty(userId: string, partyId: string): Promise<WatchPartyState>;
  syncPlayback(hostId: string, partyId: string, input: WatchPartySyncInput): Promise<WatchPartyState>;
  postChat(senderId: string, partyId: string, body: string, idempotencyKey: string): Promise<WatchPartyChatRecord>;
  listChat(partyId: string, cursor: string | undefined, limit: number): Promise<WatchChatPage>;
  isReady(): Promise<boolean>;
}

export class UnavailableWatchRepository implements WatchRepository {
  async createParty(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async listParties(): Promise<WatchPartyPage> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async getParty(): Promise<WatchPartyState | null> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async joinParty(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async syncPlayback(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async postChat(): Promise<WatchPartyChatRecord> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async listChat(): Promise<WatchChatPage> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async isReady(): Promise<boolean> { return false; }
}
