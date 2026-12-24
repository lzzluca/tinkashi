import { AppError } from "./errors.js";

/**
 * How often one client may ask, per route. A person never meets these; a
 * script does at once. Counted in the API's memory: one process, and a
 * restart forgets the counts.
 */
export const LIMITS = {
  /** Password guesses from one address, whatever the email. */
  loginPerAddress: { max: 10, timeWindow: "1 minute" },
  /** Password guesses on one account, whatever the address. */
  loginPerEmail: { max: 5, timeWindow: "1 minute" },
  /** New accounts from one address; a refused registration counts too. */
  registerPerAddress: { max: 10, timeWindow: "1 hour" },
  /** Saves of a provider key by one user: each makes the server call the provider with the key. */
  saveKeyPerUser: { max: 5, timeWindow: "1 minute" },
  /** Password attempts on the deletion of one account, by whoever holds its token. */
  deleteAccountPerUser: { max: 5, timeWindow: "1 minute" },
  /** Guesses of the current password on a change of password, by whoever holds the account's token. */
  changePasswordPerUser: { max: 5, timeWindow: "1 minute" },
  /** Chat turns of one user: each is a long request, a stream held open with database and model calls behind it. */
  chatPerUser: { max: 10, timeWindow: "1 minute" },
} as const;

/** The 429 every limiter answers with, in the API's `{ error }` shape. */
export function tooManyRequests(after: string): AppError {
  return new AppError(429, `Too many attempts. Try again in ${after}.`);
}
