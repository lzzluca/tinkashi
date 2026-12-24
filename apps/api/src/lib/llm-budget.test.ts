import { generateText, streamText } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { describe, expect, it, vi } from "vitest";
import { generates, says } from "../test/mock-llm.js";
import { BudgetEndedError, withBudget, type BudgetGate } from "./llm-budget.js";

/** A gate that lets every call in, or none, and keeps what each call reported. */
function gate(open = true) {
  const spent: number[] = [];
  const budget: BudgetGate = {
    enter: async () => {
      if (!open) throw new BudgetEndedError("nothing left");
      return async (tokens) => void spent.push(tokens);
    },
  };
  return { spent, budget };
}

const CAP = 100;

describe("withBudget", () => {
  it("a refused call never reaches the model", async () => {
    const model = new MockLanguageModelV4({ doGenerate: generates("hi"), doStream: says("hi") });
    const { budget, spent } = gate(false);
    const guarded = withBudget(model, budget, CAP);

    await expect(generateText({ model: guarded, prompt: "x", maxRetries: 0 })).rejects.toBeInstanceOf(BudgetEndedError);
    const stream = streamText({ model: guarded, prompt: "x", maxRetries: 0, onError: () => {} });
    const errors: unknown[] = [];
    for await (const part of stream.fullStream) if (part.type === "error") errors.push(part.error);

    expect(errors[0]).toBeInstanceOf(BudgetEndedError);
    expect(model.doGenerateCalls).toHaveLength(0);
    expect(model.doStreamCalls).toHaveLength(0);
    expect(spent).toEqual([]);
  });

  it("reports input plus output tokens once, for a generated and for a streamed answer", async () => {
    const model = new MockLanguageModelV4({ doGenerate: generates("hi"), doStream: says("hi") });
    const { budget, spent } = gate();
    const guarded = withBudget(model, budget, CAP);

    await generateText({ model: guarded, prompt: "x" });
    await streamText({ model: guarded, prompt: "x" }).text;

    // The mock reports 10 in and 5 out.
    expect(spent).toEqual([15, 15]);
  });

  it("charges an estimate for a stream that ends before its usage arrives", async () => {
    const model = new MockLanguageModelV4({
      doStream: {
        stream: new ReadableStream({
          start(controller) {
            controller.enqueue({ type: "stream-start", warnings: [] });
            controller.enqueue({ type: "text-start", id: "t" });
            controller.enqueue({ type: "text-delta", id: "t", delta: "a".repeat(300) });
            // Never finishes: the reader cancels.
          },
        }),
      },
    });
    const { budget, spent } = gate();
    const result = await withBudget(model, budget, CAP).doStream({
      prompt: [{ role: "user", content: [{ type: "text", text: "b".repeat(300) }] }],
    });
    const reader = result.stream.getReader();
    await reader.read();
    await reader.read();
    await reader.read();
    await reader.cancel();

    expect(spent).toHaveLength(1);
    // At least a token for every three characters sent and received.
    expect(spent[0]).toBeGreaterThanOrEqual(200);
  });

  it("charges an estimate, once, for a call stopped before the provider answers, generated or streamed", async () => {
    // A provider that has the request and has not answered when the call is stopped.
    const untilStopped = ({ abortSignal }: { abortSignal?: AbortSignal }) =>
      new Promise<never>((_resolve, reject) => abortSignal?.addEventListener("abort", () => reject(abortSignal.reason)));
    const model = new MockLanguageModelV4({ doGenerate: untilStopped, doStream: untilStopped });
    const { budget, spent } = gate();
    const guarded = withBudget(model, budget, CAP);

    for (const call of ["doGenerate", "doStream"] as const) {
      const stop = new AbortController();
      const answer = guarded[call]({
        prompt: [{ role: "user", content: [{ type: "text", text: "b".repeat(300) }] }],
        abortSignal: stop.signal,
      });
      await vi.waitFor(() => expect(model[`${call}Calls`]).toHaveLength(1));
      stop.abort();
      await expect(answer).rejects.toBe(stop.signal.reason);
    }

    // The gate was told once per call: at least a token for every three characters sent.
    expect(spent).toHaveLength(2);
    for (const tokens of spent) expect(tokens).toBeGreaterThanOrEqual(100);
  });

  it("charges nothing for a call the provider refused", async () => {
    const model = new MockLanguageModelV4({
      doGenerate: async () => {
        throw new Error("503");
      },
    });
    const { budget, spent } = gate();

    await expect(generateText({ model: withBudget(model, budget, CAP), prompt: "x", maxRetries: 0 })).rejects.toThrow("503");
    expect(spent).toEqual([0]);
  });

  it("caps the output tokens of a call that asks for more, or for none", async () => {
    const model = new MockLanguageModelV4({ doGenerate: generates("hi") });
    const guarded = withBudget(model, gate().budget, CAP);

    await generateText({ model: guarded, prompt: "x", maxOutputTokens: 5000 });
    await generateText({ model: guarded, prompt: "x" });
    await generateText({ model: guarded, prompt: "x", maxOutputTokens: 7 });

    expect(model.doGenerateCalls.map((c) => c.maxOutputTokens)).toEqual([CAP, CAP, 7]);
  });
});
