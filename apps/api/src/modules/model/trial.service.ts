import { eq, sql } from "drizzle-orm";
import type { AgentStreamEvent } from "@ink/shared";
import type { config } from "../../config.js";
import { db } from "../../db/index.js";
import { modelSettings, trial, trialDay } from "../../db/schema.js";
import { catalogueLLM, findChoice } from "../../lib/llm-catalogue.js";
import { BudgetEndedError, withBudget, type BudgetGate } from "../../lib/llm-budget.js";
import { WRITER_CONCURRENCY, type LLM } from "../../engine/llm.js";
import { momentCrossed, SETTINGS, TRIAL_SAYS, trialStatus } from "./trial-budget.js";

// ============================================================
// The trial on the owner's key (docs/product/inventory.md, "Agent"): an account with
// no key of its own answers on the owner's OpenAI key until it has used a
// fixed number of tokens. The count is a row per account, added to after
// every call; the budget is checked before every call, not once a turn.
//
// What one account can overshoot by is the calls it has in flight when the
// count passes the budget. Those are held to MAX_IN_FLIGHT here, whatever the
// number of turns the account opens at once. The same cap holds for an
// account on its own key or on the env's (`inFlightCapped`), where it is
// the server it protects, not a budget.
//
// Above the accounts' budgets, a ceiling on what the trial spends in a day,
// all accounts together (`trial_day`): accounts made only to spend the trial
// cannot empty the owner's credit in a day. Checked before every call like
// the budget, and overshot at most by the calls in flight when it is reached.
// ============================================================

/** Where the trial's LLM comes from, how many tokens an account gets, and how many all accounts together in a day. Passed in, so the tests run it on the mock. */
export interface TrialSource {
  llm: () => LLM;
  /** The provider's name, as Ink tells the user where the text goes. */
  provider: string;
  tokens: number;
  dailyTokens: number;
}

/**
 * The ceiling on one call's output on the trial's key, enforced by the
 * provider: a figure of ours (64K) under the model's own limit, so that the
 * owner's key is bounded by a figure of ours and not by the provider's page.
 */
const TRIAL_MAX_OUTPUT_TOKENS = 65_536;

/** One for the chat and the rest for the writer, which runs that many scenes at a time. */
export const MAX_IN_FLIGHT = 1 + WRITER_CONCURRENCY;

/** What Ink says in place of an answer once the trial is used up. */
export const TRIAL_ENDED =
  "The trial has ended. To go on I need your own API key: from here I run on your key, at your own expense. " +
  `Add one in ${SETTINGS}: pick a provider and a model, paste your key, and ask me again.`;

/** What Ink says in place of an answer while the day's ceiling is reached. */
export const TRIAL_PAUSED =
  "Daily limit reached: the trial has a limit on what it can spend in a day. " +
  "It starts again tomorrow (the day turns at midnight UTC). " +
  `To go on now, add your own API key in ${SETTINGS}: from there I run on your key, at your own expense.`;

/** The env's trial (TRIAL_*): its model for chat and writer, as the catalogue serves it, on the owner's key. Refused when the catalogue does not hold it. */
export function trialSource(
  { apiKey, provider, model, tokens, dailyTokens }: typeof config.trial,
  fetch?: typeof globalThis.fetch,
): TrialSource {
  const choice = findChoice({ provider, chatModel: model, writerModel: null });
  if (!choice) throw new Error(`TRIAL_PROVIDER=${provider} TRIAL_MODEL=${model}: not a provider and model of lib/llm-catalogue.ts`);
  return { llm: () => catalogueLLM(choice, apiKey, fetch), provider: choice.provider.name, tokens, dailyTokens };
}

/** What an account has used of its trial, and whether a key of its own ended it. */
export async function readTrial(userId: string): Promise<{ tokensUsed: number; ended: boolean }> {
  const [row] = await db.select().from(trial).where(eq(trial.userId, userId)).limit(1);
  return { tokensUsed: row?.tokensUsed ?? 0, ended: row?.ended ?? false };
}

/**
 * The tokens an account has used of a trial it is still on, or null when it
 * is on none: it has a key of its own, or saved one once.
 */
export async function trialUsage(userId: string): Promise<number | null> {
  const [own] = await db
    .select({ userId: modelSettings.userId })
    .from(modelSettings)
    .where(eq(modelSettings.userId, userId))
    .limit(1);
  if (own) return null;
  const { tokensUsed, ended } = await readTrial(userId);
  return ended ? null : tokensUsed;
}

/**
 * A turn's events, then where the account's trial stands after it, with
 * Ink's line when the turn crossed half or 85%. `before` is what the account
 * had used of its trial when its LLM was resolved, null when it was on none.
 * Nothing is added for an account that is not on the trial.
 */
export async function* withTrial(
  userId: string,
  source: TrialSource | null,
  before: number | null,
  events: AsyncGenerator<AgentStreamEvent>,
): AsyncGenerator<AgentStreamEvent> {
  yield* events;
  if (!source || before === null) return;
  // Read again: this is the read that sees what the turn used.
  const after = await trialUsage(userId);
  if (after === null) return;
  const moment = momentCrossed(before, after, source.tokens);
  if (moment) yield { type: "text_delta", text: `\n\n${TRIAL_SAYS[moment]}` };
  yield { type: "trial", trial: trialStatus(after, source.tokens, source.provider) };
}

/** Today as the day's count is keyed: the database's clock, in UTC. */
const today = sql<string>`(now() at time zone 'utc')::date`;

/** What the trial has spent today, all accounts together. */
export async function trialSpentToday(): Promise<number> {
  const [row] = await db.select({ tokensUsed: trialDay.tokensUsed }).from(trialDay).where(eq(trialDay.day, today)).limit(1);
  return row?.tokensUsed ?? 0;
}

/** Added to the account's count and to the day's, together or not at all. */
async function addTokens(userId: string, tokens: number): Promise<void> {
  if (tokens === 0) return;
  await db.transaction(async (tx) => {
    await tx
      .insert(trial)
      .values({ userId, tokensUsed: tokens })
      .onConflictDoUpdate({ target: trial.userId, set: { tokensUsed: sql`${trial.tokensUsed} + ${tokens}` } });
    await tx
      .insert(trialDay)
      .values({ day: today, tokensUsed: tokens })
      .onConflictDoUpdate({ target: trialDay.day, set: { tokensUsed: sql`${trialDay.tokensUsed} + ${tokens}` } });
  });
}

/** The calls each account has at a provider right now, on whatever key. In this process's memory, like the rate limits. */
const inFlight = new Map<string, { active: number; waiting: (() => void)[] }>();

/** Waits for one of the account's slots; the function returned gives it back. */
async function takeSlot(userId: string): Promise<() => void> {
  const slots = inFlight.get(userId) ?? { active: 0, waiting: [] };
  inFlight.set(userId, slots);
  if (slots.active < MAX_IN_FLIGHT) slots.active += 1;
  else await new Promise<void>((resolve) => slots.waiting.push(resolve));
  return () => {
    const next = slots.waiting.shift();
    // The slot passes to the next in line, or is freed.
    if (next) next();
    else if (--slots.active === 0) inFlight.delete(userId);
  };
}

/**
 * The gate every call on the trial's key goes through: a slot first, then
 * the count as the calls ended so far left it. A call is let in while any
 * token is left, of the account's budget and of the day's ceiling, and what
 * it used is added to both when it ends.
 */
export function trialGate(userId: string, budget: number, dailyBudget: number): BudgetGate {
  return {
    enter: async () => {
      const release = await takeSlot(userId);
      try {
        const { tokensUsed, ended } = await readTrial(userId);
        if (ended || tokensUsed >= budget) throw new BudgetEndedError(TRIAL_ENDED);
        if ((await trialSpentToday()) >= dailyBudget) throw new BudgetEndedError(TRIAL_PAUSED);
      } catch (error) {
        release();
        throw error;
      }
      return async (tokens) => {
        try {
          await addTokens(userId, tokens);
        } finally {
          release();
        }
      };
    },
  };
}

/** An LLM that is not the trial's, for one account: both models wait for one of the account's slots, and nothing is counted. */
export function inFlightCapped(userId: string, llm: LLM): LLM {
  const gate: BudgetGate = {
    enter: async () => {
      const release = await takeSlot(userId);
      return async () => release();
    },
  };
  return { ...llm, chat: withBudget(llm.chat, gate), writer: withBudget(llm.writer, gate) };
}

/** The trial's LLM for one account: both models behind the account's gate. */
export function onTrial(userId: string, source: TrialSource): LLM {
  const llm = source.llm();
  const gate = trialGate(userId, source.tokens, source.dailyTokens);
  return {
    ...llm,
    chat: withBudget(llm.chat, gate, TRIAL_MAX_OUTPUT_TOKENS),
    writer: withBudget(llm.writer, gate, TRIAL_MAX_OUTPUT_TOKENS),
  };
}
