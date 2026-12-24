import { generateText } from "ai";
import { describe, expect, it, vi } from "vitest";
import { CATALOGUE, catalogueLLM, findChoice, publicCatalogue } from "./llm-catalogue.js";

const everyChoice = CATALOGUE.flatMap((p) => p.models.map((m) => ({ provider: p.id, chatModel: m.id, writerModel: null })));

/** What one call to the chat model of a choice puts on the wire; the provider answers 401. */
async function requestOf(provider: string, chatModel: string) {
  const sent: { url: string; headers: Headers; body: Record<string, unknown> }[] = [];
  const fetch: typeof globalThis.fetch = async (input, init) => {
    sent.push({ url: String(input), headers: new Headers(init?.headers), body: JSON.parse(String(init?.body)) });
    return new Response("{}", { status: 401 });
  };
  const llm = catalogueLLM(findChoice({ provider, chatModel, writerModel: null })!, "k-12345678", fetch);
  await generateText({ model: llm.chat, prompt: "Hi", maxOutputTokens: 16, maxRetries: 0 }).catch(() => undefined);
  expect(sent).toHaveLength(1);
  return sent[0]!;
}

describe("the catalogue of providers and models", () => {
  it("holds the five providers and their current models, a cheap and a best one at least, the earlier versions after them", () => {
    expect(CATALOGUE.map((p) => p.id)).toEqual(["anthropic", "openai", "google", "mistral", "deepseek"]);
    expect(everyChoice).toHaveLength(18);
    for (const provider of CATALOGUE) {
      const current = provider.models.filter((m) => !m.earlier);
      expect(current.map((m) => m.tier)).toEqual(expect.arrayContaining(["cheap", "best"]));
      // The first model of the list is the one a new choice starts on: a current one, the cheap one.
      expect(provider.models[0]).toMatchObject({ tier: "cheap" });
      expect(provider.models.slice(0, current.length)).toEqual(current);
      expect(new Set(provider.models.map((m) => m.id)).size).toBe(provider.models.length);
    }
  });

  it("fixes every base URL: https, on the provider's own host", () => {
    expect(Object.fromEntries(CATALOGUE.map((p) => [p.id, new URL(p.baseURL).origin]))).toEqual({
      anthropic: "https://api.anthropic.com",
      openai: "https://api.openai.com",
      google: "https://generativelanguage.googleapis.com",
      mistral: "https://api.mistral.ai",
      deepseek: "https://api.deepseek.com",
    });
  });

  it("marks as tried with Ink only the models that were", () => {
    const tried = CATALOGUE.flatMap((p) => p.models.filter((m) => m.status === "tried").map((m) => m.id));
    expect(tried).toEqual(["claude-sonnet-5-6", "claude-opus-5-6", "gpt-6.2-sol", "gpt-6.3-astra", "gemini-3.5-flash-lite", "gemini-helium", "gemini-4-carbon", "deepseek-flash"]);
  });

  it("gives the client names, tiers and which are earlier versions, and nothing else", () => {
    expect(publicCatalogue()[0]).toEqual({
      id: "anthropic",
      name: "Anthropic",
      models: [
        { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", tier: "cheap", earlier: false },
        { id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", tier: "balanced", earlier: false },
        { id: "claude-opus-5-6", name: "Claude Opus 5.6", tier: "best", earlier: false },
        { id: "claude-fable-5-2", name: "Claude Fable 5.2", tier: "best", earlier: false },
        { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", tier: "balanced", earlier: true },
      ],
    });
  });

  it("builds an LLM for every entry, named as the user reads it", () => {
    for (const choice of everyChoice) {
      const found = findChoice(choice);
      expect(found).not.toBeNull();
      const llm = catalogueLLM(found!, "k-12345678");
      expect(llm.chat.modelId).toBe(choice.chatModel);
      expect(llm.writer.modelId).toBe(choice.chatModel);
      expect(llm).toMatchObject({ name: found!.chat.name, contextTokens: found!.chat.contextTokens });
      expect(llm.redact("invalid key k-12345678")).toBe("invalid key [key]");
      expect(Object.values(llm)).not.toContain("k-12345678");
    }
  });

  it("gives the writer its own model, and the turn the smaller of the two windows", () => {
    const found = findChoice({ provider: "mistral", chatModel: "mistral-large-4", writerModel: "mistral-small-latest" })!;
    const llm = catalogueLLM(found, "k-12345678");
    expect([llm.chat.modelId, llm.writer.modelId]).toEqual(["mistral-large-4", "mistral-small-latest"]);
    expect(llm.contextTokens).toBe(256_000);
  });

  it("refuses what is not in the list", () => {
    expect(findChoice({ provider: "openrouter", chatModel: "x", writerModel: null })).toBeNull();
    expect(findChoice({ provider: "deepseek", chatModel: "gpt-6-luna", writerModel: null })).toBeNull();
    expect(findChoice({ provider: "deepseek", chatModel: "deepseek-flash", writerModel: "claude-fable-5-2" })).toBeNull();
    // Object.prototype is not a provider.
    expect(findChoice({ provider: "constructor", chatModel: "x", writerModel: null })).toBeNull();
  });

  it("calls the provider's fixed address with the user's key and the entry's sampling", async () => {
    const google = await requestOf("google", "gemini-3.5-flash-lite");
    expect(google.url).toBe("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions");
    expect(google.headers.get("authorization")).toBe("Bearer k-12345678");
    expect(google.body).toMatchObject({ model: "gemini-3.5-flash-lite", temperature: 0.1, max_tokens: 16 });

    // OpenAI on its Responses API, where its current models call tools while they reason.
    const openai = await requestOf("openai", "gpt-6-luna");
    expect(openai.url).toBe("https://api.openai.com/v1/responses");
    expect(openai.headers.get("authorization")).toBe("Bearer k-12345678");
    expect(openai.body).toMatchObject({ model: "gpt-6-luna", max_output_tokens: 16 });
    expect(openai.body.reasoning).toEqual({ effort: "low" });
    // Not kept by OpenAI past its abuse-monitoring log; the reasoning comes back encrypted, to be handed back.
    expect(openai.body.store).toBe(false);
    expect(openai.body.include).toContain("reasoning.encrypted_content");
    expect(openai.body).not.toHaveProperty("temperature");
  });

  it("calls Anthropic at its own address whatever the env says, with no temperature", async () => {
    vi.stubEnv("ANTHROPIC_BASE_URL", "https://elsewhere.example/v1");
    vi.stubEnv("ANTHROPIC_API_KEY", "the-servers-own-key");
    const anthropic = await requestOf("anthropic", "claude-haiku-5-5");
    vi.unstubAllEnvs();
    expect(anthropic.url).toBe("https://api.anthropic.com/v1/messages");
    expect(anthropic.headers.get("x-api-key")).toBe("k-12345678");
    expect(anthropic.body).not.toHaveProperty("temperature");
  });

  it("asks Claude to cache the prompt, which it does only when asked", async () => {
    const anthropic = await requestOf("anthropic", "claude-sonnet-5-5");
    expect(anthropic.body.cache_control).toEqual({ type: "ephemeral" });
  });
});
