import { vi, type Mock } from "vitest";

export interface TestUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  createdAt: string;
}

export interface TestPost {
  id: string;
  authorId: string;
  caption: string;
  mediaIds: string[];
  createdAt: string;
}

export interface TestMessage {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

const tag = (): string => Math.random().toString(36).slice(2, 10);
const now = (): string => new Date().toISOString();

export function createTestId(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function createTestUser(overrides?: Partial<TestUser>): TestUser {
  const t = tag();
  return {
    id: createTestId(),
    email: `user-${t}@example.test`,
    username: `user_${t}`,
    displayName: `Test User ${t}`,
    createdAt: now(),
    ...overrides,
  };
}

export function createTestPost(overrides?: Partial<TestPost>): TestPost {
  return { id: createTestId(), authorId: createTestId(), caption: `Test caption ${tag()}`, mediaIds: [], createdAt: now(), ...overrides };
}

export function createTestMessage(overrides?: Partial<TestMessage>): TestMessage {
  return { id: createTestId(), conversationId: createTestId(), senderId: createTestId(), body: `Test message ${tag()}`, createdAt: now(), ...overrides };
}

export async function waitFor<T>(fn: () => T | Promise<T>, timeout = 2000, interval = 25): Promise<T> {
  const deadline = Date.now() + timeout;
  while (true) {
    const value = await fn();
    if (value) return value;
    if (Date.now() >= deadline) throw new Error(`waitFor timed out after ${timeout}ms`);
    await new Promise<void>((resolve) => setTimeout(resolve, interval));
  }
}

export function createMockRepository<T>(methods: (keyof T)[]): Record<keyof T, Mock> {
  const repo = {} as Record<keyof T, Mock>;
  for (const method of methods) repo[method] = vi.fn();
  return repo;
}
