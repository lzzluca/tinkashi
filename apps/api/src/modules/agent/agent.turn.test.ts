import { randomUUID } from "node:crypto";
import { APICallError, type ModelMessage } from "ai";
import { eq } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { buildApp } from "../../app.js";
import { db } from "../../db/index.js";
import { book as bookTable, chatTurn, llmCall, novelMeta, scene, user } from "../../db/schema.js";
import { newUserWithBook } from "../../test/book.js";
import { createBook } from "../books/books.service.js";
import { acceptProposals, createScene, proposeScenes, upsertNovelMeta } from "../novel/novel.service.js";
import { redactKey } from "../../lib/llm.js";
import { calls, callsTogether, generates, handle, mockLLM, says } from "../../test/mock-llm.js";
import { agentChat, listTranscript, stopTurn, turnsRunning, type AgentLog } from "./agent.service.js";
import { SCENE_TEXT_DROPPED } from "../../engine/history.js";
import { byNarrativeOrder } from "../novel/narrative-order.js";

const silent: AgentLog = { info() {}, warn() {}, error() {} };

async function runTurn(message: string, book: { userId: string; bookId: string }, llm: ReturnType<typeof mockLLM>) {
  const events: AgentStreamEvent[] = [];
  for await (const event of agentChat(message, book.bookId, book.userId, silent, llm)) events.push(event);
  return events;
}

/** Two accepted scenes with a new proposal between them: the timeline reads First, Between, Second. */
async function bookWithProposalBetween() {
  const book = await newUserWithBook();
  const first = await createScene(book.userId, book.bookId, { title: "First", content: "Anna finds the letter." });
  const second = await createScene(book.userId, book.bookId, { title: "Second", content: "" });
  const [between] = await proposeScenes(book.bookId, [{ title: "Between", content: "A proposal.", afterSceneId: first.id }]);
  return { ...book, first, between: between!, second };
}

/** Two accepted scenes: the timeline reads First, Second. */
async function bookWithTwoScenes() {
  const book = await newUserWithBook();
  const first = await createScene(book.userId, book.bookId, { title: "First", content: "Anna finds the letter." });
  const second = await createScene(book.userId, book.bookId, { title: "Second", content: "She leaves at dawn." });
  return { ...book, first, second };
}
type TwoScenes = Awaited<ReturnType<typeof bookWithTwoScenes>>;

const timeline = (bookId: string) =>
  db.select().from(scene).where(eq(scene.bookId, bookId)).orderBy(...byNarrativeOrder);

/** The system prompt of a request the mock model received. */
const systemOf = (call: { prompt: { role: string; content: unknown }[] } | undefined): string =>
  String(call?.prompt.find((m) => m.role === "system")?.content);

/** What the tools answered, as the chat model read it in its next request. */
const toolResultsSeen = (call: { prompt: { role: string; content: unknown }[] } | undefined): string =>
  JSON.stringify(call?.prompt.filter((m) => m.role === "tool"));

/** What each tool answered, by the tool's name, as the chat model read it in its next request. */
const resultsSeen = (call: { prompt: { role: string; content: unknown }[] } | undefined): Record<string, unknown> =>
  Object.fromEntries(
    (call?.prompt ?? []).flatMap((m) =>
      m.role === "tool" && Array.isArray(m.content)
        ? (m.content as { type: string; toolName: string; output: { value: unknown } }[]).flatMap((part) =>
            part.type === "tool-result" ? [[part.toolName, part.output.value]] : [],
          )
        : [],
    ),
  );

/** The provider calls the log holds for a book, in the order they were made. */
const loggedCalls = (bookId: string) =>
  db.select().from(llmCall).where(eq(llmCall.bookId, bookId)).orderBy(llmCall.createdAt);

const savedTurns = (bookId: string) => db.select().from(chatTurn).where(eq(chatTurn.bookId, bookId));

describe("the agent turn", () => {
  it("streams a text-only reply and saves the turn before saying done", async () => {
    const book = await newUserWithBook();
    const events: AgentStreamEvent[] = [];
    let savedAtDone = -1;
    for await (const event of agentChat("Ciao", book.bookId, book.userId, silent, mockLLM({ chat: { doStream: says("Ciao, sono Ink.") } }))) {
      if (event.type === "done") savedAtDone = (await savedTurns(book.bookId)).length;
      events.push(event);
    }

    expect(events.map((e) => e.type)).toEqual(["text_delta", "usage", "done"]);
    expect(events[0]).toEqual({ type: "text_delta", text: "Ciao, sono Ink." });
    expect(savedAtDone).toBe(1);
    const [saved] = await savedTurns(book.bookId);
    expect(events.at(-1)).toEqual({ type: "done", turnId: saved!.id });
    expect(saved!.messages.map((m) => m.role)).toEqual(["user", "assistant"]);
  });

  it("leaves the scenes the writer outlined as proposals, and says so in the stream", async () => {
    const book = await newUserWithBook();
    const llm = mockLLM({
      chat: { doStream: [calls("createScenes", { instruction: "Two opening scenes" }), says("Ho proposto due scene.")] },
      writer: { doGenerate: generates("## The letter\ncategory: plot\nAnna finds the letter.\n\n## The train\nShe leaves at dawn.") },
    });

    const events = await runTurn("Proponi due scene", book, llm);

    const rows = await db.select().from(scene).where(eq(scene.bookId, book.bookId)).orderBy(...byNarrativeOrder);
    expect(rows.map((s) => [s.title, s.status])).toEqual([
      ["The letter", "proposed"],
      ["The train", "proposed"],
    ]);
    expect(events.map((e) => e.type)).toEqual(["tool_call", "scenes", "text_delta", "usage", "done"]);
    const listed = events.find((e) => e.type === "scenes");
    expect(listed?.type === "scenes" && listed.scenes.map((s) => s.id)).toEqual(rows.map((s) => s.id));
  });

  it("never sends a history that opens on a tool result cut from its call", async () => {
    const book = await newUserWithBook();
    // Three turns of 15 messages: the cap of 40 falls inside the first one.
    const toolTurn = (n: number): ModelMessage[] => [
      { role: "user", content: `question ${n}` },
      ...Array.from({ length: 7 }, (_, i): ModelMessage[] => [
        { role: "assistant", content: [{ type: "tool-call", toolCallId: `c${n}-${i}`, toolName: "readScene", input: { sceneNumber: 1 } }] },
        { role: "tool", content: [{ type: "tool-result", toolCallId: `c${n}-${i}`, toolName: "readScene", output: { type: "json", value: { error: "none" } } }] },
      ]).flat(),
    ];
    const usage = { type: "usage" as const, inputTokens: 0, outputTokens: 0, peakInputTokens: 0, contextTokens: 0 };
    for (const n of [1, 2, 3]) {
      await db.insert(chatTurn).values({
        id: randomUUID(),
        bookId: book.bookId,
        messages: toolTurn(n),
        usage,
        createdAt: new Date(Date.UTC(2026, 0, n)).toISOString(),
      });
    }
    const llm = mockLLM({ chat: { doStream: says("ok") } });

    await runTurn("and now?", book, llm);

    const sent = llm.chat.doStreamCalls[0]!.prompt.filter((m) => m.role !== "system");
    expect(sent.length).toBeLessThanOrEqual(41);
    expect(sent[0]).toMatchObject({ role: "user", content: [{ type: "text", text: "question 2" }] });
  });

  it("sends an earlier turn's tool results without the scenes' text, and this turn's with it", async () => {
    const book = await bookWithTwoScenes();
    const llm = mockLLM({
      chat: {
        doStream: [
          calls("readScene", { sceneIds: [handle(book.first)] }),
          calls("createScenes", { instruction: "One scene at the end" }),
          calls("splitScene", { sceneIds: [handle(book.second)], instruction: "In two" }),
          says("Fatto."),
          says("ok"),
        ],
      },
      writer: {
        doGenerate: [
          generates("## The storm\nThe storm breaks over the harbour."),
          generates("## Packing\nShe packs in the dark.\n\n## The door\nShe closes the door behind her."),
        ],
      },
    });
    const texts = ["Anna finds the letter.", "The storm breaks over the harbour.", "She packs in the dark.", "She closes the door behind her."];

    await runTurn("Leggi, crea e dividi", book, llm);
    const transcript = await listTranscript(book.bookId);
    const saved = await savedTurns(book.bookId);
    await runTurn("and now?", book, llm);

    // Inside the turn that ran the tools, the chat read every text.
    const inTurn = toolResultsSeen(llm.chat.doStreamCalls[3]);
    for (const text of texts) expect(inTurn).toContain(text);
    expect(inTurn).not.toContain(SCENE_TEXT_DROPPED);
    // In the next turn's history the texts are gone, numbers and titles stay.
    const later = toolResultsSeen(llm.chat.doStreamCalls[4]);
    for (const text of texts) expect(later).not.toContain(text);
    expect(later.split(SCENE_TEXT_DROPPED)).toHaveLength(texts.length + 1);
    for (const kept of ['"title":"First"', '"title":"The storm"', '"title":"Packing"', '"title":"The door"', '"sceneNumber":']) {
      expect(later).toContain(kept);
    }
    // What is saved and what the user reads back did not change.
    expect((await savedTurns(book.bookId)).find((t) => t.id === saved[0]!.id)).toEqual(saved[0]);
    for (const text of texts) expect(JSON.stringify(saved[0]!.messages)).toContain(text);
    expect((await listTranscript(book.bookId))[0]).toEqual(transcript[0]);
  });

  it("ends without an error and saves nothing when the user stops it", async () => {
    const book = await newUserWithBook();
    const llm = mockLLM({
      chat: {
        // Says one word, then hangs until the turn is aborted, as a slow provider would.
        doStream: async ({ abortSignal }) => ({
          stream: new ReadableStream({
            start(controller) {
              controller.enqueue({ type: "stream-start", warnings: [] });
              controller.enqueue({ type: "text-start", id: "t" });
              controller.enqueue({ type: "text-delta", id: "t", delta: "Allora" });
              abortSignal?.addEventListener("abort", () => controller.error(abortSignal.reason));
            },
          }),
        }),
      },
    });

    const events: AgentStreamEvent[] = [];
    for await (const event of agentChat("Scrivi", book.bookId, book.userId, silent, llm)) {
      events.push(event);
      expect(stopTurn(book.userId, book.bookId)).toBe(true);
    }

    expect(events).toEqual([{ type: "text_delta", text: "Allora" }]);
    expect(await savedTurns(book.bookId)).toEqual([]);
    expect(stopTurn(book.userId, book.bookId)).toBe(false);
  });

  it("is counted while it runs, and stopped like that when the API closes: nothing saved, none left running", async () => {
    const book = await newUserWithBook();
    const llm = mockLLM({
      chat: {
        doStream: async ({ abortSignal }) => ({
          stream: new ReadableStream({
            start(controller) {
              controller.enqueue({ type: "stream-start", warnings: [] });
              controller.enqueue({ type: "text-start", id: "t" });
              controller.enqueue({ type: "text-delta", id: "t", delta: "Allora" });
              abortSignal?.addEventListener("abort", () => controller.error(abortSignal.reason));
            },
          }),
        }),
      },
    });

    expect(turnsRunning.running()).toBe(0);
    for await (const _ of agentChat("Scrivi", book.bookId, book.userId, silent, llm)) {
      expect(turnsRunning.running()).toBe(1);
      turnsRunning.stopAll();
    }

    expect(turnsRunning.running()).toBe(0);
    expect(await savedTurns(book.bookId)).toEqual([]);
  });

  it("tells the user in one line when the provider fails, without its details", async () => {
    const book = await newUserWithBook();
    const llm = mockLLM({
      chat: {
        doStream: async () => {
          throw new Error("401 from https://api.provider.example: invalid key sk-123");
        },
      },
    });

    const events = await runTurn("Ciao", book, llm);

    expect(events).toEqual([{ type: "error", message: "the model did not answer" }]);
    expect(await savedTurns(book.bookId)).toEqual([]);
  });

  it("gives the reviewer the book as if the proposal between two scenes were accepted, and counts that name it by its number", async () => {
    const book = await bookWithProposalBetween();
    const llm = mockLLM({
      chat: { doStream: [calls("review", { check: "causes" }), says("Fatto.")] },
      writer: { doStream: says("The second scene is empty.") },
    });

    await runTurn("Rivedi la struttura", book, llm);

    const system = systemOf(llm.writer.doStreamCalls[0]);
    const [overview, counts] = system.split("# Counts") as [string, string];
    // The overview lists every card with no mark; the counts say which of them is a proposal.
    expect(overview).toContain("2. **Between** [other]\n");
    expect(overview).not.toContain("PROPOSED");
    expect(overview).toContain("3. **Second** [other]");
    expect(counts).toContain("Scenes: 3, 0 with their text written.");
    expect(counts).toContain("Proposals, read here as accepted: scene 2.");
    // No cap of ours: a model that thinks would spend it on the thinking (docs/codebase/model-thinking.md).
    expect(llm.writer.doStreamCalls[0]?.maxOutputTokens).toBeUndefined();
  });

  it("says which text of the turn is the review, whole, once the reviewer is done: the chat offers it as a file", async () => {
    // GitHub issue #341 (11-real-book-test/42).
    const book = await bookWithProposalBetween();
    const llm = mockLLM({
      chat: { doStream: [calls("review", { check: "causes" }), says("Fatto.")] },
      writer: { doStream: says("The second scene is empty.") },
    });

    const events = await runTurn("Rivedi la struttura", book, llm);

    expect(events.filter((e) => e.type === "review")).toEqual([{ type: "review", text: "The second scene is empty." }]);
    // After the text itself, which went to the user as it was written.
    const types = events.map((e) => e.type);
    expect(types.indexOf("review")).toBeGreaterThan(types.lastIndexOf("text_delta", types.indexOf("review")));
    // A blank line closes the review: what the chat says next is a paragraph of its own, whatever the model writes.
    expect(events.flatMap((e) => (e.type === "text_delta" ? [e.text] : [])).join("")).toBe("The second scene is empty.\n\nFatto.");
  });

  it("leaves a proposal after each scene when several accepted scenes are edited at once", async () => {
    const book = await newUserWithBook();
    const titles = ["One", "Two", "Three", "Four"];
    const sceneIds: string[] = [];
    for (const title of titles) sceneIds.push(handle(await createScene(book.userId, book.bookId, { title, content: "Old text." })));
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds, instruction: "Translate it" }), says("Fatto.")] },
      writer: { doStream: titles.map(() => says("New text.")) },
    });

    await runTurn("Traduci tutte le scene", book, llm);

    expect(toolResultsSeen(llm.chat.doStreamCalls[1])).not.toContain("error");
    const expected = titles.flatMap((title) => [[title, "accepted"], [title, "proposed"]]);
    expect((await timeline(book.bookId)).map((s) => [s.title, s.status])).toEqual(expected);
    const chronological = await db.select().from(scene).where(eq(scene.bookId, book.bookId)).orderBy(scene.chronologicalOrder);
    expect(chronological.map((s) => [s.title, s.status])).toEqual(expected);
  });

  it("leaves no empty proposal when the writer of a new one fails before any text, and keeps the other proposals", async () => {
    const book = await bookWithProposalBetween();
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.first)], instruction: "Write it" }), says("Non ci sono riuscito.")] },
      writer: {
        doStream: async () => {
          throw new Error("the provider is down");
        },
      },
    });

    const events = await runTurn("Scrivi la prima scena", book, llm);

    // The proposal was there while the writer was asked: First, its empty proposal, Between, Second.
    const shown = events.flatMap((e) => (e.type === "scenes" ? [e.scenes.length] : []));
    expect(shown).toEqual([4, 3]);
    expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain("No text came back for this scene");
    expect((await timeline(book.bookId)).map((s) => [s.title, s.status, s.content])).toEqual([
      ["First", "accepted", "Anna finds the letter."],
      ["Between", "proposed", "A proposal."],
      ["Second", "accepted", ""],
    ]);
  });

  it("deletes nothing when the proposal of a failed write was accepted meanwhile: only a proposal is cleaned up", async () => {
    const book = await bookWithTwoScenes();
    // A second proposal on the same scene: accepting one of two makes it a scene of the book.
    await proposeScenes(book.bookId, [{ replaces: book.first.id, title: "First", content: "Another take." }]);
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.first)], instruction: "Write it" }), says("Non ci sono riuscito.")] },
      writer: {
        doStream: async () => {
          // The user accepts the writer's empty proposal while it is being written, then the write fails.
          const [streaming] = (await timeline(book.bookId)).filter((s) => s.status === "proposed" && s.content === "");
          await acceptProposals(book.userId, book.bookId, [streaming!.id]);
          throw new Error("the provider is down");
        },
      },
    });

    await runTurn("Scrivi la prima scena", book, llm);

    // What the user accepted is a scene of the book now: the failed write does not take it away.
    expect((await timeline(book.bookId)).map((s) => [s.title, s.status])).toEqual([
      ["First", "accepted"],
      ["Second", "accepted"],
    ]);
  });

  it("refuses an accept on the book while a turn is writing in it, and takes it once the turn is over", async () => {
    const app = await buildApp();
    const book = await bookWithTwoScenes();
    const headers = { authorization: `Bearer ${app.jwt.sign({ sub: book.userId, email: "", ver: 0 })}` };
    const accept = (ids: string[]) =>
      app.inject({ method: "POST", url: `/api/novel/${book.bookId}/scenes/accept`, headers, payload: { ids } });
    let during: Awaited<ReturnType<typeof accept>> | undefined;
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.first)], instruction: "Write it" }), says("Fatto.")] },
      writer: {
        doStream: async () => {
          // The proposal is in the timeline, empty, and the user clicks Accept on it.
          const [streaming] = (await timeline(book.bookId)).filter((s) => s.status === "proposed");
          during = await accept([streaming!.id]);
          return says("New text.");
        },
      },
    });

    await runTurn("Scrivi la prima scena", book, llm);

    expect(during?.statusCode).toBe(409);
    expect(during?.json().error).toMatch(/Ink is still writing/);
    // Nothing was accepted: the scene keeps its text, the proposal is whole and still a proposal.
    const after = await timeline(book.bookId);
    expect(after.map((s) => [s.title, s.status, s.content])).toEqual([
      ["First", "accepted", "Anna finds the letter."],
      ["First", "proposed", "New text."],
      ["Second", "accepted", "She leaves at dawn."],
    ]);
    const done = await accept([after[1]!.id]);
    expect(done.statusCode).toBe(200);
    expect((await timeline(book.bookId)).map((s) => [s.title, s.content])).toEqual([
      ["First", "New text."],
      ["Second", "She leaves at dawn."],
    ]);
    await app.close();
  });

  it("leaves no empty proposal for the one scene whose writer fails among several edited at once", async () => {
    const book = await newUserWithBook();
    const titles = ["One", "Two", "Three", "Four"];
    const sceneIds: string[] = [];
    for (const title of titles) sceneIds.push(handle(await createScene(book.userId, book.bookId, { title, content: "Old text." })));
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds, instruction: "Translate it" }), says("Fatto.")] },
      writer: {
        doStream: async (options) => {
          if (systemOf(options).includes('# The scene you are working on\n## "Two"')) throw new Error("the provider is down");
          return says("New text.");
        },
      },
    });

    await runTurn("Traduci tutte le scene", book, llm);

    expect(llm.writer.doStreamCalls).toHaveLength(4);
    // The scene that failed says so by its number; the others are told as written.
    const results = toolResultsSeen(llm.chat.doStreamCalls[1]);
    expect(results.match(/No text came back for this scene/g)).toHaveLength(1);
    expect((await timeline(book.bookId)).map((s) => [s.title, s.status, s.content])).toEqual([
      ["One", "accepted", "Old text."],
      ["One", "proposed", "New text."],
      ["Two", "accepted", "Old text."],
      ["Three", "accepted", "Old text."],
      ["Three", "proposed", "New text."],
      ["Four", "accepted", "Old text."],
      ["Four", "proposed", "New text."],
    ]);
  });

  it("lands every proposal when two requests propose in the same book at the same moment", async () => {
    const book = await bookWithTwoScenes();
    // Through the route that proposes scenes: what a request from outside the agent calls.
    const app = await buildApp({ logger: false });
    const headers = { authorization: `Bearer ${app.jwt.sign({ sub: book.userId, email: "", ver: 0 })}` };
    const propose = (proposal: object) =>
      app.inject({ method: "POST", url: `/api/novel/${book.bookId}/scenes/propose`, headers, payload: { scenes: [proposal] } });

    const answers = await Promise.all([
      propose({ replaces: book.first.id, title: "First" }),
      propose({ replaces: book.second.id, title: "Second" }),
      propose({ title: "Opening", afterSceneId: null }),
    ]);
    await app.close();

    expect(answers.map((res) => res.statusCode)).toEqual([200, 200, 200]);
    const rows = await timeline(book.bookId);
    expect(rows.map((s) => [s.title, s.status])).toEqual([
      ["Opening", "proposed"],
      ["First", "accepted"],
      ["First", "proposed"],
      ["Second", "accepted"],
      ["Second", "proposed"],
    ]);
    expect(rows.map((s) => s.orderInChapter)).toEqual([0, 1, 2, 3, 4]);
  });

  it("has prose asked for in the chat written by the writer, on the user's instructions, shown and not saved", async () => {
    const book = await bookWithTwoScenes();
    await db.update(user).set({ instructions: "Always in the present tense." }).where(eq(user.id, book.userId));
    const before = await timeline(book.bookId);
    const llm = mockLLM({
      chat: { doStream: [calls("sampleProse", { instruction: "Two ways to open the scene at the harbour" }), says("Which one?")] },
      writer: { doStream: says("The gulls are already awake.") },
    });

    const events = await runTurn("Fammi un esempio di come potrebbe aprirsi", book, llm);

    // The writer's words reach the user as they are, then a blank line, before the chat's own line.
    expect(events.filter((e) => e.type === "text_delta").map((e) => e.text)).toEqual([
      "The gulls are already awake.",
      "\n\n",
      "Which one?",
    ]);
    expect(events.some((e) => e.type === "error")).toBe(false);
    const system = systemOf(llm.writer.doStreamCalls[0]);
    expect(system).toContain("<account_instructions>\nAlways in the present tense.\n</account_instructions>");
    expect(system).toContain("Anna finds the letter.");
    expect(JSON.stringify(llm.writer.doStreamCalls[0]!.prompt)).toContain("Two ways to open the scene at the harbour");
    // Conversation, not the book: no scene, no proposal, nothing changed.
    expect(await timeline(book.bookId)).toEqual(before);
    // The chat is told the sample was shown, and reads it to talk about it.
    expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain("The gulls are already awake.");
  });

  it("tells the chat that the writer did not answer when a sample comes back empty", async () => {
    const book = await bookWithTwoScenes();
    const llm = mockLLM({
      chat: { doStream: [calls("sampleProse", { instruction: "An opening" }), says("Let me try again.")] },
      writer: { doStream: says("") },
    });

    await runTurn("Un esempio?", book, llm);

    const seen = toolResultsSeen(llm.chat.doStreamCalls[1]);
    expect(seen).toContain("the model did not answer");
    expect(seen).not.toContain("already been shown");
  });

  describe("a writer that leaves out its closing lines", () => {
    const edit = (book: { second: { id: string } }) => calls("editScenes", { writes: "prose", sceneIds: [handle(book.second)], instruction: "Write it" });
    const proposalOf = async (bookId: string) => (await timeline(bookId)).find((s) => s.status === "proposed");

    it("is asked for them in a second, small call: the proposal has its summary and the chat its changes line", async () => {
      const book = await bookWithTwoScenes();
      const llm = mockLLM({
        chat: { doStream: [edit(book), says("Here it is.")] },
        writer: {
          doStream: says("She left before the light."),
          doGenerate: generates("Summary: Anna leaves at dawn.\nChanges: Wrote the outline as prose."),
        },
      });

      const events = await runTurn("Scrivi la seconda scena", book, llm);

      expect(await proposalOf(book.bookId)).toMatchObject({ content: "She left before the light.", summary: "Anna leaves at dawn." });
      expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain("Wrote the outline as prose.");
      expect(events.filter((e) => e.type === "error")).toEqual([]);
      // It reads the scene before and after, and the instruction.
      const asked = JSON.stringify(llm.writer.doGenerateCalls[0]!.prompt);
      expect(asked).toContain("She leaves at dawn.");
      expect(asked).toContain("She left before the light.");
      expect(asked).toContain("Write it");
    });

    it("is not asked again when it wrote them", async () => {
      const book = await bookWithTwoScenes();
      const llm = mockLLM({
        chat: { doStream: [edit(book), says("Here it is.")] },
        writer: { doStream: says("She left before the light.\n## Summary\nAnna leaves.\n## Changes\nWrote it.") },
      });
      await runTurn("Scrivi la seconda scena", book, llm);
      expect(llm.writer.doGenerateCalls).toHaveLength(0);
      expect(await proposalOf(book.bookId)).toMatchObject({ content: "She left before the light.", summary: "Anna leaves." });
    });

    it("keeps the scene when the second call fails, with no summary and no error shown", async () => {
      const book = await bookWithTwoScenes();
      const llm = mockLLM({
        chat: { doStream: [edit(book), says("Here it is.")] },
        writer: { doStream: says("She left before the light."), doGenerate: () => Promise.reject(new Error("no answer")) },
      });
      const events = await runTurn("Scrivi la seconda scena", book, llm);
      expect(await proposalOf(book.bookId)).toMatchObject({ content: "She left before the light.", summary: null });
      expect(events.filter((e) => e.type === "error")).toEqual([]);
    });
  });

  it("shows the user no error when the chat calls a tool with a wrong input and then calls it right", async () => {
    const book = await bookWithTwoScenes();
    const llm = mockLLM({
      chat: {
        doStream: [
          // Seen on a real model: one name for another (`sceneNumber` for `sceneNumbers`). Here the name
          // the tools had while they took numbers, which the turns saved then still show the model.
          calls("editScenes", { writes: "prose", sceneNumbers: [2], instruction: "Write it" }),
          calls("editScenes", { writes: "prose", sceneIds: [handle(book.second)], instruction: "Write it" }),
          says("Here it is."),
        ],
      },
      writer: { doStream: says("She left before the light.") },
    });

    const events = await runTurn("Scrivi la seconda scena", book, llm);

    expect(events.filter((e) => e.type === "error")).toEqual([]);
    expect((await timeline(book.bookId)).find((s) => s.status === "proposed")?.content).toBe("She left before the light.");
    // The chat was told what was wrong with its call, which is how it called again.
    expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain("sceneIds");
  });

  describe("a writer's answer stopped by the output cap", () => {
    const CUT = "The text was cut: it was too long for one answer. Ask me to continue, or for a shorter piece.";
    const textOf = (events: AgentStreamEvent[]) =>
      events.flatMap((e) => (e.type === "text_delta" ? [e.text] : [])).join("");
    const errorsOf = (events: AgentStreamEvent[]) => events.flatMap((e) => (e.type === "error" ? [e.message] : []));

    it("keeps what was written as a proposal, tells the chat it is not whole, and tells the user after the reply", async () => {
      const book = await bookWithTwoScenes();
      const llm = mockLLM({
        chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.second)], instruction: "Write it" }), says("Here it is.")] },
        writer: { doStream: says("She left before the light and", "length") },
      });

      const events = await runTurn("Scrivi la seconda scena", book, llm);

      const proposal = (await timeline(book.bookId)).find((s) => s.status === "proposed");
      expect(proposal?.content).toBe("She left before the light and");
      expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain("not whole");
      expect(errorsOf(events)).toEqual([]);
      expect(textOf(events)).toBe(`Here it is.\n\n${CUT}`);
    });

    it("says the answer was cut, not that the model did not answer, when nothing was written at all", async () => {
      const book = await bookWithTwoScenes();
      const llm = mockLLM({
        chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.second)], instruction: "Write it" }), says("Sorry.")] },
        // Every time it is asked: an answer with no text is asked for once more (`engine/sub-agent.test.ts`).
        writer: { doStream: async () => says("", "length") },
      });

      const events = await runTurn("Scrivi la seconda scena", book, llm);

      expect((await timeline(book.bookId)).some((s) => s.status === "proposed")).toBe(false);
      expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain("was cut before any text");
      expect(toolResultsSeen(llm.chat.doStreamCalls[1])).not.toContain("did not answer");
      expect(textOf(events)).toBe(`Sorry.\n\n${CUT}`);
    });

    it.each([
      ["the reviewer's", calls("review", { check: "causes" }), { doStream: says("The second scene is", "length") }],
      ["a sample's", calls("sampleProse", { instruction: "An opening" }), { doStream: says("The gulls are", "length") }],
      ["an outline's", calls("createScenes", { instruction: "One more scene" }), { doGenerate: generates("## The station\nAnna waits for", "length") }],
      ["a plot's", calls("writePlot", { instruction: "Anna leaves" }), { doGenerate: generates("## Plot\nAnna leaves and", "length") }],
    ])("is said for %s answer too", async (_whose, call, writer) => {
      const book = await bookWithTwoScenes();
      const llm = mockLLM({ chat: { doStream: [call, says("Done.")] }, writer });

      const events = await runTurn("Vai", book, llm);

      expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain("not whole");
      expect(textOf(events).endsWith(`Done.\n\n${CUT}`)).toBe(true);
    });

    it("says nothing of the kind for an answer that ended by itself", async () => {
      const book = await bookWithTwoScenes();
      const llm = mockLLM({
        chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.second)], instruction: "Write it" }), says("Here it is.")] },
        writer: { doStream: says("She left before the light.") },
      });
      const events = await runTurn("Scrivi la seconda scena", book, llm);
      expect(textOf(events)).toBe("Here it is.");
      expect(toolResultsSeen(llm.chat.doStreamCalls[1])).not.toContain("not whole");
    });
  });

  it("gives the user's instructions to the writer and the reviewer, the account's before the book's, and to the chat for its briefs", async () => {
    const book = await bookWithTwoScenes();
    await db.update(user).set({ instructions: "Always in the present tense." }).where(eq(user.id, book.userId));
    await upsertNovelMeta(book.userId, book.bookId, { baseUpdatedAt: null, plot: "Anna leaves." });
    await db.update(novelMeta).set({ instructions: "This book is in the past tense." }).where(eq(novelMeta.bookId, book.bookId));
    const llm = mockLLM({
      chat: {
        doStream: [
          calls("editScenes", { writes: "prose", sceneIds: [handle(book.second)], instruction: "Write it" }),
          calls("createScenes", { instruction: "One more scene" }),
          calls("review", { check: "causes" }),
          says("Fatto."),
        ],
      },
      writer: {
        // With its closing lines, or the writer is asked for them in a call that would take the outline's answer.
        doStream: [says("She left before the light.\n## Summary\nAnna leaves.\n## Changes\nWrote it."), says("Nothing is missing.")],
        doGenerate: generates("## The station\nAnna waits for the train."),
      },
    });

    await runTurn("Scrivi la seconda scena, poi rivedi", book, llm);

    const [writer, reviewer] = llm.writer.doStreamCalls.map(systemOf);
    expect(writer).toMatch(/^You are the writer/);
    expect(reviewer).toMatch(/^You review a novel/);
    for (const system of [writer!, reviewer!, systemOf(llm.writer.doGenerateCalls[0])]) {
      const account = system.indexOf("<account_instructions>\nAlways in the present tense.\n</account_instructions>");
      const ofBook = system.indexOf("<book_instructions>\nThis book is in the past tense.\n</book_instructions>");
      expect(account).toBeGreaterThan(-1);
      expect(ofBook).toBeGreaterThan(account);
      expect(system.slice(0, account)).toContain("`<book_instructions>` wins");
      // Last, after the book: read before it, they lost to its prose and its names about one run in two.
      expect(account).toBeGreaterThan(system.lastIndexOf("Anna leaves."));
    }
    // The chat reads them too, to write briefs that do not go against them.
    for (const call of llm.chat.doStreamCalls) {
      const system = systemOf(call);
      const account = system.indexOf("<account_instructions>\nAlways in the present tense.\n</account_instructions>");
      expect(account).toBeGreaterThan(-1);
      expect(system.indexOf("<book_instructions>\nThis book is in the past tense.\n</book_instructions>")).toBeGreaterThan(account);
      expect(system.slice(0, account)).toContain("never write a brief that goes against");
    }
  });

  it("adds no instructions block when the user wrote none, and only the text that exists when there is one", async () => {
    const book = await bookWithTwoScenes();
    const script = () =>
      mockLLM({
        chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.second)], instruction: "Write it" }), calls("review", { check: "causes" }), says("Fatto.")] },
        writer: { doStream: [says("She left before the light."), says("Nothing is missing.")] },
      });

    const none = script();
    await runTurn("Scrivi e rivedi", book, none);
    for (const call of none.writer.doStreamCalls) expect(systemOf(call)).not.toMatch(/_instructions>|own instructions/);

    await db.update(user).set({ instructions: "  No adverbs.  " }).where(eq(user.id, book.userId));
    const one = script();
    await runTurn("Scrivi e rivedi", book, one);
    for (const call of one.writer.doStreamCalls) {
      expect(systemOf(call)).toContain("<account_instructions>\nNo adverbs.\n</account_instructions>");
      expect(systemOf(call)).not.toContain("<book_instructions>\n");
    }
  });

  it("labels the scene the id names, with the framework's spelling of the beat", async () => {
    const book = await bookWithProposalBetween();
    await upsertNovelMeta(book.userId, book.bookId, { baseUpdatedAt: null, framework: "save_the_cat_beats" });
    const llm = mockLLM({
      chat: { doStream: [calls("labelScene", { sceneIds: [handle(book.second)], beat: "all is lost" }), says("Ecco la scheda.")] },
    });

    const events = await runTurn("Etichetta la terza scena", book, llm);

    const card = events.find((e) => e.type === "proposal");
    expect(card?.type === "proposal" && card.proposal).toEqual({
      kind: "label_scene",
      sceneId: book.second.id,
      beat: "All Is Lost (75%)",
    });
  });

  it("refuses the id of a scene of another book, another user's or the same user's, by handle and by whole UUID, from every tool that takes one: nothing read, nothing written", async () => {
    const book = await bookWithTwoScenes();
    const stranger = await newUserWithBook();
    const theirs = await createScene(stranger.userId, stranger.bookId, { title: "Their scene", content: "A secret of another user." });
    const otherBook = await createBook(book.userId, "Another book");
    const elsewhere = await createScene(book.userId, otherBook.id, { title: "Elsewhere", content: "A secret of the other book." });
    const foreign = [handle(theirs), theirs.id, handle(elsewhere), elsewhere.id];
    const llm = mockLLM({
      chat: {
        doStream: [
          callsTogether(
            ...foreign.flatMap((id): [string, object][] => [
              ["readScene", { sceneIds: [id] }],
              ["splitScene", { sceneIds: [id], instruction: "In two" }],
              ["labelScene", { sceneIds: [id], beat: "Midpoint" }],
              ["editScenes", { writes: "prose", sceneIds: [id], instruction: "Write it" }],
              ["createScenes", { afterSceneId: id, instruction: "One scene" }],
            ]),
          ),
          says("Non esiste."),
        ],
      },
    });
    const everything = async () => [await timeline(book.bookId), await timeline(stranger.bookId), await timeline(otherBook.id)];
    const before = await everything();

    const events = await runTurn("Leggi quella scena", book, llm);

    // Twenty calls, twenty refusals, each the message of an id never issued.
    const refusals = llm.chat.doStreamCalls[1]!.prompt.flatMap((m) => (m.role === "tool" ? m.content : []));
    expect(refusals).toHaveLength(foreign.length * 5);
    for (const part of refusals) {
      expect(part).toMatchObject({
        type: "tool-result",
        output: { type: "json", value: { error: expect.stringMatching(/^No scene of this book has the id "/) } },
      });
      expect(Object.keys((part as { output: { value: object } }).output.value)).toEqual(["error"]);
    }
    // Nothing of the other books reached the model or the user, the writer was never asked, and no row changed.
    const told = JSON.stringify([llm.chat.doStreamCalls[1]!.prompt, events]);
    for (const theirText of ["Their scene", "A secret of another user.", "Elsewhere", "A secret of the other book."]) {
      expect(told).not.toContain(theirText);
    }
    expect(events.filter((e) => e.type === "scenes" || e.type === "proposal" || e.type === "scene_delta")).toEqual([]);
    expect(llm.writer.doStreamCalls).toHaveLength(0);
    expect(llm.writer.doGenerateCalls).toHaveLength(0);
    expect(await everything()).toEqual(before);
  });

  it("answers an id the book does not hold with one message from every tool and writes nothing: another book's, garbled, never issued", async () => {
    const book = await bookWithProposalBetween();
    const other = await bookWithTwoScenes();
    const stranger = handle(other.first);
    const llm = mockLLM({
      chat: {
        doStream: [
          callsTogether(
            ["readScene", { sceneIds: [stranger] }],
            ["readScene", { sceneIds: [other.first.id] }],
            ["splitScene", { sceneIds: [stranger], instruction: "In two" }],
            ["labelScene", { sceneIds: [stranger], beat: "Midpoint" }],
            // One id of the book and one that is not: nothing is written for either.
            ["editScenes", { writes: "prose", sceneIds: [handle(book.first), stranger], instruction: "Write it" }],
            ["createScenes", { afterSceneId: stranger, instruction: "One scene" }],
            // A character lost on the way, and a scene number where an id goes.
            ["editScenes", { writes: "prose", sceneIds: [handle(book.second).slice(0, 7)], instruction: "Write it" }],
            ["readScene", { sceneIds: ["3"] }],
          ),
          says("Non esiste."),
        ],
      },
    });
    const before = [await timeline(book.bookId), await timeline(other.bookId)];

    await runTurn("Leggi quella scena", book, llm);

    const seen = toolResultsSeen(llm.chat.doStreamCalls[1]);
    expect(seen.split("No scene of this book has the id")).toHaveLength(9);
    expect(seen).not.toContain("Anna finds the letter.");
    expect(llm.writer.doStreamCalls).toHaveLength(0);
    expect(llm.writer.doGenerateCalls).toHaveLength(0);
    expect([await timeline(book.bookId), await timeline(other.bookId)]).toEqual(before);
  });

  it("refuses an id two scenes of the book share instead of picking one, and lists each of them under its whole id", async () => {
    const book = await bookWithTwoScenes();
    const twin = handle(book.first) + book.second.id.slice(8);
    await db.update(scene).set({ id: twin }).where(eq(scene.id, book.second.id));
    const llm = mockLLM({
      chat: {
        doStream: [
          calls("editScenes", { writes: "prose", sceneIds: [handle(book.first)], instruction: "Write it" }),
          calls("readScene", { sceneIds: [twin] }),
          says("Quale delle due?"),
        ],
      },
    });

    await runTurn("Scrivi la prima scena", book, llm);

    expect(systemOf(llm.chat.doStreamCalls[0])).toContain(`1. [${book.first.id}] **First**`);
    expect(systemOf(llm.chat.doStreamCalls[0])).toContain(`2. [${twin}] **Second**`);
    expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain("matches 2 scenes of this book");
    expect(llm.writer.doStreamCalls).toHaveLength(0);
    expect((await timeline(book.bookId)).map((s) => s.title)).toEqual(["First", "Second"]);
    expect(toolResultsSeen(llm.chat.doStreamCalls[2])).toContain("She leaves at dawn.");
  });

  it("hits the scenes their ids name when two writes come in one step", async () => {
    const book = await bookWithTwoScenes();
    const llm = mockLLM({
      chat: {
        doStream: [
          // By number, an opening put in first would have made "2" the scene First.
          callsTogether(
            ["createScenes", { afterSceneId: "start", instruction: "An opening" }],
            ["editScenes", { writes: "prose", sceneIds: [handle(book.second)], instruction: "Write it" }],
          ),
          says("Fatto."),
        ],
      },
      writer: {
        doGenerate: generates("## Opening\nThe house, empty."),
        doStream: says("She left before the light."),
      },
    });

    await runTurn("Apri il libro e scrivi l'ultima", book, llm);

    expect(toolResultsSeen(llm.chat.doStreamCalls[1])).not.toContain("error");
    expect((await timeline(book.bookId)).map((s) => [s.title, s.status, s.replaces, s.content])).toEqual([
      ["Opening", "proposed", null, "The house, empty."],
      ["First", "accepted", null, "Anna finds the letter."],
      ["Second", "accepted", null, "She leaves at dawn."],
      ["Second", "proposed", book.second.id, "She left before the light."],
    ]);
  });

  it("edits the scene its id names after a create earlier in the same turn moved its number", async () => {
    const book = await bookWithTwoScenes();
    const llm = mockLLM({
      chat: {
        doStream: [
          calls("createScenes", { afterSceneId: handle(book.first), instruction: "One scene between them" }),
          // The timeline now reads First, The station, Second. Second was 2 and is 3: its id is the one read at the start.
          calls("editScenes", { writes: "prose", sceneIds: [handle(book.second)], instruction: "Write it" }),
          says("Fatto."),
        ],
      },
      writer: {
        doGenerate: generates("## The station\nAnna waits for the train."),
        doStream: says("She left before the light."),
      },
    });

    await runTurn("Aggiungi una scena e scrivi l'ultima", book, llm);

    expect((await timeline(book.bookId)).map((s) => [s.title, s.status, s.replaces, s.content])).toEqual([
      ["First", "accepted", null, "Anna finds the letter."],
      ["The station", "proposed", null, "Anna waits for the train."],
      ["Second", "accepted", null, "She leaves at dawn."],
      ["Second", "proposed", book.second.id, "She left before the light."],
    ]);
    // What the chat is told: each scene touched by id, number and title as they are now, and no other scene.
    const [, , , proposal] = await timeline(book.bookId);
    const { createScenes: created, editScenes: edited } = resultsSeen(llm.chat.doStreamCalls[2]);
    expect(created).toMatchObject({ scenes: [{ sceneNumber: 2, title: "The station", replaces: null }] });
    expect(edited).toMatchObject({
      scenes: [
        {
          sceneId: handle(book.second),
          sceneNumber: 3,
          title: "Second",
          proposal: { sceneId: handle(proposal!), sceneNumber: 4, title: "Second" },
        },
      ],
    });
    for (const result of [created, edited]) {
      expect(result).not.toHaveProperty("timeline");
      expect(JSON.stringify(result)).not.toContain("First");
      expect(result).toMatchObject({ shown: expect.stringContaining("Call a scene this result does not list by its title") });
    }
  });

  it("names the scene it acted on in every tool's result: id, number and title", async () => {
    const book = await bookWithTwoScenes();
    await upsertNovelMeta(book.userId, book.bookId, { baseUpdatedAt: null, framework: "save_the_cat_beats" });
    const llm = mockLLM({
      chat: {
        doStream: [
          callsTogether(
            ["readScene", { sceneIds: [handle(book.second)] }],
            ["searchScenes", { query: "letter" }],
            ["labelScene", { sceneIds: [handle(book.first)], beat: "Midpoint" }],
          ),
          calls("splitScene", { sceneIds: [handle(book.first)], instruction: "In two" }),
          calls("editScenes", { writes: "prose", sceneIds: [handle(book.first)], instruction: "Write it" }),
          says("Fatto."),
        ],
      },
      writer: {
        doGenerate: generates("## The letter\nAnna finds it.\n\n## The reading\nShe reads it twice."),
        doStream: async () => {
          throw new Error("the provider is down");
        },
      },
    });

    await runTurn("Leggi, cerca, etichetta, dividi e scrivi", book, llm);

    const first = { sceneId: handle(book.first), sceneNumber: 1, title: "First" };
    const rows = await timeline(book.bookId);
    expect(rows.map((s) => s.title)).toEqual(["First", "The letter", "The reading", "Second"]);
    const seen = resultsSeen(llm.chat.doStreamCalls[3]);
    expect(seen.readScene).toMatchObject({ sceneId: handle(book.second), sceneNumber: 2, title: "Second", content: "She leaves at dawn." });
    expect(seen.searchScenes).toMatchObject({ hits: [first] });
    expect(seen.labelScene).toMatchObject({ ...first, proposal: { kind: "label_scene", sceneId: book.first.id } });
    expect(seen.splitScene).toMatchObject({
      original: first,
      scenes: [
        { sceneId: handle(rows[1]!), sceneNumber: 2, title: "The letter" },
        { sceneId: handle(rows[2]!), sceneNumber: 3, title: "The reading" },
      ],
    });
    expect(seen.splitScene).not.toHaveProperty("timeline");
    // An edit that failed still says which scene it was for.
    expect(seen.editScenes).toMatchObject({ scenes: [{ ...first, error: "No text came back for this scene: nothing was written. Tell the user, and offer to try again." }] });
  });

  it("tells the chat what to do when a search finds nothing: one word once more, then ask the user", async () => {
    const book = await bookWithTwoScenes();
    const llm = mockLLM({
      chat: { doStream: [calls("searchScenes", { query: "zebra umbrella" }), calls("searchScenes", { query: "zebra" }), says("Niente.")] },
    });

    await runTurn("Cerca la scena della zebra", book, llm);

    expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain("Search once more with one word only");
    expect(toolResultsSeen(llm.chat.doStreamCalls[1])).not.toContain("Do not search again");
    expect(toolResultsSeen(llm.chat.doStreamCalls[2])).toContain("Do not search again");
  });

  it("refuses to label a proposed scene: the user accepts or discards it first", async () => {
    const book = await bookWithTwoScenes();
    await upsertNovelMeta(book.userId, book.bookId, { baseUpdatedAt: null, framework: "save_the_cat_beats" });
    const [proposal] = await proposeScenes(book.bookId, [{ title: "Between", content: "A proposal.", afterSceneId: book.first.id }]);
    const llm = mockLLM({ chat: { doStream: [calls("labelScene", { sceneIds: [handle(proposal!)], beat: "Midpoint" }), says("No.")] } });

    const events = await runTurn("Etichetta la proposta", book, llm);

    expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain("is a proposal");
    expect(events.map((e) => e.type)).not.toContain("proposal");
  });

  it("tells the chat the timeline's numbers as they are after a create", async () => {
    const book = await bookWithTwoScenes();
    const llm = mockLLM({
      chat: { doStream: [calls("createScenes", { afterSceneId: "start", instruction: "An opening, and a new Second" }), says("Fatto.")] },
      // The writer read First as 1 and Second as 2.
      writer: { doGenerate: generates("## Opening\nThe house, empty.\n\n## Second, again\nreplaces: 2\nShe leaves at night.") },
    });

    await runTurn("Apri il libro e rifai la seconda", book, llm);

    expect((await timeline(book.bookId)).map((s) => s.title)).toEqual(["Opening", "First", "Second", "Second, again"]);
    const [message] = llm.chat.doStreamCalls[1]!.prompt.filter((m) => m.role === "tool");
    const [part] = message!.content;
    const result = part?.type === "tool-result" && part.output.type === "json" ? part.output.value : undefined;
    // Second is the third card now: the scene a proposal replaces is named by id, by that number and by its title.
    expect(result).toMatchObject({
      scenes: [
        { sceneNumber: 1, title: "Opening", replaces: null },
        { sceneNumber: 4, title: "Second, again", replaces: { sceneId: handle(book.second), sceneNumber: 3, title: "Second" } },
      ],
    });
    expect(result).not.toHaveProperty("timeline");
  });

  it("logs every call to the provider under the turn: the chat's requests and the writer's", async () => {
    const book = await newUserWithBook();
    const outline = "## The letter\ncategory: plot\nAnna finds the letter.";
    const llm = mockLLM({
      chat: { doStream: [calls("createScenes", { instruction: "One opening scene" }), says("Ho proposto una scena.")] },
      writer: { doGenerate: generates(outline) },
    });

    await runTurn("Proponi una scena", book, llm);

    const [saved] = await savedTurns(book.bookId);
    const rows = await loggedCalls(book.bookId);
    expect(rows.map((r) => [r.role, r.turnId, r.userId])).toEqual([
      ["chat", saved!.id, book.userId],
      ["writer", saved!.id, book.userId],
      ["chat", saved!.id, book.userId],
    ]);
    const [asked, written, answered] = rows;
    expect(asked).toMatchObject({
      provider: "mock-provider",
      model: "mock-model-id",
      responseText: "",
      toolCalls: [{ toolName: "createScenes", input: JSON.stringify({ instruction: "One opening scene" }) }],
      inputTokens: 10,
      cachedInputTokens: 4,
      outputTokens: 5,
      error: null,
    });
    expect(asked!.system).toContain("# The user's novel");
    expect(asked!.messages).toEqual([{ role: "user", content: [{ type: "text", text: "Proponi una scena" }] }]);
    expect(asked!.durationMs).toBeGreaterThanOrEqual(0);
    expect(written).toMatchObject({ responseText: outline, toolCalls: [], inputTokens: 10, outputTokens: 5 });
    expect(written!.system).toContain("# The novel");
    expect(JSON.stringify(written!.messages)).toContain("One opening scene");
    expect(answered).toMatchObject({ responseText: "Ho proposto una scena.", toolCalls: [] });
    expect(JSON.stringify(answered!.messages)).toContain("tool-result");
  });

  it("logs the reviewer and the summary under their own role, though they run on the writer's model", async () => {
    const book = await newUserWithBook();
    // Prose with no summary: the turn indexes it before the chat reads the book.
    await createScene(book.userId, book.bookId, { title: "Written", content: "word ".repeat(200) });
    const llm = mockLLM({
      chat: { doStream: [calls("review", { check: "causes" }), says("Fatto.")] },
      writer: { doGenerate: generates("Anna leaves."), doStream: says("Nothing is missing.") },
    });

    await runTurn("Rivedi la struttura", book, llm);

    const rows = await loggedCalls(book.bookId);
    expect(rows.map((r) => [r.role, r.responseText])).toEqual([
      ["summary", "Anna leaves."],
      ["chat", ""],
      ["reviewer", "Nothing is missing."],
      ["chat", "Fatto."],
    ]);
    expect(rows[0]!.system).toContain("You index the scenes of a novel.");
    expect(rows[2]!.system).toContain("# Counts");
  });

  it("deletes the logged calls with the user's account", async () => {
    const book = await newUserWithBook();
    await runTurn("Ciao", book, mockLLM({ chat: { doStream: says("Ciao.") } }));
    expect(await loggedCalls(book.bookId)).toHaveLength(1);

    await db.delete(bookTable).where(eq(bookTable.id, book.bookId));
    await db.delete(user).where(eq(user.id, book.userId));

    expect(await db.select().from(llmCall).where(eq(llmCall.userId, book.userId))).toEqual([]);
  });

  it("logs a call the provider refuses with its error, and never the key the provider echoes", async () => {
    const book = await newUserWithBook();
    const apiKey = "sk-test-RECOGNISABLE-0042";
    const llm = {
      ...mockLLM({
        chat: {
          doStream: async () => {
            throw new Error(`401 Unauthorized: invalid key ${apiKey}`);
          },
        },
      }),
      redact: redactKey(apiKey),
    };

    await runTurn("Ciao", book, llm);

    const rows = await loggedCalls(book.bookId);
    expect(rows.map((r) => [r.role, r.error, r.responseText])).toEqual([
      ["chat", "401 Unauthorized: invalid key [key]", ""],
    ]);
    expect(rows[0]!.messages).toEqual([{ role: "user", content: [{ type: "text", text: "Ciao" }] }]);
    expect(JSON.stringify(rows)).not.toContain(apiKey);
  });

  it("keeps the key out of the server's log when a provider error carries it, with the request, in every field", async () => {
    const book = await newUserWithBook();
    const apiKey = "sk-test-RECOGNISABLE-0043";
    const logged: { level: string; details: object; message: string }[] = [];
    const recording: AgentLog = {
      info: (details, message) => logged.push({ level: "info", details, message }),
      warn: (details, message) => logged.push({ level: "warn", details, message }),
      error: (details, message) => logged.push({ level: "error", details, message }),
    };
    const refusal = new APICallError({
      message: `Incorrect API key provided: ${apiKey}`,
      url: `https://provider.example/v1/chat/completions?key=${apiKey}`,
      requestBodyValues: { model: "m", authorization: `Bearer ${apiKey}`, messages: [{ role: "user", content: "the whole book" }] },
      statusCode: 401,
      responseHeaders: { "x-echo": apiKey },
      responseBody: JSON.stringify({ error: { message: `invalid key ${apiKey}` } }),
      cause: new Error(`upstream said no to ${apiKey}`),
    });
    const llm = { ...mockLLM({ chat: { doStream: async () => { throw refusal; } } }), redact: redactKey(apiKey) };

    const events: AgentStreamEvent[] = [];
    for await (const event of agentChat("Ciao", book.bookId, book.userId, recording, llm)) events.push(event);

    expect(events.at(-1)).toEqual({ type: "error", message: "the model did not answer" });
    // As a logger writes it: every own property of an error, its message, stack and cause included.
    const written = JSON.stringify(logged, (_key, value: unknown) =>
      value instanceof Error ? { ...value, name: value.name, message: value.message, stack: value.stack, cause: value.cause } : value,
    );
    expect(written).not.toContain(apiKey);
    expect(written).not.toContain("the whole book");
    const failure = logged.find((entry) => entry.message === "agent turn failed");
    expect(failure).toMatchObject({
      level: "error",
      details: {
        failure: {
          name: "AI_APICallError",
          message: "Incorrect API key provided: [key]",
          statusCode: 401,
          url: "https://provider.example/v1/chat/completions?key=[key]",
          responseBody: '{"error":{"message":"invalid key [key]"}}',
          cause: "upstream said no to [key]",
        },
      },
    });
    expect(JSON.stringify(await loggedCalls(book.bookId))).not.toContain(apiKey);
  });

  describe("a model call that fails with an error echoing the key and carrying the book", () => {
    const apiKey = "sk-test-RECOGNISABLE-0044";
    const refuse = async (): Promise<never> => {
      throw new APICallError({
        message: `Incorrect API key provided: ${apiKey}`,
        url: `https://provider.example/v1/chat/completions?key=${apiKey}`,
        requestBodyValues: { authorization: `Bearer ${apiKey}`, messages: [{ role: "user", content: "Anna finds the letter." }] },
        statusCode: 401,
        responseBody: JSON.stringify({ error: { message: `invalid key ${apiKey}` } }),
      });
    };
    const summary = generates("Anna finds a letter.");

    it.each([
      ["the chat's", () => ({ chat: { doStream: refuse } })],
      [
        "the writer's",
        (book: TwoScenes) => ({
          chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.first)], instruction: "Write it" }), says("Fatto.")] },
          writer: { doGenerate: summary, doStream: refuse },
        }),
      ],
      [
        "the reviewer's",
        () => ({ chat: { doStream: [calls("review", { check: "causes" }), says("Fatto.")] }, writer: { doGenerate: summary, doStream: refuse } }),
      ],
    ])("writes nothing of them on the console, and the failure once in the server's log: %s", async (_whose, script) => {
      const book = await bookWithTwoScenes();
      const logged: { details: object; message: string }[] = [];
      const recording: AgentLog = { ...silent, error: (details, message) => logged.push({ details, message }) };
      const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
      // As a console or a logger writes it: every own property of an error, its message, stack and cause included.
      const written = (value: unknown) =>
        JSON.stringify(value, (_key, v: unknown) =>
          v instanceof Error ? { ...v, name: v.name, message: v.message, stack: v.stack, cause: v.cause } : v,
        );

      try {
        for await (const _ of agentChat("Scrivi", book.bookId, book.userId, recording, { ...mockLLM(script(book)), redact: redactKey(apiKey) }));

        const all = written([consoleError.mock.calls, logged]);
        expect(all).not.toContain(apiKey);
        expect(all).not.toContain("Anna finds the letter.");
      } finally {
        consoleError.mockRestore();
      }
      expect(logged.map((entry) => entry.message)).toEqual(["agent turn failed"]);
      expect(logged[0]!.details).toMatchObject({
        failure: {
          name: "AI_APICallError",
          message: "Incorrect API key provided: [key]",
          statusCode: 401,
          url: "https://provider.example/v1/chat/completions?key=[key]",
        },
      });
    });
  });

  describe("a tool whose model call fails with an error echoing the key", () => {
    const apiKey = "sk-test-RECOGNISABLE-0053";
    const providerSaid = "Incorrect API key provided";
    const refuse = async (): Promise<never> => {
      throw new APICallError({
        message: `${providerSaid}: ${apiKey}`,
        url: "https://provider.example/v1/chat/completions",
        requestBodyValues: {},
        statusCode: 401,
        responseBody: JSON.stringify({ error: { message: `invalid key ${apiKey}` } }),
      });
    };

    it.each([
      ["createScenes", () => ({ instruction: "Two opening scenes" })],
      ["splitScene", (book: TwoScenes) => ({ sceneIds: [handle(book.first)], instruction: "In two" })],
      ["writePlot", () => ({ instruction: "A woman finds a letter" })],
      ["editScenes", (book: TwoScenes) => ({ sceneIds: [handle(book.first)], instruction: "Write it", writes: "prose" })],
      ["review", () => ({ check: "causes" })],
    ])("hands the chat model a line of its own, and stores nothing of the provider's: %s", async (toolName, input) => {
      const book = await bookWithTwoScenes();
      const logged: { details: object; message: string }[] = [];
      const recording: AgentLog = { ...silent, error: (details, message) => logged.push({ details, message }) };
      const llm = {
        ...mockLLM({
          chat: { doStream: [calls(toolName, input(book)), says("Non ci sono riuscito.")] },
          writer: { doGenerate: refuse, doStream: refuse },
        }),
        redact: redactKey(apiKey),
      };

      const events: AgentStreamEvent[] = [];
      for await (const event of agentChat("Fallo", book.bookId, book.userId, recording, llm)) events.push(event);

      // The turn went on: the chat model was asked again with the tool's answer, and the turn was saved.
      expect(llm.chat.doStreamCalls).toHaveLength(2);
      const turns = await savedTurns(book.bookId);
      expect(turns).toHaveLength(1);
      const rows = await loggedCalls(book.bookId);
      // What the call log keeps of the failed call itself is its error, the key cut: not what is checked here.
      const kept = JSON.stringify([llm.chat.doStreamCalls[1]!.prompt, turns, rows.map((r) => [r.messages, r.responseText])]);
      expect(kept).not.toContain(apiKey);
      expect(kept).not.toContain(providerSaid);
      expect(JSON.stringify(rows)).not.toContain(apiKey);
      expect(toolResultsSeen(llm.chat.doStreamCalls[1])).toContain(toolName === "editScenes" ? "No text came back for this scene" : "the model did not answer");
      // The failure is in the server's log once, the key cut.
      expect(logged.map((entry) => entry.message)).toEqual(["agent turn failed"]);
      expect(JSON.stringify(logged)).toContain(`${providerSaid}: [key]`);
      // editScenes answers scene by scene, and the chat model tells the user; the others fail whole.
      if (toolName !== "editScenes") {
        expect(events).toContainEqual({ type: "error", message: `${toolName} failed: the model did not answer` });
      }
    });
  });

  it("logs a call that breaks mid-stream with what had arrived", async () => {
    const book = await newUserWithBook();
    const llm = mockLLM({
      chat: {
        doStream: async () => ({
          stream: new ReadableStream({
            start(controller) {
              controller.enqueue({ type: "stream-start", warnings: [] });
              controller.enqueue({ type: "text-start", id: "t" });
              controller.enqueue({ type: "text-delta", id: "t", delta: "Allora" });
            },
            // Once what was sent has been read.
            pull(controller) {
              controller.error(new Error("socket hang up"));
            },
          }),
        }),
      },
    });

    await runTurn("Ciao", book, llm);

    expect((await loggedCalls(book.bookId)).map((r) => [r.error, r.responseText])).toEqual([["socket hang up", "Allora"]]);
  });

  it("logs a call the user stopped", async () => {
    const book = await newUserWithBook();
    const llm = mockLLM({
      chat: {
        doStream: async ({ abortSignal }) => ({
          stream: new ReadableStream({
            start(controller) {
              controller.enqueue({ type: "stream-start", warnings: [] });
              controller.enqueue({ type: "text-start", id: "t" });
              controller.enqueue({ type: "text-delta", id: "t", delta: "Allora" });
              abortSignal?.addEventListener("abort", () => controller.error(abortSignal.reason));
            },
          }),
        }),
      },
    });

    for await (const _ of agentChat("Scrivi", book.bookId, book.userId, silent, llm)) stopTurn(book.userId, book.bookId);

    // The stream ends after the turn has: the row follows it.
    await vi.waitFor(async () =>
      expect((await loggedCalls(book.bookId)).map((r) => [r.error, r.responseText])).toEqual([["stopped", "Allora"]]),
    );
  });

  it("completes the turn when the log cannot be written, and says so on the server's log", async () => {
    const book = await newUserWithBook();
    const error = vi.fn();
    const events: AgentStreamEvent[] = [];
    // A model name the database refuses, a text column holding no NUL: the row cannot be written.
    const llm = mockLLM({ chat: { modelId: "mock\u0000", doStream: says("Ciao.") } });
    for await (const event of agentChat("Ciao", book.bookId, book.userId, { ...silent, error }, llm)) {
      events.push(event);
    }

    expect(events.map((e) => e.type)).toEqual(["text_delta", "usage", "done"]);
    expect(error).toHaveBeenCalledWith(expect.objectContaining({ err: expect.anything() }), "llm call not logged");
  });
});
