import { readdirSync } from "node:fs";
import { asSchema, type FlexibleSchema } from "ai";
import { describe, expect, it } from "vitest";
import { loadPrompt } from "./prompts.js";
import { newUserWithBook } from "../test/book.js";
import { mockLLM } from "../test/mock-llm.js";
import { createAgentTools } from "./agent.tools.js";
import { openBookStore } from "../modules/agent/book-store.js";
import { TurnUsage } from "./turn.js";

const llm = mockLLM();
const book = await newUserWithBook();
const tools = createAgentTools({
  store: await openBookStore(book.userId, book.bookId),
  history: [],
  usage: new TurnUsage(),
  signal: new AbortController().signal,
  emit: () => {},
  failed: () => {},
  llm: { ...llm, reviewer: llm.writer, summary: llm.writer },
  instructions: { account: "", book: "" },
  notesRead: new Set(),
});

describe("the tools' descriptions", () => {
  it("come from the prompts folder, one file per tool and no file without a tool", () => {
    const files = readdirSync(new URL("./prompts/tools", import.meta.url)).sort();
    expect(files).toEqual(Object.keys(tools).sort().map((name) => `${name}.md`));
    for (const [name, tool] of Object.entries(tools)) {
      expect(tool.description).toBe(loadPrompt(`tools/${name}.md`));
      expect(tool.description).not.toBe("");
    }
  });

  it("sit next to the summary prompt, a file like the others", () => {
    expect(loadPrompt("summary.system.md")).toContain("You index the scenes of a novel.");
  });
});

describe("the tools' inputs", () => {
  const schemaOf = (name: keyof typeof tools) => asSchema(tools[name].inputSchema as FlexibleSchema<unknown>);
  const accepts = async (name: keyof typeof tools, input: object) => (await schemaOf(name).validate!(input)).success;

  it("take scene ids under one name, `sceneIds`: a list, of exactly one for the tools that act on one scene", async () => {
    expect(await accepts("editScenes", { writes: "prose", sceneIds: ["5d0e77a2", "9c41b0f3"], instruction: "Write it" })).toBe(true);
    expect(await accepts("readScene", { sceneIds: ["5d0e77a2"] })).toBe(true);
    expect(await accepts("splitScene", { sceneIds: ["5d0e77a2"], instruction: "In two" })).toBe(true);
    expect(await accepts("labelScene", { sceneIds: ["5d0e77a2"], beat: "Midpoint" })).toBe(true);

    expect(await accepts("readScene", { sceneIds: ["5d0e77a2", "9c41b0f3"] })).toBe(false);
    expect(await accepts("readScene", { sceneIds: [] })).toBe(false);
    expect(await accepts("splitScene", { sceneIds: ["5d0e77a2", "9c41b0f3"], instruction: "In two" })).toBe(false);
    expect(await accepts("labelScene", { sceneIds: ["5d0e77a2", "9c41b0f3"], beat: "Midpoint" })).toBe(false);
  });

  it("take null for every field that can be left out, say so in the schema, and still describe it", async () => {
    const optional: string[] = [];
    for (const [name, tool] of Object.entries(tools)) {
      const { properties = {}, required = [] } = await asSchema(tool.inputSchema as FlexibleSchema<unknown>).jsonSchema;
      for (const [field, schema] of Object.entries(properties)) {
        if (required.includes(field)) continue;
        optional.push(`${name}.${field}`);
        expect(JSON.stringify(schema), `${name}.${field}`).toContain('"null"');
        expect(schema, `${name}.${field}`).toHaveProperty("description");
      }
    }
    expect(optional).toContain("proposeChange.characterId");
    expect(await schemaOf("moveScene").validate!({ sceneIds: ["5d0e77a2"], chapterId: null, beforeSceneId: null, afterSceneId: "9c41b0f3" })).toEqual({
      success: true,
      value: { sceneIds: ["5d0e77a2"], afterSceneId: "9c41b0f3" },
    });
  });

  it("place new scenes after a scene's id, at the start of the book, or at its end", async () => {
    expect(await accepts("createScenes", { afterSceneId: "5d0e77a2", instruction: "One scene" })).toBe(true);
    expect(await accepts("createScenes", { afterSceneId: "start", instruction: "One scene" })).toBe(true);
    expect(await accepts("createScenes", { instruction: "One scene" })).toBe(true);
  });

  it("read one to five notes at once, by id", async () => {
    expect(await accepts("readNotes", { noteIds: ["5d0e77a2"] })).toBe(true);
    expect(await accepts("readNotes", { noteIds: ["a", "b", "c", "d", "e"].map((c) => c.repeat(8)) })).toBe(true);
    expect(await accepts("readNotes", { noteIds: [] })).toBe(false);
    expect(await accepts("readNotes", { noteIds: ["a", "b", "c", "d", "e", "f"].map((c) => c.repeat(8)) })).toBe(false);
    expect(await accepts("readNotes", { noteIds: [4] })).toBe(false);
  });

  it("move a scene by its id, to a chapter's id or the loose scenes, next to a scene or with no place", async () => {
    expect(await accepts("moveScene", { sceneIds: ["5d0e77a2"] })).toBe(true);
    expect(await accepts("moveScene", { sceneIds: ["5d0e77a2"], chapterId: "9c41b0f3" })).toBe(true);
    expect(await accepts("moveScene", { sceneIds: ["5d0e77a2"], chapterId: "loose" })).toBe(true);
    expect(await accepts("moveScene", { sceneIds: ["5d0e77a2"], beforeSceneId: "9c41b0f3" })).toBe(true);
    expect(await accepts("moveScene", { sceneIds: ["5d0e77a2"], afterSceneId: "9c41b0f3" })).toBe(true);

    // One scene at a time, no place by number, and no name the tool does not have.
    expect(await accepts("moveScene", { sceneIds: ["5d0e77a2", "9c41b0f3"] })).toBe(false);
    expect(await accepts("moveScene", { sceneIds: ["5d0e77a2"], position: 3 })).toBe(false);
    expect(await accepts("moveScene", { sceneIds: ["5d0e77a2"], chapter: "Chapter 2" })).toBe(false);
  });

  it("set the framework by its id, or none, and nothing else", async () => {
    expect(await accepts("setFramework", { framework: "three_acts" })).toBe(true);
    expect(await accepts("setFramework", { framework: "none" })).toBe(true);

    expect(await accepts("setFramework", {})).toBe(false);
    expect(await accepts("setFramework", { framework: "Three acts" })).toBe(false);
    expect(await accepts("setFramework", { framework: "three_acts", beat: "Setup" })).toBe(false);
  });

  it("move a chapter by its id, next to a chapter or with no place", async () => {
    expect(await accepts("moveChapter", { chapterId: "9c41b0f3" })).toBe(true);
    expect(await accepts("moveChapter", { chapterId: "9c41b0f3", beforeChapterId: "5d0e77a2" })).toBe(true);
    expect(await accepts("moveChapter", { chapterId: "9c41b0f3", afterChapterId: "5d0e77a2" })).toBe(true);

    expect(await accepts("moveChapter", {})).toBe(false);
    expect(await accepts("moveChapter", { chapterId: "9c41b0f3", position: 1 })).toBe(false);
    expect(await accepts("moveChapter", { chapterId: "9c41b0f3", chapterNumber: 2 })).toBe(false);
  });

  it("accept no scene number: not as a parameter, not in place of an id", async () => {
    for (const name of Object.keys(tools) as (keyof typeof tools)[]) {
      const names = Object.keys((await schemaOf(name).jsonSchema).properties ?? {});
      for (const gone of ["sceneNumber", "sceneNumbers", "afterSceneNumber"]) expect(names).not.toContain(gone);
    }
    expect(await accepts("readScene", { sceneIds: [1] })).toBe(false);
    expect(await accepts("readScene", { sceneNumbers: [1] })).toBe(false);
    expect(await accepts("editScenes", { writes: "prose", sceneIds: [1, 2], instruction: "Write it" })).toBe(false);
    expect(await accepts("editScenes", { writes: "prose", sceneNumbers: [1, 2], instruction: "Write it" })).toBe(false);
    expect(await accepts("splitScene", { sceneNumbers: [1], instruction: "In two" })).toBe(false);
    expect(await accepts("labelScene", { sceneNumbers: [1], beat: "Midpoint" })).toBe(false);
    expect(await accepts("createScenes", { afterSceneId: 0, instruction: "One scene" })).toBe(false);
    // The shape of a turn saved before: refused, or the scenes would land at the end of the book without a word.
    expect(await accepts("createScenes", { afterSceneNumber: 1, instruction: "One scene" })).toBe(false);
  });
});
