import { describe, expect, it } from "vitest";
import { buildCursorPage, decodeCursor, encodeCursor } from "./index.js";

describe("@genx/cursor", () => {
  it("encodes and decodes cursor fields roundtrip", () => {
    const createdAt = new Date("2026-11-26T00:00:00.000Z");
    const token = encodeCursor({ id: "post_123", seq: 42, createdAt });

    expect(token).not.toMatch(/[+/=]/);
    expect(decodeCursor<{ id: string; seq: number; createdAt: string }>(token)).toEqual({
      id: "post_123",
      seq: 42,
      createdAt: "2026-11-26T00:00:00.000Z",
    });
  });

  it("throws on invalid cursor input", () => {
    expect(() => decodeCursor("")).toThrow();
    expect(() => decodeCursor("not!valid!base64")).toThrow();
    expect(() => decodeCursor(encodeCursor({ ok: "x" }).slice(0, 1))).toThrow();

    const nonObject = btoa(JSON.stringify(["a", "b"])).replace(/=+$/, "");
    expect(() => decodeCursor(nonObject)).toThrow();
  });

  it("returns nextCursor when items exceed limit", () => {
    const rows = [
      { id: "1", score: 10 },
      { id: "2", score: 20 },
      { id: "3", score: 30 },
    ];
    const page = buildCursorPage(rows, 2, (row) => ({ id: row.id, score: row.score }));

    expect(page.items).toEqual([
      { id: "1", score: 10 },
      { id: "2", score: 20 },
    ]);
    expect(page.nextCursor).not.toBeNull();
    expect(decodeCursor<{ id: string; score: number }>(page.nextCursor!)).toEqual({
      id: "2",
      score: 20,
    });
  });

  it("returns null nextCursor when items are fewer than or equal to limit", () => {
    const rows = [
      { id: "1", score: 10 },
      { id: "2", score: 20 },
    ];

    expect(buildCursorPage(rows, 3, (row) => ({ id: row.id }))).toEqual({
      items: rows,
      nextCursor: null,
    });
    expect(buildCursorPage(rows, 2, (row) => ({ id: row.id }))).toEqual({
      items: rows,
      nextCursor: null,
    });
  });
});
