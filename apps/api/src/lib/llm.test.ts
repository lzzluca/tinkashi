import { generateText } from "ai";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "../config.js";
import { buildLLM, type LLM } from "./llm.js";

const base = { ...config.llm, baseUrl: "https://llm.example/v1", apiKey: "k", model: "chat-m", writerModel: "writer-m" };

/** What one call to a model puts on the wire, with nothing set at the call site; the provider answers 401. */
async function bodyOf(model: LLM["chat"]) {
  const sent: Record<string, unknown>[] = [];
  vi.stubGlobal("fetch", async (_input: unknown, init?: RequestInit) => {
    sent.push(JSON.parse(String(init?.body)));
    return new Response("{}", { status: 401 });
  });
  await generateText({ model, prompt: "Hi", maxOutputTokens: 16, maxRetries: 0 }).catch(() => undefined);
  expect(sent).toHaveLength(1);
  return sent[0]!;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("buildLLM", () => {
  it("names the model that answers, on every provider", () => {
    expect(buildLLM({ ...base, provider: "openai-compatible" }).name).toBe("chat-m");
    expect(buildLLM({ ...base, provider: "anthropic", model: "claude-sonnet-5-5", writerModel: "" }).name).toBe("Claude Sonnet 5.5");
  });

  it("carries the context window", () => {
    expect(buildLLM({ ...base, provider: "openai-compatible", contextTokens: 1234 }).contextTokens).toBe(1234);
  });

  it("sends the env's temperature on OpenAI-shaped models, chat and writer, with no setting at the call site", async () => {
    const hosted = buildLLM({ ...base, provider: "openai-compatible" });
    expect(await bodyOf(hosted.chat)).toMatchObject({ model: "chat-m", temperature: 0.1 });
    expect(await bodyOf(hosted.writer)).toMatchObject({ model: "writer-m", temperature: 0.1 });
    expect(hosted).not.toHaveProperty("sampling");
  });

  it("builds the env's Claude from the catalogue: no temperature, which it would refuse, and the prompt cached", async () => {
    const body = await bodyOf(buildLLM({ ...base, provider: "anthropic", model: "claude-sonnet-5-5", writerModel: "" }).chat);
    expect(body).toMatchObject({ model: "claude-sonnet-5-5", cache_control: { type: "ephemeral" } });
    expect(body).not.toHaveProperty("temperature");
  });

  it("calls Claude on the env's own key and models, chat and writer, as any other provider", async () => {
    const headers: Headers[] = [];
    vi.stubGlobal("fetch", async (_input: unknown, init?: RequestInit) => {
      headers.push(new Headers(init?.headers));
      return new Response("{}", { status: 401 });
    });
    const claude = buildLLM({ ...base, provider: "anthropic", apiKey: "k-dev-ink", model: "claude-haiku-5-5", writerModel: "claude-sonnet-5-5" });
    await generateText({ model: claude.chat, prompt: "Hi", maxOutputTokens: 16, maxRetries: 0 }).catch(() => undefined);
    expect(headers[0]?.get("x-api-key")).toBe("k-dev-ink");
    expect(claude.writerName).toBe("Claude Sonnet 5.5");
  });

  it("builds a provider of the catalogue as a user's key would, on the env's key and models", async () => {
    const sent: { url: string; authorization: string | null; body: Record<string, unknown> }[] = [];
    vi.stubGlobal("fetch", async (input: unknown, init?: RequestInit) => {
      sent.push({ url: String(input), authorization: new Headers(init?.headers).get("authorization"), body: JSON.parse(String(init?.body)) });
      return new Response("{}", { status: 401 });
    });
    const luna = buildLLM({ ...base, provider: "openai", apiKey: "k-dev-ink", model: "gpt-6-luna", writerModel: "gpt-6-astra" });
    await generateText({ model: luna.chat, prompt: "Hi", maxOutputTokens: 16, maxRetries: 0 }).catch(() => undefined);
    expect(sent).toEqual([
      expect.objectContaining({ url: "https://api.openai.com/v1/responses", authorization: "Bearer k-dev-ink", body: expect.objectContaining({ model: "gpt-6-luna", reasoning: { effort: "low" } }) }),
    ]);
    expect(luna).toMatchObject({ name: "GPT-6 Luna", writerName: "GPT-6 Astra", contextTokens: 1_050_000 });
  });

  it("refuses a provider that is neither openai-compatible nor in the catalogue, or a model its catalogue does not hold, naming the variables", () => {
    expect(() => buildLLM({ ...base, provider: "ollama", model: "llama" })).toThrow(/DEV_INK_PROVIDER/);
    expect(() => buildLLM({ ...base, provider: "anthropic", model: "claude-x", writerModel: "" })).toThrow(/DEV_INK_MODEL/);
    expect(() => buildLLM({ ...base, provider: "openai", model: "gpt-unknown" })).toThrow(/DEV_INK_MODEL/);
  });

  it("cuts its own key out of a text, and carries it in no field", () => {
    const hosted = buildLLM({ ...base, provider: "openai-compatible", apiKey: "k-test-hosted-0001" });
    const claude = buildLLM({ ...base, provider: "anthropic", apiKey: "k-test-anthropic-0001", model: "claude-haiku-5-5", writerModel: "" });
    const keyless = buildLLM({ ...base, provider: "openai-compatible", apiKey: "" });
    expect(hosted.redact("invalid key k-test-hosted-0001, twice k-test-hosted-0001")).toBe("invalid key [key], twice [key]");
    expect(claude.redact("invalid key k-test-anthropic-0001")).toBe("invalid key [key]");
    expect(keyless.redact("the model said no")).toBe("the model said no");
    for (const llm of [hosted, claude, keyless]) {
      expect(llm).not.toHaveProperty("apiKey");
      expect(Object.values(llm)).not.toContain("k-test-hosted-0001");
      expect(Object.values(llm)).not.toContain("k-test-anthropic-0001");
    }
  });

  it("refuses an openai-compatible endpoint with no address or model", () => {
    expect(() => buildLLM({ ...base, provider: "openai-compatible", baseUrl: "" })).toThrow(/DEV_INK_BASE_URL/);
  });
});
