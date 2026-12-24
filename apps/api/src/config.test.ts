import { afterEach, describe, expect, it, vi } from "vitest";

/** The configuration as the module reads it from the env at import. */
async function readConfig(env: Record<string, string>) {
  vi.resetModules();
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  return (await import("./config.js")).config;
}

const production = { NODE_ENV: "production", JWT_SECRET: "a-secret-for-this-test", WEB_ORIGIN: "https://app.example" };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("the trial", () => {
  it("is refused with a key and no provider or model, by a message that names the variables", async () => {
    await expect(readConfig({ ...production, DEV_INK_PROVIDER: "", TRIAL_API_KEY: "sk-x", TRIAL_PROVIDER: "openai", TRIAL_MODEL: "" })).rejects.toThrow(/TRIAL_PROVIDER and TRIAL_MODEL/);
    await expect(readConfig({ ...production, DEV_INK_PROVIDER: "", TRIAL_API_KEY: "sk-x", TRIAL_PROVIDER: "", TRIAL_MODEL: "gpt-6-luna" })).rejects.toThrow(/TRIAL_PROVIDER and TRIAL_MODEL/);
  });

  it("reads its provider and model from the env", async () => {
    const config = await readConfig({ ...production, DEV_INK_PROVIDER: "", TRIAL_API_KEY: "sk-x", TRIAL_PROVIDER: "openai", TRIAL_MODEL: "gpt-6-luna" });
    expect(config.trial).toMatchObject({ apiKey: "sk-x", provider: "openai", model: "gpt-6-luna" });
  });
});

describe("the env's LLM", () => {
  it("is refused in production, by a message that names the variable", async () => {
    await expect(readConfig({ ...production, DEV_INK_PROVIDER: "openai-compatible" })).rejects.toThrow(/DEV_INK_PROVIDER/);
  });

  it("is off in production when the variable is not set", async () => {
    const config = await readConfig({ ...production, DEV_INK_PROVIDER: "" });
    expect(config.llm.enabled).toBe(false);
  });

  it("answers outside production when the variable is set", async () => {
    const config = await readConfig({ NODE_ENV: "development", DEV_INK_PROVIDER: "openai-compatible", DEV_INK_CONTEXT_TOKENS: "64000" });
    expect(config.llm).toMatchObject({ enabled: true, provider: "openai-compatible", contextTokens: 64_000 });
  });

  it("is refused on an OpenAI-shaped endpoint with no context window, by a message that names the variable", async () => {
    await expect(
      readConfig({ NODE_ENV: "development", DEV_INK_PROVIDER: "openai-compatible", DEV_INK_CONTEXT_TOKENS: "" }),
    ).rejects.toThrow(/DEV_INK_CONTEXT_TOKENS/);
  });

  it("takes Claude's window when the variable is not set", async () => {
    const config = await readConfig({ NODE_ENV: "development", DEV_INK_PROVIDER: "anthropic", DEV_INK_CONTEXT_TOKENS: "" });
    expect(config.llm.contextTokens).toBe(200_000);
  });

  it("takes a provider of the catalogue by its id, with no window of its own: the catalogue has it", async () => {
    const config = await readConfig({ NODE_ENV: "development", DEV_INK_PROVIDER: "openai", DEV_INK_CONTEXT_TOKENS: "" });
    expect(config.llm).toMatchObject({ enabled: true, provider: "openai" });
  });
});
