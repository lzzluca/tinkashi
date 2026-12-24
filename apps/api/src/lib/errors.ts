export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const Errors = {
  badRequest: (message: string, details?: unknown) =>
    new AppError(400, message, details),
  unauthorized: (message = "Unauthorized") => new AppError(401, message),
  forbidden: (message: string) => new AppError(403, message),
  notFound: (message = "Not found") => new AppError(404, message),
  conflict: (message: string) => new AppError(409, message),
  /** A save that started from an older version of the row; `current` is the row as it is now. */
  stale: (current: unknown) =>
    new AppError(409, "This was changed somewhere else after it was loaded here.", { current }),
} as const;
