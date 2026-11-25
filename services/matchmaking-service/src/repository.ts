export type BlindDateStatus = 'CHATTING' | 'PARTIAL_REVEAL' | 'MUTUAL_REVEAL' | 'EXPIRED' | 'SKIPPED';

export type QueueEntry = {
  userId: string;
  interests: string[];
  age: number;
  minAge: number;
  maxAge: number;
  blockedUserIds: string[];
  joinedAt: number;
};

export type CompatibilityResult = {
  score: number;
  sharedInterests: string[];
};

export const computeCompatibility = (a: QueueEntry, b: QueueEntry): CompatibilityResult | null => {
  if (a.userId === b.userId) return null;
  if (a.blockedUserIds.includes(b.userId) || b.blockedUserIds.includes(a.userId)) return null;
  if (a.age < b.minAge || a.age > b.maxAge) return null;
  if (b.age < a.minAge || b.age > a.maxAge) return null;

  const aSet = new Set(a.interests.map((i) => i.toLowerCase()));
  const sharedInterests = b.interests.filter((i) => aSet.has(i.toLowerCase()));
  if (sharedInterests.length === 0) return null;

  const unionSize = new Set([...a.interests, ...b.interests].map((i) => i.toLowerCase())).size;
  const score = Math.round((sharedInterests.length / unionSize) * 100) / 100;
  return { score, sharedInterests };
};

export type BlindDateSessionView = {
  id: string;
  status: BlindDateStatus;
  compatibilityScore: number;
  participantIds: string[];
  revealedUserIds: string[];
  createdAt: string;
};

export type BlindDateMessageView = {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
};

export class SessionNotFoundError extends Error {
  constructor() { super('Blind date session not found'); this.name = 'SessionNotFoundError'; }
}

export class SessionAccessError extends Error {
  constructor(message = 'Not a participant in this session') { super(message); this.name = 'SessionAccessError'; }
}

export class AlreadyRevealedError extends Error {
  constructor() { super('Already revealed in this session'); this.name = 'AlreadyRevealedError'; }
}

export type MatchmakingRepository = {
  isReady(): Promise<boolean>;
  joinQueue(prefs: QueueEntry, idempotencyKey: string): Promise<BlindDateSessionView | { queued: true }>;
  getSession(userId: string, sessionId: string): Promise<BlindDateSessionView>;
  sendChat(userId: string, sessionId: string, body: string, idempotencyKey: string): Promise<BlindDateMessageView>;
  reveal(userId: string, sessionId: string, idempotencyKey: string): Promise<BlindDateSessionView>;
  skipSession(userId: string, sessionId: string, idempotencyKey: string): Promise<BlindDateSessionView>;
};
