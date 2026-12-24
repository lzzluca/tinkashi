import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { defaultSettingsMiddleware, wrapLanguageModel } from "ai";
import type { ModelProvider, ModelTier } from "@ink/shared";
import { redactKey, type LLM } from "./llm.js";
import type { Model } from "./llm-log.js";

// ============================================================
// The providers and models a user may run Ink on with their own key
// (docs/codebase/architecture.md, "LLM configuration"). This list is configuration: a new provider or
// model is an entry here and a trial with Ink, not a code path.
//
// Base URLs are fixed here and nowhere else. A user-supplied address is never
// accepted: the server would call whatever it names (its own Postgres, a
// cloud metadata address) with the user's turn.
//
// Model ids: every id below was read in the provider's own documentation on
// 2026-12-23 (the page is named on each provider).
//
// The rule (the owner, 2026-12-22): the latest model of each family. A new
// version is added and the one it supersedes stays, marked `earlier`: a writer
// gets used to a model's voice. A model leaves the list only when its provider
// retires it. Previews are not listed. `status` says what was done beyond reading:
//   - "tried": run with Ink, its tools in one conversation (pitch 02, 2026-11-13; issue #601, 2026-12-23);
//   - "candidate": never run with Ink. One that fails is dropped or replaced.
// ============================================================

interface CatalogueModel {
  id: string;
  name: string;
  tier: ModelTier;
  /** Sent with every call to this model that sets none of its own. */
  sampling: { temperature?: number; providerOptions?: typeof REASONING_LOW.providerOptions | typeof CACHED.providerOptions };
  /** The window the provider documents. */
  contextTokens: number;
  /** Superseded by a newer version of its family, and still offered. */
  earlier?: true;
  status: "tried" | "candidate";
}

interface CatalogueProvider {
  id: string;
  name: string;
  /** The shape the provider speaks: Anthropic's own, OpenAI's Responses API, or OpenAI's chat completions as others serve them. */
  api: "anthropic" | "responses" | "openai";
  baseURL: string;
  models: readonly CatalogueModel[];
}

/** Low, as Ink was tried: the chat routes and calls tools. */
const LOW = { temperature: 0.1 };
/** The provider's default: nothing was tried on these. */
const DEFAULT = {};
/**
 * OpenAI's current models: on chat completions they call tools only with
 * reasoning off, on the Responses API with it on (gpt-6-luna answered so on
 * 2026-12-16). Low: what it thinks is billed as output. No summary of it,
 * which the SDK asks for by default and Ink never shows. Not stored: with
 * `store` left on, OpenAI keeps each response for at least 30 days; off, it
 * keeps only its abuse-monitoring log (the privacy notice says so). The SDK
 * then asks for the reasoning encrypted and hands it back between steps.
 */
const REASONING_LOW = { providerOptions: { openai: { reasoningEffort: "low", reasoningSummary: null, store: false } } } as const;

/**
 * Claude caches a prompt only when the request asks (issue #381). Five
 * minutes, the default: a hit costs a tenth of the input's price, a write a
 * quarter more, so it pays from a turn's second step on, when the same tools,
 * prompt and book are read again. No temperature: Claude rejects one.
 */
const CACHED = { providerOptions: { anthropic: { cacheControl: { type: "ephemeral" } } } } as const;

export const CATALOGUE: readonly CatalogueProvider[] = [
  {
    // platform.claude.com/docs/en/models/overview
    id: "anthropic",
    name: "Anthropic",
    api: "anthropic",
    baseURL: "https://api.anthropic.com/v1",
    models: [
      { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", tier: "cheap", sampling: CACHED, contextTokens: 1_000_000, status: "candidate" },
      { id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", tier: "balanced", sampling: CACHED, contextTokens: 1_000_000, status: "tried" },
      { id: "claude-opus-5-6", name: "Claude Opus 5.6", tier: "best", sampling: CACHED, contextTokens: 1_000_000, status: "tried" },
      { id: "claude-fable-5-2", name: "Claude Fable 5.2", tier: "best", sampling: CACHED, contextTokens: 1_000_000, status: "candidate" },
      { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", tier: "balanced", sampling: CACHED, contextTokens: 1_000_000, earlier: true, status: "candidate" },
    ],
  },
  {
    // developers.openai.com/api/docs/models
    id: "openai",
    name: "OpenAI",
    api: "responses",
    baseURL: "https://api.openai.com/v1",
    models: [
      { id: "gpt-6-luna", name: "GPT-6 Luna", tier: "cheap", sampling: REASONING_LOW, contextTokens: 1_050_000, status: "candidate" },
      { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", tier: "balanced", sampling: REASONING_LOW, contextTokens: 1_050_000, status: "candidate" },
      { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", tier: "balanced", sampling: REASONING_LOW, contextTokens: 1_050_000, status: "tried" },
      { id: "gpt-6.3-astra", name: "GPT-6.3 Astra", tier: "best", sampling: REASONING_LOW, contextTokens: 1_050_000, status: "tried" },
      { id: "gpt-6-astra", name: "GPT-6 Astra", tier: "best", sampling: REASONING_LOW, contextTokens: 1_050_000, earlier: true, status: "candidate" },
    ],
  },
  {
    // aistudio.google.com/docs/models, and /docs/openai for the OpenAI-shaped endpoint
    id: "google",
    name: "Google",
    api: "openai",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
    models: [
      { id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite", tier: "cheap", sampling: LOW, contextTokens: 1_048_576, status: "tried" },
      { id: "gemini-helium", name: "Gemini Helium", tier: "balanced", sampling: DEFAULT, contextTokens: 1_048_576, status: "tried" },
      { id: "gemini-4-carbon", name: "Gemini 4 Carbon", tier: "best", sampling: DEFAULT, contextTokens: 1_048_576, status: "tried" },
      { id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", tier: "balanced", sampling: DEFAULT, contextTokens: 1_000_000, earlier: true, status: "candidate" },
    ],
  },
  {
    // docs.mistral.ai/models/mistral-small-4-0-26-03, /models/mistral-large-4-0, /api
    id: "mistral",
    name: "Mistral",
    api: "openai",
    baseURL: "https://api.mistral.ai/v1",
    models: [
      { id: "mistral-small-latest", name: "Mistral Small", tier: "cheap", sampling: LOW, contextTokens: 256_000, status: "candidate" },
      { id: "mistral-large-4", name: "Mistral Large 4", tier: "best", sampling: LOW, contextTokens: 1_000_000, status: "candidate" },
    ],
  },
  {
    // api-docs.deepseek.com/quick_start/pricing
    id: "deepseek",
    name: "DeepSeek",
    api: "openai",
    baseURL: "https://api.deepseek.com",
    models: [
      { id: "deepseek-flash", name: "DeepSeek V4.1 Flash", tier: "cheap", sampling: LOW, contextTokens: 1_000_000, status: "tried" },
      { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", tier: "best", sampling: LOW, contextTokens: 1_000_000, status: "candidate" },
    ],
  },
];

/** What the client picks from: names, tiers, and which are earlier versions. */
export const publicCatalogue = (): ModelProvider[] =>
  CATALOGUE.map(({ id, name, models }) => ({
    id,
    name,
    models: models.map((m) => ({ id: m.id, name: m.name, tier: m.tier, earlier: m.earlier ?? false })),
  }));

export interface ModelChoice {
  provider: string;
  chatModel: string;
  /** Null: the writer uses the chat's model. */
  writerModel: string | null;
}

/** A choice found in the catalogue: the entries themselves. */
export interface CatalogueChoice {
  provider: CatalogueProvider;
  chat: CatalogueModel;
  writer: CatalogueModel;
}

/** The entries a choice names, or null when any of it is not in the list. */
export function findChoice(choice: ModelChoice): CatalogueChoice | null {
  const provider = CATALOGUE.find((p) => p.id === choice.provider);
  const chat = provider?.models.find((m) => m.id === choice.chatModel);
  const writer = choice.writerModel === null ? chat : provider?.models.find((m) => m.id === choice.writerModel);
  return provider && chat && writer ? { provider, chat, writer } : null;
}

/** The LLM of a catalogue choice, on the key given. `fetch` is there for the tests. */
export function catalogueLLM(
  { provider, chat, writer }: CatalogueChoice,
  apiKey: string,
  fetch?: typeof globalThis.fetch,
): LLM {
  const { baseURL } = provider;
  // The address is always given: neither SDK falls back to one from the env.
  const model: (id: string) => Model =
    provider.api === "anthropic"
      ? createAnthropic({ baseURL, apiKey, fetch })
      : provider.api === "responses"
        ? createOpenAI({ baseURL, apiKey, fetch }).responses
        : createOpenAICompatible({ name: provider.id, baseURL, apiKey, includeUsage: true, fetch });
  const built = (entry: CatalogueModel): Model =>
    wrapLanguageModel({ model: model(entry.id), middleware: defaultSettingsMiddleware({ settings: entry.sampling }) });
  return {
    chat: built(chat),
    writer: built(writer),
    contextTokens: Math.min(chat.contextTokens, writer.contextTokens),
    name: chat.name,
    writerName: writer.name,
    redact: redactKey(apiKey),
  };
}
