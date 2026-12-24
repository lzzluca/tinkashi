import type { AgentStreamEvent } from "@ink/shared";

/** The longest a running turn's stream stays silent: the web gives up after three of these (`STREAM_IDLE_MS`). */
export const ALIVE_EVERY_MS = 15_000;

const ALIVE = Symbol("alive");

/**
 * A turn's events, with `{ type: "alive" }` each time the turn has put
 * nothing on its stream for `ALIVE_EVERY_MS`: a model thinking before its
 * first token and a tool waiting on a call that does not stream are silent,
 * and the web must tell them from a connection or a server that is gone.
 * The timer is the host's, never the engine's, and none outlives the turn:
 * ended, failed or stopped. The event is not the turn's: nothing saves it.
 */
export async function* keptAlive(events: AsyncGenerator<AgentStreamEvent>): AsyncGenerator<AgentStreamEvent> {
  let next = events.next();
  while (true) {
    let timer: NodeJS.Timeout | undefined;
    const pace = new Promise<typeof ALIVE>((resolve) => {
      timer = setTimeout(() => resolve(ALIVE), ALIVE_EVERY_MS);
    });
    let first: typeof ALIVE | IteratorResult<AgentStreamEvent>;
    try {
      first = await Promise.race([next, pace]);
    } finally {
      clearTimeout(timer);
    }
    if (first === ALIVE) {
      yield { type: "alive" };
    } else if (first.done) {
      return;
    } else {
      yield first.value;
      next = events.next();
    }
  }
}
