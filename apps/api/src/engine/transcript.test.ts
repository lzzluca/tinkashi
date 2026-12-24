import { describe, expect, it } from "vitest";
import type { ModelMessage } from "ai";
import { toChatTurn, toProposal, type SavedTurn } from "./transcript.js";

const usage = { type: "usage", inputTokens: 10, outputTokens: 5, peakInputTokens: 10, contextTokens: 1000 } as const;

function turn(messages: ModelMessage[], extra: Partial<SavedTurn> = {}): SavedTurn {
  return { id: "t1", messages, usage, truncated: false, decisions: {}, createdAt: "2026-11-02", ...extra };
}

describe("toChatTurn", () => {
  it("reads a plain exchange", () => {
    const t = toChatTurn(turn([
      { role: "user", content: "ciao" },
      { role: "assistant", content: "ok" },
    ]));
    expect(t).toMatchObject({ id: "t1", message: "ciao", reply: "ok", tools: [], proposals: [], truncated: false, usage });
  });

  it("joins the text parts, lists the tools, keeps a card tool's result as a card", () => {
    const proposal = { kind: "label_scene", sceneId: "s1", beat: "Catalyst" } as const;
    const t = toChatTurn(turn([
      { role: "user", content: [{ type: "text", text: "label scene 1" }] },
      { role: "assistant", content: [{ type: "tool-call", toolCallId: "c1", toolName: "labelScene", input: {} }] },
      { role: "tool", content: [{ type: "tool-result", toolCallId: "c1", toolName: "labelScene", output: { type: "json", value: { proposal, shown: "…" } } }] },
      { role: "assistant", content: [{ type: "text", text: "There is " }, { type: "text", text: "a card." }] },
    ]));
    expect(t.message).toBe("label scene 1");
    expect(t.reply).toBe("There is a card.");
    expect(t.tools).toEqual(["labelScene"]);
    expect(t.proposals).toEqual([{ id: "c1", proposal, state: "pending" }]);
  });

  it("gives a card the decision saved for it", () => {
    const proposal = { kind: "plot", plot: "p" } as const;
    const t = toChatTurn(turn([
      { role: "tool", content: [{ type: "tool-result", toolCallId: "c1", toolName: "writePlot", output: { type: "json", value: { proposal } } }] },
    ], { decisions: { c1: "applied" } }));
    expect(t.proposals).toEqual([{ id: "c1", proposal, state: "applied" }]);
  });

  it("ignores tool results that are not cards", () => {
    const t = toChatTurn(turn([
      { role: "user", content: "read 1" },
      { role: "assistant", content: [{ type: "tool-call", toolCallId: "c1", toolName: "readScene", input: {} }] },
      { role: "tool", content: [{ type: "tool-result", toolCallId: "c1", toolName: "readScene", output: { type: "json", value: { text: "…" } } }] },
      { role: "tool", content: [{ type: "tool-result", toolCallId: "c2", toolName: "x", output: { type: "text", value: "plain" } }] },
    ]));
    expect(t.tools).toEqual(["readScene"]);
    expect(t.proposals).toEqual([]);
  });

  it("puts a review back in the reply where it was shown, and carries its text for the download", () => {
    // GitHub issue #341 (11-real-book-test/42): the reviewer's text went to the user as it was written, and is saved in the tool's result.
    const t = toChatTurn(turn([
      { role: "user", content: "review the book" },
      { role: "assistant", content: [{ type: "text", text: "Let me look." }, { type: "tool-call", toolCallId: "c1", toolName: "review", input: {} }] },
      { role: "tool", content: [{ type: "tool-result", toolCallId: "c1", toolName: "review", output: { type: "json", value: { shown: "…", review: "## The plot\n\nNothing is missing." } } }] },
      { role: "assistant", content: [{ type: "text", text: "Ask me for any of the fixes." }] },
    ]));
    expect(t.review).toBe("## The plot\n\nNothing is missing.");
    expect(t.reply).toBe("Let me look.\n\n## The plot\n\nNothing is missing.\n\nAsk me for any of the fixes.");
  });

  it("puts a sample back in the reply too; only a review is a review", () => {
    const t = toChatTurn(turn([
      { role: "assistant", content: [{ type: "tool-call", toolCallId: "c1", toolName: "sampleProse", input: {} }] },
      { role: "tool", content: [{ type: "tool-result", toolCallId: "c1", toolName: "sampleProse", output: { type: "json", value: { shown: "…", sample: "The gulls are loud." } } }] },
      { role: "assistant", content: "Only a try." },
    ]));
    expect(t.reply).toBe("The gulls are loud.\n\nOnly a try.");
    expect(t.review).toBeNull();
    expect(toChatTurn(turn([{ role: "assistant", content: "ok" }])).review).toBeNull();
  });

  it("carries truncated through", () => {
    expect(toChatTurn(turn([], { truncated: true })).truncated).toBe(true);
  });
});

describe("toProposal", () => {
  it("finds a proposal only on an object that carries one", () => {
    expect(toProposal({ proposal: { kind: "plot", plot: "p" } })).toEqual({ kind: "plot", plot: "p" });
    expect(toProposal({ error: "no" })).toBeNull();
    expect(toProposal("text")).toBeNull();
    expect(toProposal(null)).toBeNull();
  });
});
