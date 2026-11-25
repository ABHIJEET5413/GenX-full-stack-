export interface AppErrorOptions {
  code: string;
  statusCode: number;
  message: string;
  details?: Record<string, unknown> | undefined;
  requestId?: string | undefined;
  isOperational?: boolean | undefined;
}

export interface HttpErrorResponse {
  statusCode: number;
  body: {
    code: string;
    message: string;
    requestId: string | undefined;
  };
}

/** Structured domain error carrying an HTTP status code and machine-readable code. */
export class AppError extends Error {
  readonly code: string;
  readonly statusCode: number;
  readonly details: Record<string, unknown> | undefined;
  readonly requestId: string | undefined;
  readonly isOperational: boolean;

  constructor(options: AppErrorOptions) {
    super(options.message);
    this.name = "AppError";
    this.code = options.code;
    this.statusCode = options.statusCode;
    this.details = options.details;
    this.requestId = options.requestId;
    this.isOperational = options.isOperational ?? true;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function notFound(resource: string, id: string): AppError {
  return new AppError({
    code: "NOT_FOUND",
    statusCode: 404,
    message: `${resource} '${id}' not found`,
  });
}

export function conflict(message: string): AppError {
  return new AppError({ code: "CONFLICT", statusCode: 409, message });
}

export function badRequest(message: string, details?: Record<string, unknown>): AppError {
  return new AppError({ code: "BAD_REQUEST", statusCode: 400, message, details });
}

export function unauthorized(message = "Unauthorized"): AppError {
  return new AppError({ code: "UNAUTHORIZED", statusCode: 401, message });
}

export function forbidden(message = "Forbidden"): AppError {
  return new AppError({ code: "FORBIDDEN", statusCode: 403, message });
}

export function internal(message = "Internal server error"): AppError {
  return new AppError({
    code: "INTERNAL_ERROR",
    statusCode: 500,
    message,
    isOperational: false,
  });
}

export function serviceUnavailable(message = "Service unavailable"): AppError {
  return new AppError({ code: "SERVICE_UNAVAILABLE", statusCode: 503, message });
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function toHttpResponse(error: AppError): HttpErrorResponse {
  return {
    statusCode: error.statusCode,
    body: {
      code: error.code,
      message: error.message,
      requestId: error.requestId,
    },
  };
}
