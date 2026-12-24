import { generateText } from "ai";
import { describe, expect, it, vi } from "vitest";
import type { LLMCall } from "../lib/llm-log.js";
import { generates, mockLLM } from "../test/mock-llm.js";
import { CALL_ROLES, withRoles, type CallRole } from "./llm.js";

const quiet = () => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn() });

describe("the turn's models, one per role", () => {
  it("cuts the key from a failed call's error before recordCall is called", async () => {
    const apiKey = "sk-test-0123456789";
    const llm = {
      ...mockLLM({ writer: { doGenerate: async () => { throw new Error(`invalid key ${apiKey}`); } } }),
      redact: (text: string) => text.replaceAll(apiKey, "[key]"),
    };
    const recorded: [CallRole, LLMCall][] = [];
    const roles = withRoles(llm, async (role, call) => void recorded.push([role, call]), quiet());

    await expect(generateText({ model: roles.reviewer, prompt: "Review", maxRetries: 0 })).rejects.toThrow();

    expect(recorded).toHaveLength(1);
    const [role, call] = recorded[0]!;
    expect(role).toBe("reviewer");
    expect(call.error).toBe("invalid key [key]");
    expect(JSON.stringify(call)).not.toContain(apiKey);
  });

  it("answers when recordCall throws, and tells the log", async () => {
    const log = quiet();
    const failure = new Error("no database");
    const roles = withRoles(
      mockLLM({ writer: { doGenerate: async () => generates("A scene.") } }),
      async () => { throw failure; },
      log,
    );

    const { text } = await generateText({ model: roles.writer, prompt: "Write" });

    expect(text).toBe("A scene.");
    expect(log.error).toHaveBeenCalledExactlyOnceWith({ err: failure, role: "writer" }, "llm call not logged");
  });

  it("fills the four slots with the models as they are when there is no recordCall", async () => {
    const llm = mockLLM({
      chat: { doGenerate: async () => generates("from the chat") },
      writer: { doGenerate: async () => generates("from the writer") },
    });
    const roles = withRoles(llm, undefined, quiet());

    expect(roles.chat).toBe(llm.chat);
    expect([roles.writer, roles.reviewer, roles.summary]).toEqual([llm.writer, llm.writer, llm.writer]);
    const answers = await Promise.all(
      CALL_ROLES.map(async (role) => (await generateText({ model: roles[role], prompt: "Say" })).text),
    );
    expect(answers).toEqual(["from the chat", "from the writer", "from the writer", "from the writer"]);
  });
});
