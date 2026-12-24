/**
 * The paths that grow slow with the size of a book or the number of users,
 * each with the time past which it is logged (GitHub issue #305). Nothing is
 * optimised blind: a path is measured where it runs, and one that is slow
 * says so in the API's log under a fixed word, `slow: <path>`, which
 * `deploy/slow-paths.sh` counts once a day.
 *
 * Each number comes from a measure of 2026-12-02 on the public server's own
 * machine, the test database holding a book of 600 KB (120 scenes) and one of
 * 2.4 MB (400 scenes): the threshold is well above what a healthy read of the
 * larger one took, so a line means the machine or the book has changed.
 */
export const SLOW_MS = {
  /** `BookStore.snapshot()`, the whole book with its text: 12 to 131 ms measured. */
  snapshot: 250,
  /** Every snapshot of one turn together: a turn that spends a second reading the same book again. */
  "turn snapshots": 1000,
  /**
   * `searchScenes`, full text. It was the slowest read (200 ms on the smaller book, 770 to 1,040 on the larger)
   * while every scene's vector was worked out at every search; read from the stored column (migration 0023,
   * issue #313) it takes 2 to 17 ms and 5 to 39 ms on the same books.
   */
  search: 250,
  /** Any request but the chat's stream: the load of a book by the web (38 to 210 ms for its scenes), the chat's history (13 to 29 ms), an import. */
  request: 1000,
  /** A turn before its first call to a model: the book's store, the chat's history, the instructions. */
  "turn start": 500,
  /** The nightly prune of the call log. */
  prune: 5000,
} as const;

export type SlowPath = keyof typeof SLOW_MS;

/** The logger a path is handed: the request's, the turn's or the app's. */
export interface SlowLog {
  warn(details: object, message: string): void;
}

/**
 * Logs a path that took longer than its threshold, and nothing otherwise.
 * `facts` are numbers and ids that say how large the work was: never a text
 * of a book, never an email.
 */
export function reportSlow(log: SlowLog, path: SlowPath, ms: number, facts: object = {}): void {
  if (ms > SLOW_MS[path]) log.warn({ path, ms: Math.round(ms), ...facts }, `slow: ${path}`);
}

/** Runs a path and reports it when slow. A failure passes through, unreported: it is not a slow answer. */
export async function timed<T>(
  log: SlowLog,
  path: SlowPath,
  run: () => Promise<T>,
  facts?: (result: T) => object,
  now: () => number = () => performance.now(),
): Promise<T> {
  const started = now();
  const result = await run();
  reportSlow(log, path, now() - started, facts?.(result));
  return result;
}
