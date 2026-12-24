import { describe, expect, it } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { calls, generates, handle, mockLLM, says } from "../test/mock-llm.js";
import { memoryBook, type MemoryBook } from "../test/memory-book-store.js";
import { runTurn } from "./chat.js";
import type { AgentLog } from "./turn.js";

// ============================================================
// A whole turn of the engine on a store that is not this API's (pitch 26,
// goal 2): the chat, a tool, the writer, on the mock model and a book held
// in memory. Nothing here reaches the database. One turn that writes and one
// whose write fails: what a turn does in every other case is held by
// `modules/agent/agent.turn.test.ts`, through this API's store.
// ============================================================

const silent: AgentLog = { info() {}, warn() {}, error() {} };

async function turnOn(book: MemoryBook, message: string, llm: ReturnType<typeof mockLLM>): Promise<AgentStreamEvent[]> {
  const events: AgentStreamEvent[] = [];
  const turn = runTurn({
    turnId: "turn-1",
    message,
    store: book.store,
    chat: book.chat,
    instructions: { account: "", book: "" },
    llm,
    signal: new AbortController().signal,
    log: silent,
  });
  for await (const event of turn) events.push(event);
  return events;
}

const twoScenes = () =>
  memoryBook([
    { title: "First", content: "Anna finds the letter." },
    { title: "Second", content: "She leaves at dawn." },
  ]);

describe("a turn on a store in memory", () => {
  it("writes the edit of a scene into the store as a proposal, emits its events and saves the turn", async () => {
    const book = twoScenes();
    const [first, second] = book.scenes();
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(first!)], instruction: "Write it" }), says("Fatto.")] },
      writer: { doStream: says("Anna opens the letter and reads it twice.\n## Summary\nAnna reads the letter.\n## Changes\nWritten as prose.") },
    });

    const events = await turnOn(book, "Scrivi la prima scena", llm);

    expect(events.map((e) => e.type)).toEqual(["tool_call", "scenes", "scene_delta", "scenes", "text_delta", "usage", "done"]);
    const [empty, written] = events.flatMap((e) => (e.type === "scenes" ? [e.scenes] : []));
    expect(empty!.map((s) => [s.title, s.status, s.content])).toEqual([
      ["First", "accepted", "Anna finds the letter."],
      ["First", "proposed", ""],
      ["Second", "accepted", "She leaves at dawn."],
    ]);
    const proposal = written![1]!;
    expect(written).toEqual(book.scenes());
    expect(book.scenes()).toEqual([
      first,
      {
        ...proposal,
        status: "proposed",
        replaces: first!.id,
        title: "First",
        content: "Anna opens the letter and reads it twice.",
        summary: "Anna reads the letter.",
      },
      { ...second, orderInChapter: 2, chronologicalOrder: 2 },
    ]);
    const streamed = events.flatMap((e) => (e.type === "scene_delta" ? [e] : []));
    expect(streamed).toEqual([{ type: "scene_delta", sceneId: proposal.id, text: "Anna opens the letter and reads it twice." }]);

    expect(events.at(-1)).toEqual({ type: "done", turnId: "turn-1" });
    expect(book.turns.map((t) => [t.id, t.truncated, t.messages.map((m) => m.role)])).toEqual([
      ["turn-1", false, ["user", "assistant", "tool", "assistant"]],
    ]);
  });

  it("moves a scene in the store directly: no proposal, the scenes in the stream, the place in the tool's answer", async () => {
    const book = memoryBook([{ title: "First" }, { title: "Second" }, { title: "Third" }].map((s) => ({ ...s, content: "" })));
    const [first, , third] = book.scenes();
    const llm = mockLLM({
      chat: { doStream: [calls("moveScene", { sceneIds: [handle(first!)], afterSceneId: handle(third!) }), says("Fatto.")] },
    });

    const events = await turnOn(book, "Sposta la prima dopo la terza", llm);

    expect(events.map((e) => e.type)).toEqual(["tool_call", "scenes", "text_delta", "usage", "done"]);
    expect(book.scenes().map((s) => [s.title, s.status])).toEqual([
      ["Second", "accepted"],
      ["Third", "accepted"],
      ["First", "accepted"],
    ]);
    expect(events.flatMap((e) => (e.type === "scenes" ? [e.scenes] : []))).toEqual([book.scenes()]);
    const toolResults = JSON.stringify(llm.chat.doStreamCalls[1]?.prompt.filter((m) => m.role === "tool"));
    expect(toolResults).toContain(`"sceneNumber":3,"title":"First"`);
    expect(toolResults).toContain(`"placeInChapter":3`);
  });

  it("leaves no empty proposal in the store when the writer's model fails, and the tool tells the chat the scene failed", async () => {
    const book = twoScenes();
    const before = book.scenes();
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(before[0]!)], instruction: "Write it" }), says("Non ci sono riuscito.")] },
      writer: {
        doStream: async () => {
          throw new Error("the provider is down");
        },
      },
    });

    const events = await turnOn(book, "Scrivi la prima scena", llm);

    // The proposal was in the store while the writer was asked, and is gone.
    expect(events.map((e) => e.type)).toEqual(["tool_call", "scenes", "scenes", "text_delta", "usage", "done"]);
    expect(events.flatMap((e) => (e.type === "scenes" ? [e.scenes.length] : []))).toEqual([3, 2]);
    expect(book.scenes()).toEqual(before);
    // A scene that failed is in the tool's answer to the chat, which tells the user: the stream has no `error` of its own.
    const toolResults = JSON.stringify(llm.chat.doStreamCalls[1]?.prompt.filter((m) => m.role === "tool"));
    expect(toolResults).toContain("No text came back for this scene");
    expect(events).toContainEqual({ type: "text_delta", text: "Non ci sono riuscito." });
  });
});

const VOICE = "Takashi says pashta, never pasta.";
const BAR = "Everyone comes in, sooner or later.";
/** One empty scene and two notes. */
const withNotes = () =>
  memoryBook(
    [{ title: "First", content: "" }],
    [
      { title: "Voice", content: VOICE },
      { title: "The bar", content: BAR },
    ],
  );

describe("the notes in a turn", () => {
  it("gives the chat the titles and not the texts; readNotes gives a note's text, and the call is in the stream", async () => {
    const book = withNotes();
    const [voice] = (await book.store.snapshot()).notes;
    const llm = mockLLM({
      chat: { doStream: [calls("readNotes", { noteIds: [handle(voice!), "00000000"] }), says("Pashta.")] },
    });

    const events = await turnOn(book, "Come parla Takashi?", llm);

    expect(events.map((e) => e.type)).toEqual(["tool_call", "text_delta", "usage", "done"]);
    expect(events[0]).toEqual({ type: "tool_call", toolName: "readNotes" });
    const system = JSON.stringify(llm.chat.doStreamCalls[0]?.prompt.filter((m) => m.role === "system"));
    expect(system).toContain(`[${handle(voice!)}] Voice`);
    expect(system).toContain("The bar");
    expect(system).not.toContain("pashta");
    expect(system).not.toContain("sooner or later");
    const toolResults = JSON.stringify(llm.chat.doStreamCalls[1]?.prompt.filter((m) => m.role === "tool"));
    expect(toolResults).toContain("Takashi says pashta, never pasta.");
    expect(toolResults).toContain("No note of this book");
    expect(toolResults).not.toContain("sooner or later");
  });
});

describe("the notes the writer and the reviewer are handed", () => {
  const WRITTEN = "Takashi looks at the pashta.\n## Summary\nTakashi begs.\n## Changes\nWritten.";
  /** The system prompts of the calls that were handed the book: the writer's and the reviewer's. */
  const handed = (llm: ReturnType<typeof mockLLM>): string[] =>
    [...llm.writer.doStreamCalls, ...llm.writer.doGenerateCalls]
      .map((call) => JSON.stringify(call.prompt.filter((m) => m.role === "system")))
      .filter((system) => system.includes("# The novel"));
  const count = (text: string, part: string) => text.split(part).length - 1;

  it("hands the writer a note read in the turn, whole, and no other", async () => {
    const book = withNotes();
    const [first] = book.scenes();
    const [voice] = book.notes;
    const llm = mockLLM({
      chat: {
        doStream: [
          calls("readNotes", { noteIds: [handle(voice!)] }),
          calls("editScenes", { writes: "prose", sceneIds: [handle(first!)], instruction: "Write it" }),
          says("Fatto."),
        ],
      },
      writer: { doStream: says(WRITTEN) },
    });

    await turnOn(book, "Scrivi la prima scena", llm);

    const [system, ...others] = handed(llm);
    expect(others).toEqual([]);
    expect(count(system!, VOICE)).toBe(1);
    expect(system).toContain("### Voice");
    expect(system).not.toContain(BAR);
    expect(system).not.toContain("The bar");
  });

  it("hands the writer a note the tool names and the chat did not read, and one both read and named only once", async () => {
    const book = withNotes();
    const [first] = book.scenes();
    const [voice, bar] = book.notes;
    const llm = mockLLM({
      chat: {
        doStream: [
          calls("readNotes", { noteIds: [handle(voice!)] }),
          calls("editScenes", { writes: "prose", sceneIds: [handle(first!)], instruction: "Write it", noteIds: [handle(voice!), handle(bar!)] }),
          says("Fatto."),
        ],
      },
      writer: { doStream: says(WRITTEN) },
    });

    await turnOn(book, "Scrivi la prima scena", llm);

    const [system] = handed(llm);
    expect(count(system!, VOICE)).toBe(1);
    expect(count(system!, BAR)).toBe(1);
  });

  it("hands the writer no notes at all when none was read and none named", async () => {
    const book = withNotes();
    const [first] = book.scenes();
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(first!)], instruction: "Write it" }), says("Fatto.")] },
      writer: { doStream: says(WRITTEN) },
    });

    await turnOn(book, "Scrivi la prima scena", llm);

    const [system] = handed(llm);
    expect(system).toContain("# The novel");
    expect(system).not.toContain("Notes");
    expect(system).not.toContain(VOICE);
    expect(system).not.toContain(BAR);
  });

  it("hands the writer the text the note has at the write, not the one that was read", async () => {
    const book = withNotes();
    const [first] = book.scenes();
    const [voice] = book.notes;
    const steps = [
      () => calls("readNotes", { noteIds: [handle(voice!)] }),
      () => {
        // The user changes the note while the turn runs.
        voice!.content = "Takashi does not speak at all.";
        return calls("editScenes", { writes: "prose", sceneIds: [handle(first!)], instruction: "Write it" });
      },
      () => says("Fatto."),
    ];
    const llm = mockLLM({ chat: { doStream: async () => steps.shift()!() }, writer: { doStream: says(WRITTEN) } });

    await turnOn(book, "Scrivi la prima scena", llm);

    const [system] = handed(llm);
    expect(system).toContain("Takashi does not speak at all.");
    expect(system).not.toContain(VOICE);
  });

  it("refuses a note id that names no note before any writer is called", async () => {
    const book = withNotes();
    const [first] = book.scenes();
    const [voice] = book.notes;
    const llm = mockLLM({
      chat: {
        doStream: [
          calls("editScenes", { writes: "prose", sceneIds: [handle(first!)], instruction: "Write it", noteIds: [handle(voice!), "00000000"] }),
          says("Non trovo la nota."),
        ],
      },
      writer: { doStream: says(WRITTEN) },
    });

    await turnOn(book, "Scrivi la prima scena", llm);

    expect(handed(llm)).toEqual([]);
    expect(book.scenes()).toHaveLength(1);
    const toolResults = JSON.stringify(llm.chat.doStreamCalls[1]?.prompt.filter((m) => m.role === "tool"));
    expect(toolResults).toContain("No note of this book");
  });

  it("hands the reviewer the notes read and the notes named", async () => {
    const book = withNotes();
    const [voice, bar] = book.notes;
    const llm = mockLLM({
      chat: {
        doStream: [calls("readNotes", { noteIds: [handle(voice!)] }), calls("review", { check: "plot", noteIds: [handle(bar!)] }), says("Ecco.")],
      },
      writer: { doStream: says("The book is one empty scene.") },
    });

    await turnOn(book, "Rivedi la struttura", llm);

    const [system, ...others] = handed(llm);
    expect(others).toEqual([]);
    expect(count(system!, VOICE)).toBe(1);
    expect(count(system!, BAR)).toBe(1);
  });

  it.each([
    ["createScenes", { instruction: "One scene" }],
    ["splitScene", { instruction: "In two" }],
    ["writePlot", { instruction: "A dog wants a pastry" }],
    ["sampleProse", { instruction: "How the bar scene opens" }],
    ["review", { check: "plot" }],
    ["editScenes", { writes: "prose", instruction: "Write it" }],
  ])("%s takes `noteIds`, and what it calls is handed those notes", async (name, input) => {
    const book = withNotes();
    const [first] = book.scenes();
    const [, bar] = book.notes;
    const sceneIds = name === "splitScene" ? { sceneIds: [handle(first!)] } : name === "editScenes" ? { sceneIds: [handle(first!)], writes: "prose" } : {};
    const llm = mockLLM({
      chat: { doStream: [calls(name, { ...sceneIds, ...input, noteIds: [handle(bar!)] }), says("Fatto.")] },
      // What comes back is not the test's matter: only what the call was handed.
      writer: { doStream: says(WRITTEN), doGenerate: generates(WRITTEN) },
    });

    await turnOn(book, "Fai", llm);

    const [system] = handed(llm);
    expect(count(system!, BAR)).toBe(1);
    expect(system).not.toContain(VOICE);
  });
});
