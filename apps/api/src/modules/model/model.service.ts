import { generateText } from "ai";
import { eq } from "drizzle-orm";
import type { ModelSettings, ModelSettingsAnswer, SaveModelSettings } from "@ink/shared";
import { db } from "../../db/index.js";
import { modelSettings, trial } from "../../db/schema.js";
import { AppError, Errors } from "../../lib/errors.js";
import { catalogueLLM, findChoice, publicCatalogue, type CatalogueChoice } from "../../lib/llm-catalogue.js";
import type { LLM } from "../../lib/llm.js";
import { openSecret, sealSecret } from "../../lib/secret-box.js";
import { SETTINGS } from "./trial-budget.js";
import { inFlightCapped, onTrial, readTrial, TRIAL_ENDED, type TrialSource } from "./trial.service.js";

/** What the provider said of a key: fine, or the HTTP status it refused with (null when it did not answer). */
export type KeyCheck = { ok: true } | { ok: false; status: number | null };

/** Tries a key with its provider. Passed in, so the route tests never touch the network. */
export type CheckKey = (choice: CatalogueChoice, apiKey: string) => Promise<KeyCheck>;

/** Only the status is kept of a failure: a provider may echo the key in the rest. */
export const keyCheckOf = (error: unknown): KeyCheck => ({
  ok: false,
  status:
    typeof error === "object" && error !== null && "statusCode" in error && typeof error.statusCode === "number"
      ? error.statusCode
      : null,
});

const CHECK_TIMEOUT_MS = 20_000;

/** One minimal call to the chat model, as a turn would make it: a fraction of a cent on the user's key. */
export const checkKeyWithProvider: CheckKey = async (choice, apiKey) => {
  const llm = catalogueLLM(choice, apiKey);
  try {
    await generateText({
      model: llm.chat,
      prompt: "Reply with OK.",
      maxOutputTokens: 16,
      maxRetries: 0,
      abortSignal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    return { ok: true };
  } catch (error) {
    return keyCheckOf(error);
  }
};

const toModelSettings = (row: typeof modelSettings.$inferSelect): ModelSettings => ({
  provider: row.provider,
  chatModel: row.chatModel,
  writerModel: row.writerModel,
  keyLast4: row.keyLast4,
});

export async function getModelSettings(userId: string): Promise<ModelSettingsAnswer> {
  const [row] = await db.select().from(modelSettings).where(eq(modelSettings.userId, userId)).limit(1);
  return { providers: publicCatalogue(), saved: row ? toModelSettings(row) : null };
}

/**
 * Checks the key with its provider and, only when it is accepted, stores it
 * sealed in place of the one saved before, and ends the account's trial.
 */
export async function saveModelSettings(
  userId: string,
  input: SaveModelSettings,
  masterKey: Buffer | null,
  check: CheckKey,
): Promise<ModelSettings> {
  const { provider, chatModel, apiKey } = input;
  const writerModel = input.writerModel ?? null;
  const found = findChoice({ provider, chatModel, writerModel });
  if (!found) throw Errors.badRequest("This provider and these models are not among the ones Ink runs on");
  if (!masterKey) throw new AppError(503, "This server cannot store keys: LLM_MASTER_KEY is not set");

  const checked = await check(found, apiKey);
  if (!checked.ok) {
    const { name } = found.provider;
    if (checked.status === null) {
      throw new AppError(502, `${name} could not be reached to check the key. Nothing was saved: try again.`);
    }
    throw Errors.badRequest(
      checked.status === 401 || checked.status === 403
        ? `${name} rejected this key. Nothing was saved.`
        : `${name} refused the test call (HTTP ${checked.status}): the key may be wrong, out of credit or without access to this model. Nothing was saved.`,
    );
  }

  const values = {
    provider,
    chatModel,
    writerModel,
    keySealed: sealSecret(apiKey, masterKey, userId),
    keyLast4: apiKey.slice(-4),
    updatedAt: new Date().toISOString(),
  };
  // One transaction: a key is never saved with the trial still open beside it.
  const row = await db.transaction(async (tx) => {
    // A key of their own ends the account's trial, and removing the key does not bring it back.
    await tx
      .insert(trial)
      .values({ userId, ended: true })
      .onConflictDoUpdate({ target: trial.userId, set: { ended: true } });
    const [saved] = await tx
      .insert(modelSettings)
      .values({ userId, ...values })
      .onConflictDoUpdate({ target: modelSettings.userId, set: values })
      .returning();
    return saved;
  });
  if (!row) throw new Error("The model settings were not saved: the upsert returned no row");
  return toModelSettings(row);
}

/** Removes the saved key. The trial it ended stays ended, written here if the save did not leave its row. */
export async function deleteModelSettings(userId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const removed = await tx
      .delete(modelSettings)
      .where(eq(modelSettings.userId, userId))
      .returning({ userId: modelSettings.userId });
    // An account that had no key saved keeps its trial as it is.
    if (removed.length === 0) return;
    await tx
      .insert(trial)
      .values({ userId, ended: true })
      .onConflictDoUpdate({ target: trial.userId, set: { ended: true } });
  });
}

/** What Ink answers in place of a turn, to a user it has no LLM for. */
export const NO_LLM = {
  "no-key":
    `I need an API key to answer: I run on your own key, at your own expense. Add one in ${SETTINGS}: pick a provider and a model, paste your key, and ask me again.`,
  "unreadable-key":
    `The API key you saved can no longer be read by this server. Save it again in ${SETTINGS}, and ask me again.`,
  "model-gone":
    `The model you picked is no longer offered. Pick another in ${SETTINGS}, paste your key again, and ask me again.`,
  "trial-ended": TRIAL_ENDED,
} as const;

/** Where a turn's LLM comes from, when the user has no key of their own. */
export interface LLMSources {
  masterKey: Buffer | null;
  /** The env's LLM, or null when the env sets none: local development only. */
  envLLM: (() => LLM) | null;
  /** The trial on the owner's key, or null when the server offers none. */
  trial: TrialSource | null;
  /** In place of the global fetch, for the tests. */
  fetch?: typeof globalThis.fetch;
}

/** Why an account has no LLM. */
export type NoLLM = keyof typeof NO_LLM;

/** An LLM picked for an account and not built yet. */
export interface PickedLLM {
  /** The chat model's name. A saved choice's is the catalogue's: no client is built to read it. */
  name: () => string;
  /** The writer model's name: the chat's when one model does both. */
  writerName: () => string;
  build: () => LLM;
}

/** What one read of an account says of its LLM. */
export interface Picked<T> {
  llm: T | NoLLM;
  /** The tokens used of a trial the account is still on, or null when it is on none: as `trialUsage`, without its reads. */
  trialUsed: number | null;
}

/**
 * The LLM a user's turn runs on: their own key and models when they saved
 * one. Without one: the trial's, while the account has trial left, every call
 * behind its budget; then the env's, when there is one (local development).
 * A saved key that cannot be read (the master key changed or is missing) and a
 * saved model that left the catalogue never fall back to either: the user is
 * asked to save the key again, or to pick another model. And a trial that is over never falls back to the trial's
 * key: "trial-ended" when it was used up, "no-key" otherwise.
 *
 * `model_settings` is read once, and `trial` once when no key is saved.
 */
export async function pickLLM(userId: string, sources: LLMSources): Promise<Picked<PickedLLM>> {
  const [row] = await db.select().from(modelSettings).where(eq(modelSettings.userId, userId)).limit(1);
  if (!row) {
    const { trial: source, envLLM } = sources;
    const state = source ? await readTrial(userId) : null;
    const trialUsed = state && !state.ended ? state.tokensUsed : null;
    if (source && trialUsed !== null) {
      if (trialUsed < source.tokens) {
        return { llm: { name: () => source.llm().name, writerName: () => source.llm().writerName, build: () => onTrial(userId, source) }, trialUsed };
      }
      if (!envLLM) return { llm: "trial-ended", trialUsed };
    }
    return { llm: envLLM ? { name: () => envLLM().name, writerName: () => envLLM().writerName, build: () => inFlightCapped(userId, envLLM()) } : "no-key", trialUsed };
  }
  const found = findChoice(row);
  // The key may be fine: the catalogue no longer holds what the choice names.
  if (!found) return { llm: "model-gone", trialUsed: null };
  if (!sources.masterKey) return { llm: "unreadable-key", trialUsed: null };
  let apiKey: string;
  try {
    apiKey = openSecret(row.keySealed, sources.masterKey, userId);
  } catch {
    // Sealed under another master key or for another user: nothing to tell apart, and nothing to log.
    return { llm: "unreadable-key", trialUsed: null };
  }
  return { llm: { name: () => found.chat.name, writerName: () => found.writer.name, build: () => inFlightCapped(userId, catalogueLLM(found, apiKey, sources.fetch)) }, trialUsed: null };
}

/** The LLM `pickLLM` picked, built, with what was read to pick it. */
export async function resolveLLM(userId: string, sources: LLMSources): Promise<Picked<LLM>> {
  const { llm, trialUsed } = await pickLLM(userId, sources);
  return { llm: typeof llm === "string" ? llm : llm.build(), trialUsed };
}
