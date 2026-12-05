// ─── Base ─────────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// ─── Specific Error Classes ───────────────────────────────────────────────────

export class AuthError extends ApiError {
  constructor(message = "Authentication required") {
    super(message, 401);
    this.name = "AuthError";
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = "You do not have permission to perform this action") {
    super(message, 403);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends ApiError {
  constructor(message = "The requested resource was not found") {
    super(message, 404);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends ApiError {
  fields: Record<string, string>;

  constructor(message: string, fields: Record<string, string> = {}) {
    super(message, 400);
    this.name = "ValidationError";
    this.fields = fields;
  }
}

export class RateLimitError extends ApiError {
  constructor(message = "Too many requests — please wait a moment and try again") {
    super(message, 429);
    this.name = "RateLimitError";
  }
}

export class ServerError extends ApiError {
  constructor(message = "Something went wrong on our end", status = 500) {
    super(message, status);
    this.name = "ServerError";
  }
}

export class NetworkError extends Error {
  constructor(message = "Network error — please check your connection") {
    super(message);
    this.name = "NetworkError";
  }
}

// ─── Error Factory ────────────────────────────────────────────────────────────
// Maps HTTP status codes to typed error classes

export function createApiError(
  status: number,
  message: string,
  fields?: Record<string, string>
): ApiError {
  switch (status) {
    case 400:
      return new ValidationError(message, fields);
    case 401:
      return new AuthError(message);
    case 403:
      return new ForbiddenError(message);
    case 404:
      return new NotFoundError(message);
    case 429:
      return new RateLimitError(message);
    default:
      // Keep the real status: an unlisted 4xx is still a client error, not a
      // server failure (this decides whether the request gets retried).
      return status >= 500
        ? new ServerError(message, status)
        : new ApiError(message, status);
  }
}
