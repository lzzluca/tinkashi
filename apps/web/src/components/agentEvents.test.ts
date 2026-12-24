// A turn's events, folded outside the chat's component (GitHub issue #303, 20-code-review/60, item 1).
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { BOOK_ID, chaptered, meta, scene } from "../test/scenes";
import type { ChatMessage } from "./agentEvents";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { useNovelStore } = await import("../store/useNovelStore");
const { bookTakes, replyAfter } = await import("./agentEvents");

const reply: ChatMessage = { id: "m", turnId: null, role: "agent", text: "", tools: [], proposals: [], truncated: false, usage: null, done: false, failed: false, review: null };
const usage: AgentStreamEvent = { type: "usage", inputTokens: 10, outputTokens: 5, peakInputTokens: 10, contextTokens: 1000 };
const after = (events: AgentStreamEvent[]) => events.reduce(replyAfter, reply);

describe("a reply, an event at a time", () => {
  it("gathers its text, its tools, its cards, what it cost and the turn it was saved as, in the order they arrive", () => {
    expect(
      after([
        { type: "tool_call", toolName: "labelScene" },
        { type: "text_delta", text: "Here" },
        { type: "proposal", id: "call-1", proposal: { kind: "label_scene", sceneId: "s1", beat: "Midpoint" } },
        { type: "text_delta", text: " it is." },
        usage,
        { type: "done", turnId: "t1" },
      ]),
    ).toEqual({
      ...reply,
      text: "Here it is.",
      tools: ["labelScene"],
      proposals: [{ id: "call-1", proposal: { kind: "label_scene", sceneId: "s1", beat: "Midpoint" }, state: "pending" }],
      usage,
      turnId: "t1",
    });
  });

  it("says where the model was cut, and ends on the error's line", () => {
    expect(after([{ type: "text_delta", text: "Half a sen" }, { type: "truncated" }]).truncated).toBe(true);
    expect(after([{ type: "text_delta", text: "So far." }, { type: "error", message: "the model failed" }]).text).toBe("So far.\n\nError: the model failed");
  });

  it("is the same reply, not a copy, after an event that is not its own", () => {
    for (const event of [
      { type: "alive" },
      { type: "meta", meta: meta() },
      { type: "characters", characters: [] },
      { type: "notes", notes: [] },
      { type: "scenes", scenes: [] },
      { type: "chapters", chapters: [] },
      { type: "scene_delta", sceneId: "s1", text: "x" },
      { type: "trial", trial: { percentUsed: 1, low: false, welcome: null } },
    ] satisfies AgentStreamEvent[]) {
      expect(replyAfter(reply, event)).toBe(reply);
    }
  });
});

describe("the book, an event at a time", () => {
  beforeEach(() => {
    useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", revision: 0, chapters: [], scenes: [scene("a", 0, { content: "Anna." })] });
  });
  const takes = (events: AgentStreamEvent[]) => events.forEach((event) => bookTakes(BOOK_ID, event));
  const texts = () => useNovelStore.getState().scenes.map((s) => [s.id, s.content]);

  it("a proposal appears, fills as the writer's text arrives, and is the server's when it is finished", () => {
    const proposal = scene("p", 1, { status: "proposed" });
    takes([
      { type: "scenes", scenes: [scene("a", 0, { content: "Anna." }), proposal] },
      { type: "scene_delta", sceneId: "p", text: "She " },
      { type: "scene_delta", sceneId: "p", text: "leaves." },
    ]);
    expect(texts()).toEqual([["a", "Anna."], ["p", "She leaves."]]);

    takes([{ type: "scenes", scenes: [scene("a", 0, { content: "Anna." }), { ...proposal, content: "She leaves at dawn.", summary: "Anna leaves." }] }]);
    expect(texts()).toEqual([["a", "Anna."], ["p", "She leaves at dawn."]]);
  });

  it("the chapters Ink moved take the place of the store's, and no field starts again", () => {
    const { chapters } = chaptered([scene("a", 0, { chapterKind: "chapter" }), scene("b", 1, { chapterKind: "chapter" })]);
    takes([{ type: "chapters", chapters: [...chapters].reverse() }]);
    expect(useNovelStore.getState().chapters.map((c) => c.id)).toEqual(["chapter-b", "chapter-a"]);
    expect(useNovelStore.getState().revision).toBe(0);
  });

  // Pitch 32 (`32-ink-memory/03`): what Ink saved by itself.
  it("the planning data, the characters and the notes Ink saved into take the place of the store's", () => {
    const row = { bookId: BOOK_ID, orderIndex: 0, createdAt: "2026-12-02", updatedAt: "2026-12-02" };
    const anna = { id: "c", name: "Anna", role: "", description: "Never lies.", ...row };
    const voice = { id: "n", title: "Voice", content: "Dry.", ...row };
    const saved = meta({ instructions: "## Saved by Ink\n- 2026-12-02: Past tense." });
    takes([{ type: "meta", meta: saved }, { type: "characters", characters: [anna] }, { type: "notes", notes: [voice] }]);
    expect(useNovelStore.getState()).toMatchObject({ meta: saved, characters: [anna], notes: [voice] });
  });

  it("nothing of a turn on another book reaches the open one, and an event that is not the book's changes nothing", () => {
    const before = useNovelStore.getState();
    bookTakes("another-book", { type: "scenes", scenes: [] });
    bookTakes("another-book", { type: "scene_delta", sceneId: "a", text: "!" });
    takes([{ type: "alive" }, { type: "text_delta", text: "Hello" }, usage]);
    expect(useNovelStore.getState()).toBe(before);
  });
});
