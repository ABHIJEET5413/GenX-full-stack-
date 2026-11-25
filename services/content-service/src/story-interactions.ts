import type { z } from 'zod';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import type {
  createHighlightSchema,
  storyPollCreateSchema,
  storyPollVoteSchema,
  storyQuestionAnswerSchema,
  storyQuestionCreateSchema,
  storyReactionSchema,
  storyReplySchema,
} from '@genx/shared-types';
import { IdempotencyConflictError } from './repository.js';

export type StoryReactionInput = z.infer<typeof storyReactionSchema>;
export type StoryReplyInput = z.infer<typeof storyReplySchema>;
export type CreateStoryPoll = z.infer<typeof storyPollCreateSchema>;
export type VoteStoryPoll = z.infer<typeof storyPollVoteSchema>;
export type CreateStoryQuestion = z.infer<typeof storyQuestionCreateSchema>;
export type AnswerStoryQuestion = z.infer<typeof storyQuestionAnswerSchema>;
export type CreateHighlight = z.infer<typeof createHighlightSchema>;

export type HighlightSummary = { id: string; ownerId: string; title: string; coverMediaId: string | null; createdAt: Date; storyIds: string[] };
export type HighlightPage = { items: HighlightSummary[]; nextCursor?: string };

export class StoryNotFoundError extends Error { constructor() { super('Story was not found or expired'); } }
export class StoryForbiddenError extends Error { constructor() { super('Not permitted to access or modify this story'); } }
export class StickerNotFoundError extends Error { constructor() { super('Sticker was not found'); } }
export class InvalidPollOptionError extends Error { constructor() { super('Poll option index is out of range'); } }

export interface StoryInteractionRepository {
  react(userId: string, input: StoryReactionInput): Promise<void>;
  reply(senderId: string, input: StoryReplyInput): Promise<{ id: string; storyId: string; senderId: string; body: string; createdAt: Date }>;
  createPoll(authorId: string, input: CreateStoryPoll): Promise<{ id: string; storyId: string; question: string; options: string[] }>;
  votePoll(userId: string, input: VoteStoryPoll): Promise<{ pollId: string; counts: number[] }>;
  createQuestion(authorId: string, input: CreateStoryQuestion): Promise<{ id: string; storyId: string; prompt: string }>;
  answerQuestion(responderId: string, input: AnswerStoryQuestion): Promise<{ id: string; questionId: string; body: string; createdAt: Date }>;
  createHighlight(ownerId: string, input: CreateHighlight): Promise<HighlightSummary>;
  listHighlights(ownerId: string, cursor: string | undefined, limit: number): Promise<HighlightPage>;
  addHighlightItem(ownerId: string, highlightId: string, storyId: string, idempotencyKey: string): Promise<void>;
}

const decodeCursor = (cursor: string): { createdAt: Date; id: string } => {
  try {
    const [ts, id] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[];
    if (typeof ts !== 'string' || typeof id !== 'string') throw new Error();
    const createdAt = new Date(ts);
    if (Number.isNaN(createdAt.valueOf())) throw new Error();
    return { createdAt, id };
  } catch { throw new Error('INVALID_CURSOR'); }
};

export class PrismaStoryInteractionRepository implements StoryInteractionRepository {
  constructor(private readonly prisma: PrismaClient, private readonly now: () => Date = () => new Date()) {}

  async react(userId: string, input: StoryReactionInput): Promise<void> {
    await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.storyOperation.findUnique({ where: { authorId_idempotencyKey: { authorId: userId, idempotencyKey: input.idempotencyKey } } });
      if (prior) { if (prior.storyId === input.storyId && prior.action === 'REACT') return; throw new IdempotencyConflictError(); }
      const story = await db.story.findFirst({ where: { id: input.storyId, deletedAt: null, expiresAt: { gt: this.now() } }, select: { id: true, authorId: true } });
      if (!story) throw new StoryNotFoundError();
      await db.storyReaction.upsert({ where: { storyId_userId: { storyId: story.id, userId } }, create: { storyId: story.id, userId, emoji: input.emoji }, update: { emoji: input.emoji } });
      await db.storyOperation.create({ data: { authorId: userId, idempotencyKey: input.idempotencyKey, storyId: story.id, action: 'REACT' } });
      await db.outboxEvent.create({ data: { topic: 'content.story.reacted.v1', aggregateId: story.id, payload: { storyId: story.id, authorId: story.authorId, userId, emoji: input.emoji, idempotencyKey: input.idempotencyKey } } });
    });
  }

  async reply(senderId: string, input: StoryReplyInput): Promise<{ id: string; storyId: string; senderId: string; body: string; createdAt: Date }> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.storyReply.findUnique({ where: { senderId_idempotencyKey: { senderId, idempotencyKey: input.idempotencyKey } }, select: { id: true, storyId: true, senderId: true, body: true, createdAt: true } });
      if (prior) return prior;
      const story = await db.story.findFirst({ where: { id: input.storyId, deletedAt: null, expiresAt: { gt: this.now() } }, select: { id: true, authorId: true } });
      if (!story) throw new StoryNotFoundError();
      const created = await db.storyReply.create({ data: { storyId: story.id, senderId, body: input.body, idempotencyKey: input.idempotencyKey }, select: { id: true, storyId: true, senderId: true, body: true, createdAt: true } });
      await db.outboxEvent.create({ data: { topic: 'content.story.replied.v1', aggregateId: story.id, payload: { replyId: created.id, storyId: story.id, authorId: story.authorId, senderId, body: input.body, idempotencyKey: input.idempotencyKey } } });
      return created;
    });
  }

  async createPoll(authorId: string, input: CreateStoryPoll): Promise<{ id: string; storyId: string; question: string; options: string[] }> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.storyOperation.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const poll = await db.storyPoll.findFirst({ where: { storyId: prior.storyId }, orderBy: { createdAt: 'desc' } });
        if (poll) return { id: poll.id, storyId: poll.storyId, question: poll.question, options: poll.options as string[] };
      }
      const story = await db.story.findFirst({ where: { id: input.storyId, deletedAt: null }, select: { id: true, authorId: true } });
      if (!story) throw new StoryNotFoundError();
      if (story.authorId !== authorId) throw new StoryForbiddenError();
      const poll = await db.storyPoll.create({ data: { storyId: story.id, question: input.question, options: input.options } });
      await db.storyOperation.create({ data: { authorId, idempotencyKey: input.idempotencyKey, storyId: story.id, action: 'POLL_CREATE' } });
      return { id: poll.id, storyId: poll.storyId, question: poll.question, options: input.options };
    });
  }

  async votePoll(userId: string, input: VoteStoryPoll): Promise<{ pollId: string; counts: number[] }> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const poll = await db.storyPoll.findUnique({ where: { id: input.pollId }, include: { story: { select: { deletedAt: true, expiresAt: true } } } });
      if (!poll || poll.story.deletedAt || poll.story.expiresAt <= this.now()) throw new StickerNotFoundError();
      const opts = Array.isArray(poll.options) ? (poll.options as string[]) : [];
      if (input.optionIndex < 0 || input.optionIndex >= opts.length) throw new InvalidPollOptionError();
      const prior = await db.storyOperation.findUnique({ where: { authorId_idempotencyKey: { authorId: userId, idempotencyKey: input.idempotencyKey } } });
      if (!prior) {
        await db.storyPollVote.upsert({ where: { pollId_userId: { pollId: poll.id, userId } }, create: { pollId: poll.id, userId, optionIndex: input.optionIndex }, update: { optionIndex: input.optionIndex } });
        await db.storyOperation.create({ data: { authorId: userId, idempotencyKey: input.idempotencyKey, storyId: poll.storyId, action: 'POLL_VOTE' } });
      }
      const votes = await db.storyPollVote.findMany({ where: { pollId: poll.id }, select: { optionIndex: true } });
      const counts = opts.map((_, idx) => votes.filter((v) => v.optionIndex === idx).length);
      return { pollId: poll.id, counts };
    });
  }

  async createQuestion(authorId: string, input: CreateStoryQuestion): Promise<{ id: string; storyId: string; prompt: string }> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const story = await db.story.findFirst({ where: { id: input.storyId, deletedAt: null }, select: { id: true, authorId: true } });
      if (!story) throw new StoryNotFoundError();
      if (story.authorId !== authorId) throw new StoryForbiddenError();
      const prior = await db.storyOperation.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        const existing = await db.storyQuestion.findFirst({ where: { storyId: story.id }, orderBy: { createdAt: 'desc' } });
        if (existing) return { id: existing.id, storyId: existing.storyId, prompt: existing.prompt };
      }
      const question = await db.storyQuestion.create({ data: { storyId: story.id, prompt: input.prompt } });
      await db.storyOperation.create({ data: { authorId, idempotencyKey: input.idempotencyKey, storyId: story.id, action: 'QUESTION_CREATE' } });
      return { id: question.id, storyId: question.storyId, prompt: question.prompt };
    });
  }

  async answerQuestion(responderId: string, input: AnswerStoryQuestion): Promise<{ id: string; questionId: string; body: string; createdAt: Date }> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const existing = await db.storyQuestionAnswer.findUnique({ where: { responderId_idempotencyKey: { responderId, idempotencyKey: input.idempotencyKey } }, select: { id: true, questionId: true, body: true, createdAt: true } });
      if (existing) return existing;
      const question = await db.storyQuestion.findUnique({ where: { id: input.questionId }, include: { story: { select: { deletedAt: true, expiresAt: true } } } });
      if (!question || question.story.deletedAt || question.story.expiresAt <= this.now()) throw new StickerNotFoundError();
      return db.storyQuestionAnswer.create({ data: { questionId: question.id, responderId, body: input.body, idempotencyKey: input.idempotencyKey }, select: { id: true, questionId: true, body: true, createdAt: true } });
    });
  }

  async createHighlight(ownerId: string, input: CreateHighlight): Promise<HighlightSummary> {
    return this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      const prior = await db.storyOperation.findUnique({ where: { authorId_idempotencyKey: { authorId: ownerId, idempotencyKey: input.idempotencyKey } } });
      if (prior?.action === 'HIGHLIGHT_CREATE') {
        const hl = await db.storyHighlight.findFirst({ where: { ownerId }, orderBy: { createdAt: 'desc' }, include: { items: { orderBy: { ordinal: 'asc' }, select: { storyId: true } } } });
        if (hl) return { id: hl.id, ownerId: hl.ownerId, title: hl.title, coverMediaId: hl.coverMediaId, createdAt: hl.createdAt, storyIds: hl.items.map((i) => i.storyId) };
      }
      const uniqueStoryIds = [...new Set(input.storyIds)];
      const stories = await db.story.findMany({ where: { id: { in: uniqueStoryIds }, authorId: ownerId, deletedAt: null }, select: { id: true } });
      if (stories.length !== uniqueStoryIds.length) throw new StoryNotFoundError();
      const hl = await db.storyHighlight.create({
        data: { ownerId, title: input.title, coverMediaId: input.coverMediaId ?? null, items: { createMany: { data: uniqueStoryIds.map((storyId, ordinal) => ({ storyId, ordinal })) } } },
      });
      await db.storyOperation.create({ data: { authorId: ownerId, idempotencyKey: input.idempotencyKey, storyId: uniqueStoryIds[0]!, action: 'HIGHLIGHT_CREATE' } });
      return { id: hl.id, ownerId: hl.ownerId, title: hl.title, coverMediaId: hl.coverMediaId, createdAt: hl.createdAt, storyIds: uniqueStoryIds };
    });
  }

  async listHighlights(ownerId: string, cursor: string | undefined, limit: number): Promise<HighlightPage> {
    const key = cursor ? decodeCursor(cursor) : undefined;
    const rows = await this.prisma.storyHighlight.findMany({
      where: { ownerId, ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: limit + 1,
      include: { items: { orderBy: { ordinal: 'asc' }, select: { storyId: true } } },
    });
    const page = rows.slice(0, limit); const last = page.at(-1);
    return { items: page.map((h) => ({ id: h.id, ownerId: h.ownerId, title: h.title, coverMediaId: h.coverMediaId, createdAt: h.createdAt, storyIds: h.items.map((i) => i.storyId) })), ...(rows.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}) };
  }

  async addHighlightItem(ownerId: string, highlightId: string, storyId: string, idempotencyKey: string): Promise<void> {
    await this.prisma.$transaction(async (db: Prisma.TransactionClient) => {
      if (await db.storyOperation.findUnique({ where: { authorId_idempotencyKey: { authorId: ownerId, idempotencyKey } } })) return;
      const hl = await db.storyHighlight.findUnique({ where: { id: highlightId }, include: { items: { select: { ordinal: true, storyId: true } } } });
      if (!hl || hl.ownerId !== ownerId) throw new StoryForbiddenError();
      const story = await db.story.findFirst({ where: { id: storyId, authorId: ownerId, deletedAt: null }, select: { id: true } });
      if (!story) throw new StoryNotFoundError();
      if (!hl.items.some((i) => i.storyId === storyId)) {
        const nextOrdinal = hl.items.reduce((max, i) => Math.max(max, i.ordinal), -1) + 1;
        await db.storyHighlightItem.create({ data: { highlightId, storyId, ordinal: nextOrdinal } });
      }
      await db.storyOperation.create({ data: { authorId: ownerId, idempotencyKey, storyId, action: 'HIGHLIGHT_ADD' } });
    });
  }
}
