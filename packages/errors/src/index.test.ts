import { describe, expect, it } from "vitest";
import {
  AppError,
  badRequest,
  conflict,
  forbidden,
  internal,
  isAppError,
  notFound,
  serviceUnavailable,
  toHttpResponse,
  unauthorized,
} from "./index.js";

describe("@genx/errors", () => {
  it("creates structured errors from factory functions with proper codes and statusCodes", () => {
    const e404 = notFound("User", "usr_1");
    expect(e404).toBeInstanceOf(AppError);
    expect(e404.code).toBe("NOT_FOUND");
    expect(e404.statusCode).toBe(404);
    expect(e404.isOperational).toBe(true);
    expect(e404.message).toContain("User");
    expect(e404.message).toContain("usr_1");

    const e409 = conflict("Duplicate handle");
    expect(e409.code).toBe("CONFLICT");
    expect(e409.statusCode).toBe(409);

    const e400 = badRequest("Invalid input", { field: "email" });
    expect(e400.code).toBe("BAD_REQUEST");
    expect(e400.statusCode).toBe(400);
    expect(e400.details).toEqual({ field: "email" });

    const e401 = unauthorized();
    expect(e401.code).toBe("UNAUTHORIZED");
    expect(e401.statusCode).toBe(401);

    const e403 = forbidden();
    expect(e403.code).toBe("FORBIDDEN");
    expect(e403.statusCode).toBe(403);

    const e500 = internal();
    expect(e500.code).toBe("INTERNAL_ERROR");
    expect(e500.statusCode).toBe(500);
    expect(e500.isOperational).toBe(false);

    const e503 = serviceUnavailable();
    expect(e503.code).toBe("SERVICE_UNAVAILABLE");
    expect(e503.statusCode).toBe(503);
  });

  it("identifies AppError instances with isAppError", () => {
    expect(isAppError(notFound("Post", "1"))).toBe(true);
    expect(isAppError(new Error("plain error"))).toBe(false);
    expect(isAppError("string")).toBe(false);
    expect(isAppError(null)).toBe(false);
    expect(isAppError({ code: "NOT_FOUND", statusCode: 404 })).toBe(false);
  });

  it("serializes AppError to HTTP response", () => {
    const err = new AppError({
      code: "RATE_LIMITED",
      statusCode: 429,
      message: "Too many requests",
      requestId: "req_123",
    });
    expect(toHttpResponse(err)).toEqual({
      statusCode: 429,
      body: {
        code: "RATE_LIMITED",
        message: "Too many requests",
        requestId: "req_123",
      },
    });
  });
});
