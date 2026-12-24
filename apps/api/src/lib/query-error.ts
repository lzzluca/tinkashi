import { DrizzleQueryError } from "drizzle-orm";

/**
 * What the database said, without the query around it. Drizzle wraps a failed
 * query in an error whose message holds the query's parameters: a scene's
 * text, an email, a password's hash. No log may keep those, and a caller that
 * reads the driver's code needs the driver's error.
 */
export const driverError = (err: unknown): unknown =>
  err instanceof DrizzleQueryError ? (err.cause ?? new Error("A query failed.")) : err;

/** How a log writes an error: its own fields, name, message and stack, a failed query's as the driver's error. */
export function errorForLog(err: unknown): { type: string; message: string; stack: string } {
  const shown = driverError(err);
  if (!(shown instanceof Error)) return { type: "unknown", message: String(shown), stack: "" };
  return { ...shown, type: shown.name, message: shown.message, stack: shown.stack ?? "" };
}
