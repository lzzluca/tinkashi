import "dotenv/config";
import { masterKeyFrom } from "./lib/secret-box.js";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

/** A whole number above zero from the env, or the default when the variable is not set. */
function positiveInteger(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`${name} must be a whole number above zero`);
  return value;
}

const isProduction = process.env.NODE_ENV === "production";

/** The env's provider, or none: `openai-compatible`, or a provider of lib/llm-catalogue.ts, checked when the LLM is built. */
const llmProvider: string | undefined = process.env.DEV_INK_PROVIDER || undefined;

// An OpenAI-shaped endpoint may serve any model: its window is not ours to guess.
if (llmProvider === "openai-compatible" && !process.env.DEV_INK_CONTEXT_TOKENS) {
  throw new Error(
    "DEV_INK_PROVIDER=openai-compatible needs DEV_INK_CONTEXT_TOKENS: the model's context window in tokens, from its provider's documentation.",
  );
}

// The env's LLM has no budget and no limit: on a public server every user with
// no key of their own, and no trial left, would spend on the server's key.
if (isProduction && process.env.DEV_INK_PROVIDER) {
  throw new Error(
    "DEV_INK_PROVIDER is set in production. Remove it: users bring their own key, and the trial runs on TRIAL_API_KEY.",
  );
}

// The trial's model is named by the env, never guessed: a key alone would leave
// the owner's spend on a provider nobody chose.
if (process.env.TRIAL_API_KEY && !(process.env.TRIAL_PROVIDER && process.env.TRIAL_MODEL)) {
  throw new Error("TRIAL_API_KEY needs TRIAL_PROVIDER and TRIAL_MODEL: a provider and a model of lib/llm-catalogue.ts.");
}

export const config = {
  /** The public instance, from its build; false under `pnpm dev` and in the tests. */
  production: isProduction,
  port: Number(process.env.PORT ?? 4000),
  host: process.env.HOST ?? "0.0.0.0",
  jwtSecret: isProduction
    ? required("JWT_SECRET")
    : (process.env.JWT_SECRET ?? "dev-only-secret"),
  databaseUrl: required("DATABASE_URL"),
  /**
   * Seals the users' provider keys in the database (`lib/secret-box.ts`).
   * Required in production. No default elsewhere: without it the API starts
   * and refuses to store a key, rather than sealing one under a known value.
   */
  /**
   * The built web (`apps/web/dist`), served by the API itself: a self-hosted
   * instance (issue #573, `compose.yml`). Unset on the public instance, where
   * Caddy serves it.
   */
  webDist: process.env.WEB_DIST || undefined,
  llmMasterKey: masterKeyFrom(process.env.LLM_MASTER_KEY, isProduction),
  // The web app's origin, the only one allowed to call the API from a
  // browser. In dev the web proxies /api, so any origin is fine.
  webOrigin: isProduction ? required("WEB_ORIGIN") : (process.env.WEB_ORIGIN ?? true),
  /**
   * The trial on the owner's key (docs/product/inventory.md, "Agent"): accounts with
   * no key of their own answer on TRIAL_API_KEY, with the provider and the
   * model of TRIAL_PROVIDER and TRIAL_MODEL (chat and writer), until they
   * have used TRIAL_TOKENS tokens. Without the key there is no trial. It is
   * never the fallback of an account whose trial is over.
   */
  trial: {
    apiKey: process.env.TRIAL_API_KEY ?? "",
    /** A provider of lib/llm-catalogue.ts, and one of its models; checked against it when the app is built. */
    provider: process.env.TRIAL_PROVIDER ?? "",
    model: process.env.TRIAL_MODEL ?? "",
    /** Tokens per account, input and output together. */
    tokens: positiveInteger("TRIAL_TOKENS", 1_000_000),
    /** Tokens a day (UTC), all accounts together: past it the trial pauses until the next day. */
    dailyTokens: positiveInteger("TRIAL_DAILY_TOKENS", 10_000_000),
  },
  llm: {
    /**
     * The env's LLM answers the users who saved no key of their own only when
     * DEV_INK_PROVIDER names one of the providers below: local development. In
     * production the API refuses to start with it, so nobody spends on the
     * server's key.
     */
    enabled: llmProvider !== undefined,
    /**
     * Where the agent's model runs:
     * - `openai-compatible`: any OpenAI-shaped endpoint (DeepSeek, OpenCode
     *   Zen, …) from DEV_INK_BASE_URL + DEV_INK_API_KEY + DEV_INK_MODEL;
     * - a provider of lib/llm-catalogue.ts (`openai`, `anthropic`, …): its
     *   model built as for a user's key, from DEV_INK_API_KEY + DEV_INK_MODEL
     *   (+ DEV_INK_WRITER_MODEL), its window the catalogue's. For `anthropic`
     *   the key is an API credential from the Console, which a Claude
     *   subscription does not cover.
     */
    provider: llmProvider,
    baseUrl: process.env.DEV_INK_BASE_URL ?? "",
    apiKey: process.env.DEV_INK_API_KEY ?? "",
    model: process.env.DEV_INK_MODEL ?? "",
    /**
     * The writer's model (prose, edits, outlines): the best one, since the
     * output is the value. Defaults to the chat model. See docs/product/agent.md.
     */
    writerModel: process.env.DEV_INK_WRITER_MODEL ?? process.env.DEV_INK_MODEL ?? "",
    /**
     * Tokens the model is served with, so a turn close to it gets logged.
     * DEV_INK_CONTEXT_TOKENS, required for an OpenAI-shaped model; Claude's
     * window when it is not set.
     */
    contextTokens: positiveInteger("DEV_INK_CONTEXT_TOKENS", 200_000),
  },
} as const;
