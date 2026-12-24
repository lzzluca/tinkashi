import { afterEach, describe, expect, it, vi } from "vitest";
import { db } from "../../db/index.js";
import { newUserWithBook } from "../../test/book.js";
import { calls, handle, mockLLM, says } from "../../test/mock-llm.js";
import { createScene } from "../novel/novel.service.js";
import { agentChat, type AgentLog } from "./agent.service.js";

const silent: AgentLog = { info() {}, warn() {}, error() {} };

afterEach(() => void vi.restoreAllMocks());

describe("what one tool call loads of the book", () => {
  it("editScenes on four scenes: the whole book once for the chat and once for the tool, however many scenes", async () => {
    const book = await newUserWithBook();
    const titles = ["One", "Two", "Three", "Four"];
    const sceneIds: string[] = [];
    for (const title of titles) sceneIds.push(handle(await createScene(book.userId, book.bookId, { title, content: "Old text." })));
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds, instruction: "Translate it" }), says("Fatto.")] },
      writer: { doStream: titles.map(() => says("New text.")) },
    });
    // Only a Book snapshot reads the notes: one read of the table is one load of the whole book.
    const queries = vi.spyOn(db.$client, "unsafe");

    const events = [];
    for await (const event of agentChat("Traduci tutte le scene", book.bookId, book.userId, silent, llm)) events.push(event);

    expect(events.at(-1)).toMatchObject({ type: "done" });
    expect(queries.mock.calls.filter(([query]) => query.includes('from "note"')).length).toBe(2);
  });
});
