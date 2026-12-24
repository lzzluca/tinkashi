/**
 * The waits before each new try of a save that failed for a moment: five
 * tries after the first, half a minute in all. A deploy restarts the API in
 * seconds; what lasts longer is shown as the error it is.
 */
export const SAVE_RETRY_WAITS_MS: readonly number[] = [1_000, 2_000, 4_000, 8_000, 16_000];

/**
 * Whether a failure can pass by itself: no answer at all (status 0, the
 * network) or a 5xx (the API restarting behind the proxy). A 4xx is the
 * server's answer and a new try would get it again. Read by shape, an `ApiError`'s.
 */
function passes(err: unknown): boolean {
  const status = (err as { status?: unknown } | null)?.status;
  return typeof status === "number" && (status === 0 || status >= 500);
}

/** Runs `send`, and again after each wait while it fails in a way that can pass; then its last failure is thrown. */
export async function retrying<T>(send: () => Promise<T>, waits: readonly number[] = SAVE_RETRY_WAITS_MS): Promise<T> {
  for (const wait of waits) {
    try {
      return await send();
    } catch (err) {
      if (!passes(err)) throw err;
    }
    await new Promise((resolve) => window.setTimeout(resolve, wait));
  }
  return send();
}
