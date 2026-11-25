import { describe, expect, it } from "vitest";
import {
  createMockRepository,
  createTestId,
  createTestMessage,
  createTestPost,
  createTestUser,
  waitFor,
} from "./index.js";

describe("@genx/testing", () => {
  it("createTestId returns a UUID v4-style string", () => {
    const id = createTestId();
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(createTestId()).not.toBe(id);
  });

  it("createTestUser returns expected shape and applies overrides", () => {
    const user = createTestUser({ username: "alice" });
    expect(user).toEqual({
      id: expect.any(String),
      email: expect.stringContaining("@example.test"),
      username: "alice",
      displayName: expect.any(String),
      createdAt: expect.any(String),
    });
  });

  it("createTestPost and createTestMessage return expected shapes", () => {
    const post = createTestPost();
    expect(post.mediaIds).toEqual([]);
    expect(typeof post.authorId).toBe("string");

    const msg = createTestMessage({ body: "hello" });
    expect(msg.body).toBe("hello");
    expect(typeof msg.conversationId).toBe("string");
  });

  it("waitFor resolves when fn returns true", async () => {
    let attempts = 0;
    const result = await waitFor(() => {
      attempts += 1;
      return attempts >= 3;
    }, 500, 5);
    expect(result).toBe(true);
    expect(attempts).toBe(3);
  });

  it("createMockRepository stubs each requested method", () => {
    interface Repo {
      findById(id: string): Promise<string | null>;
      delete(id: string): Promise<void>;
    }
    const repo = createMockRepository<Repo>(["findById", "delete"]);
    repo.findById("123");
    expect(repo.findById).toHaveBeenCalledWith("123");
    expect(repo.delete).not.toHaveBeenCalled();
  });
});
