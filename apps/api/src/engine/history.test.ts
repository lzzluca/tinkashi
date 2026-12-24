import type { ModelMessage } from "ai";
import { describe, expect, it } from "vitest";
import { CARD_APPLIED, CARD_DISCARDED, SCENE_TEXT_DROPPED, withDecisions, withoutReasoning, withoutSceneText } from "./history.js";

/** A turn that called one tool: the question, the call, the tool's result. */
const turnCalling = (toolName: string, value: Record<string, unknown>): ModelMessage[] =>
  [
    { role: "user", content: "question" },
    { role: "assistant", content: [{ type: "tool-call", toolCallId: "c1", toolName, input: {} }] },
    { role: "tool", content: [{ type: "tool-result", toolCallId: "c1", toolName, output: { type: "json", value } }] },
    { role: "assistant", content: [{ type: "text", text: "answer" }] },
  ] as ModelMessage[];

/** The result the tool message of such a turn carries. */
const resultOf = (messages: ModelMessage[]): unknown => {
  const part = messages.flatMap((m) => (m.role === "tool" ? m.content : []))[0];
  return part?.type === "tool-result" && part.output.type === "json" ? part.output.value : undefined;
};

describe("withoutSceneText", () => {
  it("replaces the text a readScene result carries and keeps the rest", () => {
    const read = { title: "First", category: "plot", beat: null, status: "accepted", content: "Anna finds the letter." };

    expect(resultOf(withoutSceneText(turnCalling("readScene", read)))).toEqual({ ...read, content: SCENE_TEXT_DROPPED });
  });

  it.each(["createScenes", "splitScene"])("replaces the text of every scene a %s result carries", (toolName) => {
    const made = {
      shown: "It is in the timeline.",
      scenes: [
        { sceneId: "5d0e77a2", sceneNumber: 2, title: "The letter", content: "Anna finds the letter." },
        { sceneId: "9c41b0f3", sceneNumber: 3, title: "The train", content: "She leaves at dawn." },
      ],
    };

    expect(resultOf(withoutSceneText(turnCalling(toolName, made)))).toEqual({
      ...made,
      scenes: made.scenes.map((s) => ({ ...s, content: SCENE_TEXT_DROPPED })),
    });
  });

  // Saved while a tool took scene numbers: a line per scene, with numbers that are old and no id.
  it.each(["editScenes", "createScenes", "splitScene"])("drops the listing of the whole book a %s result of then carries", (toolName) => {
    const then = {
      shown: "It is in the timeline. The scene numbers are now those of `timeline`.",
      scenes: [{ sceneNumber: 2, title: "The letter" }],
      timeline: "1. First\n2. The letter\n3. The train",
    };

    expect(resultOf(withoutSceneText(turnCalling(toolName, then)))).toEqual({ shown: then.shown, scenes: then.scenes });
  });

  it("leaves alone a result with no text, another tool's result and every other message", () => {
    const refused = turnCalling("readScene", { error: "There is no scene 4: the book has 3 scenes." });
    const empty = turnCalling("readScene", { title: "Second", content: "" });
    const sample = turnCalling("sampleProse", { content: "A sample." });

    expect(withoutSceneText(refused)).toEqual(refused);
    expect(withoutSceneText(empty)).toEqual(empty);
    expect(withoutSceneText(sample)).toEqual(sample);
  });

  it("does not change the messages it is given", () => {
    const turn = turnCalling("readScene", { title: "First", content: "Anna finds the letter." });
    const before = structuredClone(turn);

    withoutSceneText(turn);

    expect(turn).toEqual(before);
  });
});

// The owner's chat of 2026-12-16: a card applied in a turn, and Ink said in the next ones that nothing had changed.
describe("withDecisions", () => {
  const card = {
    shown: "The user sees a card with the text as it is and the text you propose. Nothing is saved until they apply it.",
    proposal: { kind: "change", where: "note", find: "can talk", replaceWith: "does not talk" },
  };

  it("tells the model a card the user applied is saved", () => {
    expect(resultOf(withDecisions([{ messages: turnCalling("proposeChange", card), decisions: { c1: "applied" } }]))).toEqual({ ...card, shown: CARD_APPLIED });
  });

  it("tells the model a card the user discarded saved nothing", () => {
    expect(resultOf(withDecisions([{ messages: turnCalling("proposeChange", card), decisions: { c1: "discarded" } }]))).toEqual({ ...card, shown: CARD_DISCARDED });
  });

  it("leaves a card still waiting, and a result that is no card, as they are, in the order of the turns", () => {
    const waiting = turnCalling("proposeChange", card);
    const read = turnCalling("readNotes", { notes: [] });

    expect(withDecisions([{ messages: waiting, decisions: {} }, { messages: read, decisions: { c1: "applied" } }])).toEqual([...waiting, ...read]);
  });
});

describe("withoutReasoning", () => {
  const thinking = { type: "reasoning", text: "hm", providerOptions: { anthropic: { signature: "s" } } };

  it("drops the thinking of earlier turns, keeps the text and the calls, and drops a message that held nothing else", () => {
    const call = { type: "tool-call", toolCallId: "c1", toolName: "readScene", input: {} };
    const messages = [
      { role: "user", content: "question" },
      { role: "assistant", content: [thinking, { type: "text", text: "let me see" }, call] },
      { role: "assistant", content: [thinking] },
      { role: "assistant", content: "answer" },
    ] as ModelMessage[];
    expect(withoutReasoning(messages)).toEqual([messages[0], { role: "assistant", content: [{ type: "text", text: "let me see" }, call] }, messages[3]]);
  });

  it("drops the id OpenAI gave a part, which it refuses without its reasoning, and keeps the rest of the options", () => {
    const messages = [
      { role: "assistant", content: [{ type: "text", text: "answer", providerOptions: { openai: { itemId: "msg_1", phase: "final" }, google: { thoughtSignature: "t" } } }] },
    ] as ModelMessage[];
    expect(withoutReasoning(messages)).toEqual([
      { role: "assistant", content: [{ type: "text", text: "answer", providerOptions: { openai: { phase: "final" }, google: { thoughtSignature: "t" } } }] },
    ]);
  });
});
