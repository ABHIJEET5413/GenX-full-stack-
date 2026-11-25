export type CursorValue = string | number | Date;

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

export function encodeCursor(fields: Record<string, CursorValue>): string {
  const bytes = new TextEncoder().encode(JSON.stringify(fields));
  const binary = Array.from(bytes, (b) => String.fromCharCode(b)).join("");
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeCursor<T extends Record<string, unknown>>(cursor: string): T {
  if (!cursor || !/^[A-Za-z0-9_-]+$/.test(cursor)) {
    throw new Error("Invalid cursor");
  }
  const padded = cursor
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(cursor.length / 4) * 4, "=");
  const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
  const parsed: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Invalid cursor");
  }
  return parsed as T;
}

export function buildCursorPage<T>(
  items: T[],
  limit: number,
  getCursorFields: (item: T) => Record<string, CursorValue>,
): CursorPage<T> {
  const hasMore = limit > 0 && items.length > limit;
  const pageItems = limit > 0 ? items.slice(0, limit) : [];
  const lastItem = pageItems[pageItems.length - 1];
  const nextCursor = hasMore && lastItem !== undefined ? encodeCursor(getCursorFields(lastItem)) : null;
  return { items: pageItems, nextCursor };
}
