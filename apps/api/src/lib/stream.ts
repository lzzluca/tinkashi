import { Readable } from "node:stream";

/**
 * One JSON object per line. The generator is drained to its end even when
 * the client has gone: a destroyed Readable would otherwise return() it at
 * the next yield, and a turn of the agent must finish what it started.
 */
export function ndjson(gen: AsyncIterable<unknown>): Readable {
  const readable = new Readable({ read() {}, objectMode: false });
  void (async () => {
    try {
      for await (const item of gen) {
        if (!readable.destroyed) readable.push(JSON.stringify(item) + "\n");
      }
      if (!readable.destroyed) readable.push(null);
    } catch (err) {
      if (!readable.destroyed) readable.destroy(err instanceof Error ? err : new Error(String(err)));
    }
  })();
  return readable;
}

