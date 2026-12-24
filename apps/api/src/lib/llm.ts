import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { defaultSettingsMiddleware, wrapLanguageModel } from "ai";
import { config } from "../config.js";
import type { LLM } from "../engine/llm.js";
import { catalogueLLM, findChoice } from "./llm-catalogue.js";
import type { Model } from "./llm-log.js";

export type { LLM };

/** The cut of one key, for an LLM value built on it; no key, nothing to cut. */
export const redactKey =
  (apiKey: string | undefined): LLM["redact"] =>
  (text) =>
    apiKey ? text.replaceAll(apiKey, "[key]") : text;

export type LLMSettings = typeof config.llm;

export function buildLLM(settings: LLMSettings): LLM {
  const { contextTokens } = settings;
  if (settings.provider !== "openai-compatible") {
    const choice = findChoice({ provider: settings.provider ?? "", chatModel: settings.model, writerModel: settings.writerModel || null });
    if (!choice) {
      throw new Error(
        `DEV_INK_PROVIDER=${settings.provider} DEV_INK_MODEL=${settings.model}: not openai-compatible, or a provider and model of lib/llm-catalogue.ts`,
      );
    }
    return catalogueLLM(choice, settings.apiKey);
  }

  // Sampling controls exist on OpenAI-shaped models: each carries the
  // env's, sent with every call that sets none of its own.
  const sampled = (model: Model): Model =>
    wrapLanguageModel({ model, middleware: defaultSettingsMiddleware({ settings: { temperature: 0.1 } }) });
  if (!settings.baseUrl || !settings.model) {
    throw new Error(
      "DEV_INK_PROVIDER=openai-compatible needs DEV_INK_BASE_URL and DEV_INK_MODEL (and usually DEV_INK_API_KEY)",
    );
  }
  const provider = createOpenAICompatible({
    name: "llm",
    baseURL: settings.baseUrl,
    apiKey: settings.apiKey,
    includeUsage: true,
  });
  return {
    chat: sampled(provider(settings.model)),
    writer: sampled(provider(settings.writerModel || settings.model)),
    contextTokens,
    name: settings.model,
    writerName: settings.writerModel || settings.model,
    redact: redactKey(settings.apiKey),
  };
}

/** The LLM of the env: local development and the server's own key. */
export const llmFromEnv = (): LLM => buildLLM(config.llm);
