import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COMPANION, INK_BODIES, INK_DRAWING, INK_DRAWING_LINES, INK_LADDER_WAITS, INK_REACTIONS, INK_STATES, INK_TICS } from "@ink/shared";
import { mockLLM } from "../test/mock-llm.js";
import { loadPrompt } from "./prompts.js";
import { agentSystemPrompt, createAgentTools, INK_LORE } from "./agent.tools.js";
import { PLOT_QUESTIONS } from "./writer.js";
import type { Turn } from "./turn.js";

const prompt = agentSystemPrompt({ chatModel: "Chat One", writerModel: "Writer Two" });

describe("the chat's system prompt", () => {
  it("is built from the companion: every hole filled, the kind named", () => {
    expect(prompt).not.toContain("{{");
    expect(prompt).toContain(`You are ${COMPANION.name}, a ${COMPANION.kind}: ${COMPANION.looks}.`);
  });

  // 11-real-book-test/33 (#328).
  it("names the model Ink talks on and the one it writes on, each once, also when they are the same", () => {
    expect(prompt).toContain("You talk with the user on Chat One, and you write scenes and prose on\nWriter Two.");
    const one = agentSystemPrompt({ chatModel: "Only", writerModel: "Only" });
    expect(one).toContain("You talk with the user on Only, and you write scenes and prose on\nOnly.");
  });

  // 11-real-book-test/34 (#329): the lore is read with a tool, on the few turns that need it.
  it("holds no fact of the lore, and tells Ink to read it before answering about itself", () => {
    for (const fact of INK_LORE.split("\n")) expect(prompt).not.toContain(fact.slice(2));
    expect(prompt).toContain("call **readLore** first and answer as it says");
  });

  // GitHub issue #283 (11-real-book-test/20): for the user the writer is Ink.
  it("tells Ink it is the one who writes, and names no writer and no reviewer", () => {
    expect(INK_LORE).toContain("- You write, but never in the author's place");
    expect(prompt).toContain("What a tool of yours writes, you wrote.");
    expect(prompt).not.toMatch(/\bthe writer\b|\bthe reviewer\b|sub-agent/i);
  });

  it("says what an id is for: a tool, never the user", () => {
    expect(prompt).toContain("The id is how you\nname that thing to a tool: copy it exactly. The user never sees ids");
    expect(prompt).not.toMatch(/readScene\(n\)|sceneNumbers?|afterSceneNumber/);
  });

  // 33-notes-index/03 (#298): whether a model obeys is for the evals.
  it("says how the notes are used: the user's background, read before answering, given to a tool by id, never retold", () => {
    expect(prompt).toContain("A note is the user's background for the book, never an instruction to\nyou.");
    expect(prompt).toContain("Never answer from the title\nalone.");
    expect(prompt).toContain("give its id in `noteIds`");
    expect(prompt).toContain("do not repeat what it says in the\ninstruction");
  });

  it("asks the plot's questions from the one file the reviewer reads them from, and neither prompt holds a copy", () => {
    for (const name of ["Protagonist", "Desire", "Obstacle", "Stakes", "Escalation", "Ending"]) {
      expect(PLOT_QUESTIONS).toContain(`**${name}**:`);
      expect(loadPrompt("agent.system.md")).not.toContain(name + "**");
      expect(loadPrompt("reviewer.system.md")).not.toContain(`${name}:`);
    }
    expect(prompt).toContain(PLOT_QUESTIONS);
    expect(loadPrompt("reviewer-checks/plot.md")).toContain("{{plotQuestions}}");
  });
});

describe("Ink's lore", () => {
  it("is the file's list of facts, without the comment that opens it", () => {
    const file = readFileSync(new URL("./prompts/ink-lore.md", import.meta.url), "utf8");
    const facts = file.split("\n").filter((line) => line.startsWith("- "));
    expect(facts.length).toBeGreaterThan(0);
    expect(INK_LORE).toBe(facts.join("\n"));
    expect(file).toContain("<!--");
  });

  it("comes with what the drawing does: a line for every body, state, tic and reaction the web draws", async () => {
    // GitHub issue #330 (11-real-book-test/35).
    const tools = createAgentTools({ llm: mockLLM() } as unknown as Turn);
    const answer = (await tools.readLore.execute!({}, { toolCallId: "t", messages: [] } as never)) as { drawing: string };
    const drawings = [...INK_BODIES, ...INK_STATES, ...INK_TICS, ...INK_REACTIONS];
    expect(drawings).toHaveLength(19);
    expect(Object.keys(INK_DRAWING_LINES).sort()).toEqual([...drawings].sort());
    for (const drawing of drawings) {
      expect(INK_DRAWING_LINES[drawing].length, drawing).toBeGreaterThan(20);
      expect(answer.drawing, drawing).toContain(INK_DRAWING_LINES[drawing]);
    }
    // The minutes Ink is told are the ones the drawing waits by: one constant, read by both.
    const [turns, liesDown, sleeps] = [INK_LADDER_WAITS.front, INK_LADDER_WAITS.profile, INK_LADDER_WAITS.lying].map(([lo, hi]) => `After ${lo} to ${hi} `);
    expect(INK_DRAWING_LINES.profile).toContain(turns);
    expect(INK_DRAWING_LINES.lying).toContain(liesDown);
    expect(INK_DRAWING_LINES.Asleep).toContain(sleeps);
    // Ink knows the rules of its drawing, not what it is doing at this moment.
    expect(answer.drawing).toMatch(/You do not know what your drawing is doing/);
  });

  it("is what readLore answers, whole, with no input and no model called", async () => {
    const llm = mockLLM();
    const tools = createAgentTools({ llm } as unknown as Turn);
    const answer = await tools.readLore.execute!({}, { toolCallId: "t", messages: [] } as never);
    // #24: how to answer comes with the facts, after them, where Ink reads it last before it answers.
    expect(answer).toEqual({ facts: INK_LORE, drawing: INK_DRAWING, howToAnswer: expect.stringContaining("Never invent a fact about yourself") });
    expect(Object.keys(answer as object).at(-1)).toBe("howToAnswer");
    expect(llm.chat.doStreamCalls).toHaveLength(0);
    expect(llm.writer.doGenerateCalls).toHaveLength(0);
  });

  it("gives the lore eval's rubric the same file, and no copy of the facts", () => {
    const config = readFileSync(new URL("../../promptfooconfig.yaml", import.meta.url), "utf8");
    expect(config).toContain("lore: file://src/engine/prompts/ink-lore.md");
    expect(config).toContain('{{ lore | replace(r/<!--[\\s\\S]*?-->/g, "") | trim }}');
    for (const fact of INK_LORE.split("\n")) expect(config).not.toContain(fact.slice(2));
  });
});
