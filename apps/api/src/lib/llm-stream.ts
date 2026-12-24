import type { LanguageModelMiddleware } from "ai";

// ============================================================
// What a middleware around a model needs to watch a streamed call: the
// types of the call, and one tap on its stream. The budget and the call log
// both hang on it.
// ============================================================

export type StreamOptions = Parameters<NonNullable<LanguageModelMiddleware["wrapStream"]>>[0];
export type StreamResult = Awaited<ReturnType<StreamOptions["doStream"]>>;
export type StreamPart = StreamResult["stream"] extends ReadableStream<infer P> ? P : never;
export type Usage = Extract<StreamPart, { type: "finish" }>["usage"];

/**
 * The stream, with every part shown to `onPart` before it is passed on
 * untouched, and `onEnd` called once however it ends: with nothing when it
 * was read to its end, with the error when it broke, with the reason
 * (or "cancelled") when the reader cancelled. Read by hand rather than piped
 * through a transform: the end is seen here whichever way the stream ends.
 */
export function tapStream<T>(
  source: ReadableStream<T>,
  onPart: (part: T) => void,
  onEnd: (failure?: { error: unknown }) => Promise<void>,
): ReadableStream<T> {
  const reader = source.getReader();
  let ended = false;
  const end = async (failure?: { error: unknown }): Promise<void> => {
    if (ended) return;
    ended = true;
    await onEnd(failure);
  };
  return new ReadableStream<T>({
    async pull(controller) {
      try {
        const { done, value: part } = await reader.read();
        if (done) {
          await end();
          controller.close();
          return;
        }
        onPart(part);
        controller.enqueue(part);
      } catch (error) {
        await end({ error });
        controller.error(error);
      }
    },
    async cancel(reason) {
      await end({ error: reason ?? "cancelled" });
      await reader.cancel(reason);
    },
  });
}
