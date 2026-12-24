import { describe, expect, it } from "vitest";
import { tapStream } from "./llm-stream.js";

/** A tap that notes what it was shown. */
function tapped<T>(source: ReadableStream<T>) {
  const parts: T[] = [];
  const ends: ({ error: unknown } | undefined)[] = [];
  const stream = tapStream(
    source,
    (part) => parts.push(part),
    async (failure) => void ends.push(failure),
  );
  return { stream, parts, ends };
}

async function readAll<T>(stream: ReadableStream<T>): Promise<T[]> {
  const read: T[] = [];
  for await (const part of stream) read.push(part);
  return read;
}

describe("tapStream", () => {
  it("passes every part on untouched, in order, and shows each to the tap", async () => {
    const sent = [{ n: 1 }, { n: 2 }, { n: 3 }];
    const { stream, parts } = tapped(
      new ReadableStream<{ n: number }>({
        start(controller) {
          for (const part of sent) controller.enqueue(part);
          controller.close();
        },
      }),
    );

    const read = await readAll(stream);

    expect(read).toHaveLength(3);
    read.forEach((part, i) => expect(part).toBe(sent[i]));
    parts.forEach((part, i) => expect(part).toBe(sent[i]));
    expect(parts).toHaveLength(3);
  });

  it("sees the end once, with no failure, when the stream is read to its end", async () => {
    const { stream, ends } = tapped(
      new ReadableStream<string>({
        start(controller) {
          controller.enqueue("a");
          controller.close();
        },
      }),
    );

    await readAll(stream);

    expect(ends).toEqual([undefined]);
  });

  it("passes an error on and sees the end once, with it, after the parts that arrived", async () => {
    const broken = new Error("the provider hung up");
    const { stream, parts, ends } = tapped(
      new ReadableStream<string>({
        start(controller) {
          controller.enqueue("a");
        },
        pull(controller) {
          controller.error(broken);
        },
      }),
    );

    await expect(readAll(stream)).rejects.toBe(broken);

    expect(parts).toEqual(["a"]);
    expect(ends).toEqual([{ error: broken }]);
  });

  it("sees the end once, with the reason, when the reader cancels while a part is awaited, and cancels the source", async () => {
    let cancelledWith: unknown;
    const { stream, ends } = tapped(
      new ReadableStream<string>({
        // Never answers: the read is still waiting when the cancel comes.
        pull: () => new Promise(() => {}),
        cancel(reason) {
          cancelledWith = reason;
        },
      }),
    );
    const reader = stream.getReader();
    const tick = () => new Promise((resolve) => setImmediate(resolve));
    const pending = reader.read();
    await tick(); // the tap is now waiting on the source

    await reader.cancel("stopped by the user");
    await pending;
    await tick(); // the cancelled source answers the waiting read with "done": let that be seen too

    expect(ends).toEqual([{ error: "stopped by the user" }]);
    expect(cancelledWith).toBe("stopped by the user");
  });

  it("calls a cancel with no reason a failure all the same", async () => {
    const { stream, ends } = tapped(new ReadableStream<string>({ pull: () => new Promise(() => {}) }));

    await stream.cancel();

    expect(ends).toEqual([{ error: "cancelled" }]);
  });
});
